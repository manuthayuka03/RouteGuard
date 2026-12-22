import { Alert, CircularProgress } from '@mui/material';

export default function Loading({ error }) {
  if (error) return <Alert severity="error">Could not load data. Start the mock server with “npm run mock”, then reload.</Alert>;
  return <CircularProgress aria-label="Loading" />;
}