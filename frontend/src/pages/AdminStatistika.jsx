import { useEffect, useState } from 'react';
import { Row, Col, Table, Badge } from 'react-bootstrap';
import api from '../api/axios';
import { statusiIzazova } from '../utils/izazovi';
import Kartica from '../components/Kartica';

// Zbirni podaci za administratora (bez pojedinacnih transakcija korisnika)
export default function AdminStatistika() {
  const [stat, setStat] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then((res) => setStat(res.data.data));
  }, []);

  if (!stat) return <p>Učitavanje...</p>;

  return (
    <Row className="g-3">
      <Col md={4}>
        <Kartica naslov="Korisnici po ulogama">
          <Table size="sm" className="mb-0">
            <tbody>
              {stat.users_by_role.map((r) => (
                <tr key={r.role}><td>{r.role}</td><td className="text-end fw-bold">{r.count}</td></tr>
              ))}
            </tbody>
          </Table>
        </Kartica>
      </Col>
      <Col md={4}>
        <Kartica naslov="Aktivni u poslednjih 30 dana">
          <p className="fs-3 fw-bold mb-0">{stat.active_last_30_days}</p>
          <p className="small text-muted mb-0">korisnika je uneo bar jednu transakciju</p>
        </Kartica>
      </Col>
      <Col md={4}>
        <Kartica naslov="Učešće u izazovima">
          {stat.challenges.length === 0 && <p className="text-muted mb-0">Nema objavljenih izazova.</p>}
          <Table size="sm" className="mb-0">
            <tbody>
              {stat.challenges.map((c) => (
                <tr key={c.id}>
                  <td>{c.title} <Badge bg={statusiIzazova[c.status].boja}>{statusiIzazova[c.status].tekst}</Badge></td>
                  <td className="text-end fw-bold">{c.participations_count}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Kartica>
      </Col>
    </Row>
  );
}
