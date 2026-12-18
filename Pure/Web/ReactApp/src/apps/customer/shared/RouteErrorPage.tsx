import { Alert, AlertTitle, Box, Button } from '@mui/material';
import { isRouteErrorResponse, useRouteError } from 'react-router';

/**
 * Shown by react-router when a page fails to render. With a data router, react-router catches these errors itself
 * (an ErrorBoundary around RouterProvider never sees them) and would otherwise show its default screen with a stack.
 */
export function RouteErrorPage() {
  const error = useRouteError();
  console.error('customer: a page failed to render.', error);

  const message =
    error instanceof Error
      ? error.message
      : isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : 'An unexpected error occurred.';

  return (
    <Box sx={{ py: 3 }}>
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => window.location.reload()}>
            Reload
          </Button>
        }
      >
        <AlertTitle>Something went wrong</AlertTitle>
        {message}
      </Alert>
    </Box>
  );
}
