import type { Customer, CustomerListItem, Lookups, SaveCustomerRequest } from './types';
import { fetchJson, postFormJson } from './shared/http-utils';

export function createApi(apiBase: string) {
  return {
    list: () => fetchJson<CustomerListItem[]>(`${apiBase}/List`),

    get: (id: number) => fetchJson<Customer>(`${apiBase}/Get/${id}`),

    lookups: () => fetchJson<Lookups>(`${apiBase}/Lookups`),

    // A null id is not posted, which the server binds to null and reports as required.
    create: (data: SaveCustomerRequest) => postFormJson<{ success: boolean; id: number }>(`${apiBase}/Create`, data),

    update: (id: number, data: SaveCustomerRequest) =>
      postFormJson<{ success: boolean }>(`${apiBase}/Update/${id}`, data),

    remove: (id: number) => postFormJson<{ success: boolean }>(`${apiBase}/Delete/${id}`),
  };
}

export type Api = ReturnType<typeof createApi>;
