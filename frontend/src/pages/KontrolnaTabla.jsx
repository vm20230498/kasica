import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Row, Col, Table, Spinner } from 'react-bootstrap';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import api from '../api/axios';
import { formatIznos, formatDatum, tekuciMesec } from '../utils/format';
import Kartica from '../components/Kartica';
import IzborMeseca from '../components/IzborMeseca';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function KontrolnaTabla() {
  const [mesec, setMesec] = useState(tekuciMesec());
  const [podaci, setPodaci] = useState(null);

  // Svaki put kad se promeni mesec ponovo ucitavamo zbirne podatke
  useEffect(() => {
    api.get('/dashboard', { params: { month: mesec } }).then((res) => setPodaci(res.data.data));
  }, [mesec]);

  if (!podaci) return <Spinner />;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h2 className="mb-0">Kontrolna tabla</h2>
        <IzborMeseca value={mesec} onChange={setMesec} />
      </div>

      <Row className="g-3 mb-4">
        <Col md={4}>
          <Kartica naslov="Prihodi"><div className="iznos text-success">{formatIznos(podaci.income)}</div></Kartica>
        </Col>
        <Col md={4}>
          <Kartica naslov="Rashodi"><div className="iznos text-danger">{formatIznos(podaci.expense)}</div></Kartica>
        </Col>
        <Col md={4}>
          <Kartica naslov="Razlika">
            <div className={`iznos ${podaci.balance < 0 ? 'text-danger' : ''}`}>{formatIznos(podaci.balance)}</div>
          </Kartica>
        </Col>
      </Row>

      <Row className="g-3">
        <Col lg={5}>
          <Kartica naslov="Rashodi po kategorijama">
            {podaci.by_category.length === 0 ? (
              <p className="text-muted mb-0">Nema rashoda u ovom mesecu.</p>
            ) : (
              <Pie data={{
                labels: podaci.by_category.map((k) => k.name),
                datasets: [{
                  data: podaci.by_category.map((k) => Number(k.total)),
                  backgroundColor: podaci.by_category.map((k) => k.color),
                }],
              }} />
            )}
          </Kartica>
        </Col>
        <Col lg={7}>
          <Kartica naslov="Poslednji unosi">
            <Table size="sm" className="mb-2">
              <tbody>
                {podaci.latest.map((t) => (
                  <tr key={t.id}>
                    <td>{formatDatum(t.date)}</td>
                    <td>{t.category.name}</td>
                    <td className={`text-end ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatIznos(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Link to="/transakcije">Sve transakcije</Link>
          </Kartica>
        </Col>
      </Row>
    </>
  );
}
