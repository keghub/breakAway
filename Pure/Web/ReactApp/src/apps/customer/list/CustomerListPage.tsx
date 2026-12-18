import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  Link as MuiLink,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useApi, useCustomerList, useRevalidate } from '../hooks';
import { ConfirmDialog } from '../shared/ConfirmDialog';
import { StatusSnackbar } from '../shared/StatusSnackbar';
import type { StatusMessage } from '../shared/types';
import type { CustomerListItem } from '../types';

export function CustomerListPage() {
  const api = useApi();
  const location = useLocation();
  const { data: customers, isLoading, error } = useCustomerList(api);
  const revalidate = useRevalidate();

  // A page that navigates here after a save passes its message along.
  const [status, setStatus] = useState<StatusMessage | null>(
    (location.state as { status?: StatusMessage } | null)?.status ?? null,
  );
  const [toDelete, setToDelete] = useState<CustomerListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.remove(toDelete.id);
      setStatus({ type: 'success', message: 'Customer deleted successfully' });
      setToDelete(null);
      await revalidate();
    } catch (e) {
      setStatus({ type: 'error', message: e instanceof Error ? e.message : 'The delete failed.' });
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      <Button component={Link} to="/add" variant="contained" startIcon={<AddIcon />} sx={{ mb: 2 }}>
        Add a new customer
      </Button>

      {error ? (
        <Alert severity="error">{error instanceof Error ? error.message : 'The customers could not be loaded.'}</Alert>
      ) : isLoading ? (
        <CircularProgress aria-label="Loading customers" />
      ) : (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>Title</TableCell>
              <TableCell>First name</TableCell>
              <TableCell>Last name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {customers?.map((customer) => (
              <TableRow key={customer.id} hover>
                <TableCell>
                  <MuiLink component={Link} to={`/edit/${customer.id}`}>
                    Details
                  </MuiLink>
                </TableCell>
                <TableCell>{customer.title}</TableCell>
                <TableCell>{customer.firstName}</TableCell>
                <TableCell>{customer.lastName}</TableCell>
                <TableCell>{customer.customerType}</TableCell>
                <TableCell align="right">
                  <Tooltip title="Delete">
                    <IconButton size="small" aria-label="Delete" onClick={() => setToDelete(customer)}>
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
            {customers?.length === 0 && (
              <TableRow>
                <TableCell colSpan={6}>There are no customers yet.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        icon={<DeleteOutlineIcon />}
        color="error"
        title="Delete customer?"
        message={
          toDelete && (
            <>
              {[toDelete.firstName, toDelete.lastName].filter(Boolean).join(' ')} will be deleted. This cannot be undone.
            </>
          )
        }
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />

      <StatusSnackbar status={status} onClose={() => setStatus(null)} />
    </Box>
  );
}
