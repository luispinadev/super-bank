import _Button, { ButtonProps } from '@mui/material/Button';

function Primary(props: Omit<ButtonProps, 'variant'>) {
  return <_Button variant="contained" color="primary" {...props} />;
}
function Secondary(props: Omit<ButtonProps, 'variant'>) {
  return <_Button variant="contained" color="secondary" {...props} />;
}
function Neutral(props: Omit<ButtonProps, 'variant'>) {
  return <_Button variant="text" {...props} />;
}

const Button = {
  Primary,
  Secondary,
  Neutral,
};

export default Button;
