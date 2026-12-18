import { MenuItem, Stack, TextField, Typography } from '@mui/material';
import type { FormErrors, FormValues } from '../../hooks';
import type { Lookups } from '../../types';

interface Props {
  values: FormValues;
  /** Only the errors of a field are shown once the user has tried to save. */
  errors: FormErrors;
  lookups: Lookups;
  disabled: boolean;
  onChange: (change: Partial<FormValues>) => void;
}

/** The customer fields, in the three groups of the MVC form. */
export function CustomerForm({ values, errors, lookups, disabled, onChange }: Props) {
  return (
    <Stack spacing={3} sx={{ maxWidth: 560 }}>
      <Stack component="fieldset" spacing={2} sx={{ border: 0, p: 0, m: 0 }} disabled={disabled}>
        <Typography component="legend" variant="subtitle1" fontWeight="bold" mb={1}>
          Customer information
        </Typography>
        <TextField
          label="First name"
          value={values.firstName}
          onChange={(e) => onChange({ firstName: e.target.value })}
          error={!!errors.firstName}
          helperText={errors.firstName}
          required
        />
        <TextField
          label="Last name"
          value={values.lastName}
          onChange={(e) => onChange({ lastName: e.target.value })}
          error={!!errors.lastName}
          helperText={errors.lastName}
          required
        />
        <TextField label="Title" value={values.title} onChange={(e) => onChange({ title: e.target.value })} />
        <TextField
          select
          label="Customer type"
          value={values.customerTypeId}
          onChange={(e) => onChange({ customerTypeId: e.target.value })}
        >
          {lookups.customerTypes.map((o) => (
            <MenuItem key={o.value} value={String(o.value)}>
              {o.text}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Notes"
          value={values.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          multiline
          minRows={3}
        />
      </Stack>

      <Stack component="fieldset" spacing={2} sx={{ border: 0, p: 0, m: 0 }} disabled={disabled}>
        <Typography component="legend" variant="subtitle1" fontWeight="bold" mb={1}>
          Activities
        </Typography>
        <TextField
          select
          label="Primary activity"
          value={values.primaryActivityId}
          onChange={(e) => onChange({ primaryActivityId: e.target.value })}
          error={!!errors.primaryActivityId}
          helperText={errors.primaryActivityId}
          required
        >
          <MenuItem value="">--- Select activity ---</MenuItem>
          {lookups.activities.map((o) => (
            <MenuItem key={o.value} value={String(o.value)}>
              {o.text}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Stack component="fieldset" spacing={2} sx={{ border: 0, p: 0, m: 0 }} disabled={disabled}>
        <Typography component="legend" variant="subtitle1" fontWeight="bold" mb={1}>
          Destinations
        </Typography>
        <TextField
          select
          label="Primary destination"
          value={values.primaryDestinationId}
          onChange={(e) => onChange({ primaryDestinationId: e.target.value })}
          error={!!errors.primaryDestinationId}
          helperText={errors.primaryDestinationId}
          required
        >
          <MenuItem value="">--- Select destination ---</MenuItem>
          {lookups.destinations.map((o) => (
            <MenuItem key={o.value} value={String(o.value)}>
              {o.text}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
    </Stack>
  );
}
