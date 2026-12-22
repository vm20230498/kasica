import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Form, ListGroup } from 'react-bootstrap';
import api from '../api/axios';
import { formatDatum } from '../utils/format';
import { useAuth, pocetnaZaUlogu } from '../context/AuthContext';
import Kartica from '../components/Kartica';
import PoljeZaUnos from '../components/PoljeZaUnos';
import Dugme from '../components/Dugme';

export default function Prijava() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [lozinka, setLozinka] = useState('');
  const [greske, setGreske] = useState({});
  const [poruka, setPoruka] = useState('');
  const [ucitava, setUcitava] = useState(false);
  const [izazovi, setIzazovi] = useState([]);

  // Gost vidi aktivne izazove, da zna sta ga ceka posle registracije
  useEffect(() => {
    api.get('/challenges/public').then((res) => setIzazovi(res.data.data)).catch(() => {});
  }, []);

  // Provera unosa pre slanja na server
  const proveri = () => {
    const g = {};
    if (!email.includes('@')) g.email = 'Unesite ispravnu e-mail adresu.';
    if (!lozinka) g.password = 'Unesite lozinku.';
    setGreske(g);
    return Object.keys(g).length === 0;
  };

  const posalji = async (e) => {
    e.preventDefault();
    setPoruka('');
    if (!proveri()) return;
    setUcitava(true);
    try {
      const user = await login(email, lozinka);
      navigate(pocetnaZaUlogu(user));
    } catch (error) {
      setPoruka(error.response?.data?.message || 'Server nije dostupan.');
    } finally {
      setUcitava(false);
    }
  };

  return (
    <div className="forma-uska">
      <p className="text-muted">
        Kasica vam pomaže da pratite prihode i rashode, postavite mesečne budžete i dobijete upozorenje pre nego što ih prekoračite.
        Za redovno vođenje finansija osvajate poene i učestvujete u izazovima.
      </p>
      <Kartica naslov="Prijava">
        {poruka && <Alert variant="danger">{poruka}</Alert>}
        <Form onSubmit={posalji} noValidate>
          <PoljeZaUnos label="E-mail" name="email" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} error={greske.email} />
          <PoljeZaUnos label="Lozinka" name="password" type="password" value={lozinka}
            onChange={(e) => setLozinka(e.target.value)} error={greske.password} />
          <Dugme type="submit" loading={ucitava} className="w-100">Prijavi se</Dugme>
        </Form>
        <p className="mt-3 mb-0 small">Nemate nalog? <Link to="/registracija">Registrujte se</Link></p>
      </Kartica>

      {izazovi.length > 0 && (
        <div className="mt-4">
          <h6 className="text-muted">Aktivni izazovi</h6>
          <ListGroup>
            {izazovi.map((iz) => (
              <ListGroup.Item key={iz.id}>
                <div className="fw-semibold">{iz.title}</div>
                <div className="small">{iz.description}</div>
                <div className="small text-muted">
                  {formatDatum(iz.starts_at)} – {formatDatum(iz.ends_at)} · nagrada {iz.reward_points} poena
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </div>
      )}
    </div>
  );
}
