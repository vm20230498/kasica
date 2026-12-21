import { Form } from 'react-bootstrap';

// Izbor meseca (koristi se na kontrolnoj tabli, transakcijama i budzetima)
export default function IzborMeseca({ value, onChange }) {
  return (
    <Form.Control
      type="month"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{ maxWidth: 180 }}
      aria-label="Mesec"
    />
  );
}
