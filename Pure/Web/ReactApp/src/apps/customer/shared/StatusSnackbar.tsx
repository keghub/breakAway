import { Alert, Snackbar } from '@mui/material';
import type { StatusMessage } from './types';

interface Props {
  status: StatusMessage | null;
  onClose: () => void;
}

export function StatusSnackbar({ status, onClose }: Props) {
  return (
    <Snackbar
      open={!!status}
      autoHideDuration={6000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      {status ? (
        <Alert onClose={onClose} severity={status.type} variant="filled" sx={{ width: '100%' }}>
          {status.message}
        </Alert>
      ) : undefined}
    </Snackbar>
  );
}
