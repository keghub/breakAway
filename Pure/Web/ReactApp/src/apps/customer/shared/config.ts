import { createContext, useContext } from 'react';

/** Read once from the container's data attributes in main.tsx. */
export interface CustomerConfig {
  /** Base of the JSON endpoints, e.g. /ReactCustomer. */
  apiBase: string;
}

export const ConfigContext = createContext<CustomerConfig | null>(null);

export function useConfig(): CustomerConfig {
  const config = useContext(ConfigContext);
  if (!config) throw new Error('useConfig must be used inside ConfigContext.');
  return config;
}
