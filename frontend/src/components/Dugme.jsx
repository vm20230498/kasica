import { Button, Spinner } from 'react-bootstrap';

// Dugme koje dok se ceka odgovor servera prikazuje "spinner" i ne moze da se klikne
export default function Dugme({ children, variant = 'primary', loading = false, ...props }) {
  return (
    <Button variant={variant} disabled={loading || props.disabled} {...props}>
      {loading ? <Spinner size="sm" /> : children}
    </Button>
  );
}