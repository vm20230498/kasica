import { useEffect, useState } from 'react';
import { Row, Col, Badge, Alert } from 'react-bootstrap';
import api from '../api/axios';
import { formatDatum, formatIznos, danas } from '../utils/format';
import { usloviIzazova, statusiIzazova, statusiPrijave } from '../utils/izazovi';
import Kartica from '../components/Kartica';
import Dugme from '../components/Dugme';
import ModalProzor from '../components/ModalProzor';

// Opis cilja izazova, npr. "Hrana: najviše 3.000,00 RSD"
function cilj(izazov) {
  if (izazov.condition_type === 'entry_days') return `${Number(izazov.target_value)} dana sa unosom`;
  if (izazov.condition_type === 'category_limit') {
    return `${izazov.category?.name}: najviše ${formatIznos(izazov.target_value)}`;
  }
  return `Uštedeti bar ${formatIznos(izazov.target_value)}`;
}

export default function Izazovi() {
  const [izazovi, setIzazovi] = useState([]);
  const [osvezi, setOsvezi] = useState(0);
  const [zaPrijavu, setZaPrijavu] = useState(null);
  const [poruka, setPoruka] = useState('');
  const [greska, setGreska] = useState('');

  useEffect(() => {
    api.get('/challenges').then((res) => setIzazovi(res.data.data));
  }, [osvezi]);

  const prijaviSe = async () => {
    try {
      await api.post(`/challenges/${zaPrijavu.id}/join`);
      setPoruka(`Prijavili ste se na izazov „${zaPrijavu.title}”.`);
      setOsvezi(osvezi + 1);
    } catch (error) {
      setGreska(error.response?.data?.message || 'Prijava nije uspela.');
      setOsvezi(osvezi + 1);
    }
    setZaPrijavu(null);
  };

  return (
    <>
      <h2 className="mb-3">Izazovi</h2>
      {poruka && <Alert variant="success" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}
      {greska && <Alert variant="danger" dismissible onClose={() => setGreska('')}>{greska}</Alert>}
      {izazovi.length === 0 && <p className="text-muted">Trenutno nema izazova.</p>}

      <Row className="g-3">
        {izazovi.map((iz) => {
          const prijava = iz.my_participation;
          const mozePrijava = iz.status === 'published' && iz.starts_at > danas() && !prijava;
          return (
            <Col md={6} lg={4} key={iz.id}>
              <Kartica>
                <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                  <h5 className="mb-0">{iz.title}</h5>
                  <Badge bg={statusiIzazova[iz.status].boja}>{statusiIzazova[iz.status].tekst}</Badge>
                </div>
                <p className="small">{iz.description}</p>
                <p className="small mb-1"><strong>Cilj:</strong> {cilj(iz)}</p>
                <p className="small mb-1"><strong>Vrsta:</strong> {usloviIzazova[iz.condition_type]}</p>
                <p className="small mb-1"><strong>Traje:</strong> {formatDatum(iz.starts_at)} – {formatDatum(iz.ends_at)}</p>
                <p className="small mb-2"><strong>Nagrada:</strong> {iz.reward_points} poena · prijavljenih: {iz.participations_count}</p>
                {prijava && (
                  <Badge bg={statusiPrijave[prijava.status].boja}>
                    {statusiPrijave[prijava.status].tekst}
                    {prijava.points_awarded > 0 && ` (+${prijava.points_awarded})`}
                  </Badge>
                )}
                {mozePrijava && <Dugme size="sm" onClick={() => setZaPrijavu(iz)}>Prijavi se</Dugme>}
                {!prijava && !mozePrijava && iz.status === 'published' && (
                  <span className="small text-muted">Izazov je počeo, prijava više nije moguća.</span>
                )}
              </Kartica>
            </Col>
          );
        })}
      </Row>

      <ModalProzor
        show={!!zaPrijavu}
        onHide={() => setZaPrijavu(null)}
        naslov="Prijava na izazov"
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setZaPrijavu(null)}>Odustani</Dugme>
          <Dugme onClick={prijaviSe}>Prijavi me</Dugme>
        </>}
      >
        {zaPrijavu && (
          <p className="mb-0">
            Da li želite da se prijavite na izazov „{zaPrijavu.title}”?<br />
            Uslov: {cilj(zaPrijavu)}, od {formatDatum(zaPrijavu.starts_at)} do {formatDatum(zaPrijavu.ends_at)}.<br />
            Ako ga ispunite, dobijate {zaPrijavu.reward_points} poena.
          </p>
        )}
      </ModalProzor>
    </>
  );
}
