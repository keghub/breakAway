import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { routes } from './routes';
import { ConfigContext } from './shared/config';

// Pure's Bootstrap 3 sets the page's root font size to 10px (62.5%), and MUI sizes its text and icons in rem.
// Telling the theme keeps them at their normal size.
const theme = createTheme({ palette: { mode: 'light' }, typography: { htmlFontSize: 10 } });

function mount() {
  const container = document.getElementById('customer-app');

  if (!container) {
    console.error('customer: Container element #customer-app not found.');
    return;
  }

  // basePath is where the app lives, e.g. /ReactCustomer; the routes in routes.tsx are below it.
  const { basePath } = container.dataset;
  if (!basePath) {
    console.error('customer: Missing data-base-path on container element.');
    return;
  }

  const router = createBrowserRouter(routes, { basename: basePath });
  const config = { apiBase: basePath };

  const root = createRoot(container);
  // Render errors are shown by the routes' errorElement (RouteErrorPage).
  root.render(
    <StrictMode>
      <ThemeProvider theme={theme}>
        <ConfigContext.Provider value={config}>
          <RouterProvider router={router} />
        </ConfigContext.Provider>
      </ThemeProvider>
    </StrictMode>,
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
