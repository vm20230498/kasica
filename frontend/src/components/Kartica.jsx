import { Card } from 'react-bootstrap';

// Kartica sa naslovom za prikaz grupisanih informacija
export default function Kartica({ naslov, children, className = '' }) {
  return (
    <Card className={`shadow-sm h-100 ${className}`}>
      <Card.Body>
        {naslov && <Card.Title className="fs-6 text-muted">{naslov}</Card.Title>}
        {children}
      </Card.Body>
    </Card>
  );
}