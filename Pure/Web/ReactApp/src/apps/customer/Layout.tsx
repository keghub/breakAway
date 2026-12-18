import { Box, Typography } from '@mui/material';
import { Outlet } from 'react-router';

/** The header around every customer page. */
export function Layout() {
  return (
    <Box sx={{ bgcolor: 'background.paper', color: 'text.primary', maxWidth: 960, py: 2 }}>
      <Typography variant="h5" component="h2" fontWeight="bold" mb={3}>
        Customers
      </Typography>
      <Outlet />
    </Box>
  );
}
