import { Form } from 'react-bootstrap';

// Polje za unos sa natpisom i porukom o gresci ispod polja.
// Ako se proslede "opcije", prikazuje se padajuca lista (select).
export default function PoljeZaUnos({ label, error, opcije, ...props }) {
  return (
    <Form.Group className="mb-3" controlId={props.name}>
      {label && <Form.Label>{label}</Form.Label>}
      {opcije ? (
        <Form.Select isInvalid={!!error} {...props}>
          <option value="">Izaberite...</option>
          {opcije.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Form.Select>
      ) : (
        <Form.Control isInvalid={!!error} {...props} />
      )}
      <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
    </Form.Group>
  );
}