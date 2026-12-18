export interface CustomerListItem {
  id: number;
  title: string | null;
  firstName: string | null;
  lastName: string | null;
  customerType: string;
}

export interface Customer {
  id: number;
  firstName: string | null;
  lastName: string | null;
  title: string | null;
  customerTypeId: number;
  notes: string | null;
  primaryActivityId: number | null;
  primaryDestinationId: number | null;
}

export interface Option {
  value: number;
  text: string;
}

export interface Lookups {
  customerTypes: Option[];
  activities: Option[];
  destinations: Option[];
}

/** What the form posts to create or update a customer. */
export interface SaveCustomerRequest {
  firstName: string;
  lastName: string;
  title: string;
  customerTypeId: number;
  notes: string;
  primaryActivityId: number | null;
  primaryDestinationId: number | null;
}
