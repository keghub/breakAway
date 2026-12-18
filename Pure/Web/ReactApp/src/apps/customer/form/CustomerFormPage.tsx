import { Alert, Box, Button, CircularProgress, Link as MuiLink, Stack } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useApi, useCustomer, useCustomerDraft, useLookups, useRevalidate } from '../hooks';
import { StatusSnackbar } from '../shared/StatusSnackbar';
import type { StatusMessage } from '../shared/types';
import { UnsavedChangesGuard } from '../shared/UnsavedChangesGuard';
import { CustomerForm } from './components/CustomerForm';

const NOT_FOUND = 'Not found.';

/** The add form (no id in the route) and the edit form (/edit/:id). */
export function CustomerFormPage() {
  const params = useParams();
  const id = params.id === undefined ? null : Number(params.id);
  const api = useApi();
  const navigate = useNavigate();
  const revalidate = useRevalidate();

  const { data: customer, isLoading: loadingCustomer, error: customerError } = useCustomer(api, id);
  const { data: lookups, isLoading: loadingLookups, error: lookupsError } = useLookups(api);
  const draft = useCustomerDraft(customer, lookups);

  const [status, setStatus] = useState<StatusMessage | null>(null);
  // Errors are shown under the fields once the user has tried to save.
  const [showErrors, setShowErrors] = useState(false);

  // A customer that does not exist (any more) sends the user back to the list, as the MVC edit page does.
  const notFound = customerError instanceof Error && customerError.message === NOT_FOUND;
  useEffect(() => {
    if (notFound) {
      navigate('/', {
        replace: true,
        state: { status: { type: 'error', message: `Customer with id '${id}' was not found` } satisfies StatusMessage },
      });
    }
  }, [notFound, navigate, id]);

  const loadError = lookupsError ?? (notFound ? undefined : customerError);
  const loading = loadingLookups || (id !== null && loadingCustomer);

  const onSave = async () => {
    if (!draft.valid) {
      setShowErrors(true);
      return;
    }
    try {
      await draft.save(async (request) => {
        if (id === null) {
          await api.create(request);
        } else {
          await api.update(id, request);
        }
      });
    } catch (e) {
      setStatus({ type: 'error', message: e instanceof Error ? e.message : 'The save failed.' });
      return;
    }

    // Saved: a failed reload shows as the page's load error, not as a failed save.
    await revalidate().catch(() => undefined);
    draft.saved();
    setShowErrors(false);
    if (id === null) {
      navigate('/', { state: { status: { type: 'success', message: 'Customer added successfully' } satisfies StatusMessage } });
    } else {
      setStatus({ type: 'success', message: 'Changes saved successfully' });
    }
  };

  return (
    <Box>
      <MuiLink component={Link} to="/" underline="hover" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mb: 3 }}>
        <ArrowBackIcon fontSize="small" />
        Back to customer list
      </MuiLink>

      {loadError ? (
        <Alert severity="error">{loadError instanceof Error ? loadError.message : 'The customer could not be loaded.'}</Alert>
      ) : loading || !lookups ? (
        <CircularProgress aria-label="Loading" />
      ) : (
        <Stack spacing={3}>
          <CustomerForm
            values={draft.values}
            errors={showErrors ? draft.errors : {}}
            lookups={lookups}
            disabled={draft.saving}
            onChange={draft.setValues}
          />
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              onClick={onSave}
              disabled={draft.saving}
              startIcon={draft.saving ? <CircularProgress size={16} color="inherit" /> : undefined}
            >
              Save
            </Button>
            <Button color="inherit" onClick={draft.discard} disabled={!draft.dirty || draft.saving}>
              Discard changes
            </Button>
          </Stack>
        </Stack>
      )}

      <UnsavedChangesGuard dirty={draft.dirty && !draft.saving} />
      <StatusSnackbar status={status} onClose={() => setStatus(null)} />
    </Box>
  );
}
