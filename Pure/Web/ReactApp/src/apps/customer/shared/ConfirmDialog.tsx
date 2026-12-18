import { Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, Typography, alpha } from '@mui/material';
import { useId, type ReactNode } from 'react';

interface Props {
  open: boolean;
  /** A large icon in a soft circle above the title. */
  icon: ReactNode;
  color: 'primary' | 'success' | 'error';
  title: string;
  message: ReactNode;
  confirmLabel: string;
  /** Shows a spinner on the confirm button and blocks closing, while the action runs. */
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** The matchmaker's confirmation dialog: icon, title, a short message and full-width Cancel / confirm buttons. */
export function ConfirmDialog({ open, icon, color, title, message, confirmLabel, busy = false, onCancel, onConfirm }: Props) {
  const titleId = useId();
  return (
    <Dialog
      open={open}
      onClose={() => !busy && onCancel()}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      slotProps={{ paper: { sx: { borderRadius: 3 } } }}
    >
      <DialogContent sx={{ pt: 4, pb: 1, textAlign: 'center' }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            mx: 'auto',
            mb: 2,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color: `${color}.main`,
            bgcolor: (t) => alpha(t.palette[color].main, 0.12),
            '& svg': { fontSize: 32 },
          }}
        >
          {icon}
        </Box>
        <Typography id={titleId} variant="h6" component="h2" fontWeight="bold">
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={1}>
          {message}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1 }}>
        <Button fullWidth variant="outlined" color="inherit" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button
          fullWidth
          variant="contained"
          color={color}
          onClick={onConfirm}
          disabled={busy}
          startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
