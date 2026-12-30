import { Paper, Step, StepLabel, Stepper } from '@mui/material';

const STEPS = ['Trip overview', 'Assign resources', 'Confirmation'];

// Shared 3-step header for the Trip Authorization flow (6.1 -> 6.2 -> 6.3).
export default function AuthorizationStepper({ activeStep }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
      <Stepper activeStep={activeStep} alternativeLabel>
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>
    </Paper>
  );
}
