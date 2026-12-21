import { useEffect, useState } from 'react';
import { Row, Col, ProgressBar, Table, Badge } from 'react-bootstrap';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDatum } from '../utils/format';
import { statusiPrijave } from '../utils/izazovi';
import Kartica from '../components/Kartica';

export default function Napredak() {
  const { user } = useAuth();
  const [napredak, setNapredak] = useState(null);
  const [rangLista, setRangLista] = useState(null);

  useEffect(() => {
    api.get('/progress').then((res) => setNapredak(res.data.data));
    api.get('/household/leaderboard').then((res) => setRangLista(res.data.data));
  }, []);

  if (!napredak) return <p>Učitavanje...</p>;

  const { level } = napredak;
  // Koliko je procenata predjeno od trenutnog do sledeceg nivoa
  const procenat = level.sledeci
    ? Math.round(((napredak.points - level.od) / (level.sledeci_od - level.od)) * 100)
    : 100;

  return (
    <>
      <h2 className="mb-3">Moj napredak</h2>
      <Row className="g-3 mb-4">
        <Col md={4}>
          <Kartica naslov="Poeni">
            <p className="fs-3 fw-bold mb-0">{napredak.points}</p>
          </Kartica>
        </Col>
        <Col md={4}>
          <Kartica naslov="Nivo">
            <p className="fs-4 fw-bold mb-2">{level.naziv}</p>
            <ProgressBar now={procenat} label={`${procenat}%`} />
            <p className="small text-muted mt-2 mb-0">
              {level.sledeci ? `Do nivoa „${level.sledeci}”: još ${level.poena_do_sledeceg} poena.` : 'Dostigli ste najviši nivo.'}
            </p>
          </Kartica>
        </Col>
        <Col md={4}>
          <Kartica naslov="Niz dana sa unosom">
            <p className="fs-3 fw-bold mb-0">{napredak.streak_days} {napredak.streak_days === 1 ? 'dan' : 'dana'}</p>
            <p className="small text-muted mb-0">Svakih 7 dana zaredom donosi 15 bonus poena.</p>
          </Kartica>
        </Col>
      </Row>

      <Row className="g-3">
        <Col lg={6}>
          <Kartica naslov="Moji izazovi">
            {napredak.challenges.length === 0 && <p className="text-muted mb-0">Niste se prijavili ni na jedan izazov.</p>}
            {napredak.challenges.length > 0 && (
              <Table size="sm" className="mb-0">
                <thead><tr><th>Izazov</th><th>Kraj</th><th>Rezultat</th></tr></thead>
                <tbody>
                  {napredak.challenges.map((p) => (
                    <tr key={p.id}>
                      <td>{p.challenge.title}</td>
                      <td>{formatDatum(p.challenge.ends_at)}</td>
                      <td>
                        <Badge bg={statusiPrijave[p.status].boja}>{statusiPrijave[p.status].tekst}</Badge>
                        {p.points_awarded > 0 && <span className="ms-1 small">+{p.points_awarded}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Kartica>
        </Col>
        <Col lg={6}>
          <Kartica naslov={rangLista ? `Rang lista: ${rangLista.household}` : 'Rang lista domaćinstva'}>
            {!rangLista && <p className="text-muted mb-0">Rang lista postoji kada ste u domaćinstvu.</p>}
            {rangLista && (
              <Table size="sm" className="mb-0">
                <thead><tr><th>#</th><th>Član</th><th>Nivo</th><th className="text-end">Poeni</th></tr></thead>
                <tbody>
                  {rangLista.members.map((c, i) => (
                    <tr key={c.id} className={c.id === user.id ? 'fw-bold' : ''}>
                      <td>{i + 1}</td>
                      <td>{c.name}</td>
                      <td>{c.level}</td>
                      <td className="text-end">{c.points}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Kartica>
        </Col>
      </Row>
    </>
  );
}
