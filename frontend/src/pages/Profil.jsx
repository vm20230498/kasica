import { useState } from 'react';
import { Row, Col, Alert, Form } from 'react-bootstrap';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { greskeSaServera } from '../utils/format';
import Kartica from '../components/Kartica';
import PoljeZaUnos from '../components/PoljeZaUnos';
import Dugme from '../components/Dugme';

const praznaLozinka = { current_password: '', password: '', password_confirmation: '' };

export default function Profil() {
  const { user, osveziKorisnika } = useAuth();
  const [podaci, setPodaci] = useState({ name: user.name, currency: user.currency || 'RSD' });
  const [lozinka, setLozinka] = useState(praznaLozinka);
  const [greske, setGreske] = useState({});
  const [poruka, setPoruka] = useState('');
  const [cuva, setCuva] = useState(false);

  // Zajednicko slanje za oba dela forme (podaci ili lozinka)
  const posalji = async (telo, uspeh) => {
    setGreske({});
    setPoruka('');
    setCuva(true);
    try {
      const res = await api.patch('/me', telo);
      osveziKorisnika(res.data.data);
      setPoruka(uspeh);
      return true;
    } catch (error) {
      setGreske(greskeSaServera(error));
      return false;
    } finally {
      setCuva(false);
    }
  };

  const sacuvajPodatke = (e) => {
    e.preventDefault();
    if (!podaci.name.trim()) { setGreske({ name: 'Unesite ime.' }); return; }
    posalji(podaci, 'Podaci su sačuvani.');
  };

  const promeniLozinku = async (e) => {
    e.preventDefault();
    const g = {};
    if (!lozinka.current_password) g.current_password = 'Unesite trenutnu lozinku.';
    if (lozinka.password.length < 8) g.password = 'Lozinka mora imati bar 8 znakova.';
    if (lozinka.password !== lozinka.password_confirmation) g.password_confirmation = 'Lozinke se ne poklapaju.';
    if (Object.keys(g).length) { setGreske(g); return; }
    if (await posalji(lozinka, 'Lozinka je promenjena.')) setLozinka(praznaLozinka);
  };

  const promenaLozinke = (e) => setLozinka({ ...lozinka, [e.target.name]: e.target.value });

  return (
    <>
      <h2 className="mb-3">Moj profil</h2>
      {poruka && <Alert variant="success" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}
      <Row className="g-3">
        <Col md={6}>
          <Kartica naslov="Osnovni podaci">
            <Form onSubmit={sacuvajPodatke} noValidate>
              <PoljeZaUnos label="Ime" name="name" value={podaci.name}
                onChange={(e) => setPodaci({ ...podaci, name: e.target.value })} error={greske.name} />
              <PoljeZaUnos label="E-mail" name="email" value={user.email} disabled />
              <PoljeZaUnos label="Valuta u kojoj vodite finansije" name="currency" value={podaci.currency}
                opcije={[{ value: 'RSD', label: 'RSD (dinar)' }, { value: 'EUR', label: 'EUR (evro)' }]}
                onChange={(e) => setPodaci({ ...podaci, currency: e.target.value })} error={greske.currency} />
              <Dugme type="submit" loading={cuva}>Sačuvaj</Dugme>
            </Form>
          </Kartica>
        </Col>
        <Col md={6}>
          <Kartica naslov="Promena lozinke">
            <Form onSubmit={promeniLozinku} noValidate>
              <PoljeZaUnos label="Trenutna lozinka" name="current_password" type="password"
                value={lozinka.current_password} onChange={promenaLozinke} error={greske.current_password} />
              <PoljeZaUnos label="Nova lozinka" name="password" type="password"
                value={lozinka.password} onChange={promenaLozinke} error={greske.password} />
              <PoljeZaUnos label="Ponovite novu lozinku" name="password_confirmation" type="password"
                value={lozinka.password_confirmation} onChange={promenaLozinke} error={greske.password_confirmation} />
              <Dugme type="submit" loading={cuva}>Promeni lozinku</Dugme>
            </Form>
          </Kartica>
        </Col>
      </Row>
    </>
  );
}
