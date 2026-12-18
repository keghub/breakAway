import useSWR, { useSWRConfig } from 'swr';
import { useCallback, useMemo, useState } from 'react';
import { createApi, type Api } from './api';
import type { Customer, CustomerListItem, Lookups, SaveCustomerRequest } from './types';
import { useConfig } from './shared/config';

export function useApi(): Api {
  const { apiBase } = useConfig();
  return useMemo(() => createApi(apiBase), [apiBase]);
}

export function useCustomerList(api: Api) {
  return useSWR<CustomerListItem[]>(['customer', 'list'], () => api.list(), { revalidateOnFocus: false });
}

export function useLookups(api: Api) {
  return useSWR<Lookups>(['customer', 'lookups'], () => api.lookups(), { revalidateOnFocus: false });
}

/** Loads one customer. A null id (the add form) loads nothing. */
export function useCustomer(api: Api, id: number | null) {
  return useSWR<Customer>(id == null ? null : ['customer', 'get', id], () => api.get(id as number), {
    revalidateOnFocus: false,
  });
}

/** Reloads the list and every loaded customer, after a save or a delete. */
export function useRevalidate() {
  const { mutate } = useSWRConfig();
  return useCallback(
    () => mutate((key: unknown) => Array.isArray(key) && key[0] === 'customer' && key[1] !== 'lookups', undefined, { revalidate: true }),
    [mutate],
  );
}

/** What the form edits. The ids are kept as text, because a select's value is text and empty means none. */
export interface FormValues {
  firstName: string;
  lastName: string;
  title: string;
  customerTypeId: string;
  notes: string;
  primaryActivityId: string;
  primaryDestinationId: string;
}

const EMPTY_VALUES: FormValues = {
  firstName: '',
  lastName: '',
  title: '',
  customerTypeId: '',
  notes: '',
  primaryActivityId: '',
  primaryDestinationId: '',
};

const toText = (value: number | null | undefined) => (value == null ? '' : String(value));

function toValues(customer: Customer | undefined): FormValues {
  if (!customer) return EMPTY_VALUES;
  return {
    firstName: customer.firstName ?? '',
    lastName: customer.lastName ?? '',
    title: customer.title ?? '',
    customerTypeId: toText(customer.customerTypeId),
    notes: customer.notes ?? '',
    primaryActivityId: toText(customer.primaryActivityId),
    primaryDestinationId: toText(customer.primaryDestinationId),
  };
}

/** The errors shown under the fields. A field is valid when it has no entry. */
export type FormErrors = Partial<Record<'firstName' | 'lastName' | 'primaryActivityId' | 'primaryDestinationId', string>>;

export function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.firstName.trim() === '') errors.firstName = 'First name is required.';
  if (values.lastName.trim() === '') errors.lastName = 'Last name is required.';
  if (values.primaryActivityId === '') errors.primaryActivityId = 'Primary activity is required.';
  if (values.primaryDestinationId === '') errors.primaryDestinationId = 'Primary destination is required.';
  return errors;
}

/**
 * Keeps the user's change to a customer as a draft on top of the loaded one: `save` posts it.
 * Without a customer (the add form) the draft starts from empty values and the first customer type.
 */
export function useCustomerDraft(customer: Customer | undefined, lookups: Lookups | undefined) {
  const [draft, setDraft] = useState<Partial<FormValues> | null>(null);
  const [saving, setSaving] = useState(false);

  const saved = toValues(customer);
  // A new customer starts as the first type, as the MVC form's drop-down does.
  if (!customer && lookups?.customerTypes.length) saved.customerTypeId = String(lookups.customerTypes[0].value);
  const values: FormValues = { ...saved, ...draft };
  const errors = validate(values);
  const dirty = draft !== null && (Object.keys(values) as (keyof FormValues)[]).some((k) => values[k] !== saved[k]);

  const toRequest = (): SaveCustomerRequest => ({
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    title: values.title.trim(),
    customerTypeId: Number(values.customerTypeId),
    notes: values.notes,
    primaryActivityId: values.primaryActivityId === '' ? null : Number(values.primaryActivityId),
    primaryDestinationId: values.primaryDestinationId === '' ? null : Number(values.primaryDestinationId),
  });

  return {
    values,
    errors,
    dirty,
    valid: Object.keys(errors).length === 0,
    saving,
    setValues: (change: Partial<FormValues>) => setDraft((current) => ({ ...current, ...change })),
    discard: () => setDraft(null),
    /** Runs the save and keeps the draft when it rejects, so the user can retry. */
    save: async (run: (request: SaveCustomerRequest) => Promise<void>) => {
      setSaving(true);
      try {
        await run(toRequest());
      } finally {
        setSaving(false);
      }
    },
    /** Drops the draft once it is saved. */
    saved: () => setDraft(null),
  };
}
