import { Navigate, type RouteObject } from 'react-router';
import { Layout } from './Layout';
import { CustomerFormPage } from './form/CustomerFormPage';
import { CustomerListPage } from './list/CustomerListPage';
import { RouteErrorPage } from './shared/RouteErrorPage';

/**
 * The customer pages, below /ReactCustomer.
 * Every path here must also be an action on ReactCustomerController (which serves the page for a reload
 * or a typed URL): Index for '/', Add for 'add' and Edit for 'edit/:id'.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        // A failing page shows the error below the header, so the other pages stay reachable.
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <CustomerListPage /> },
          { path: 'add', element: <CustomerFormPage /> },
          { path: 'edit/:id', element: <CustomerFormPage /> },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
];
