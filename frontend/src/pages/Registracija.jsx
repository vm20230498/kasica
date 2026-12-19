import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Form } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { greskeSaServera } from '../utils/format';
import Kartica from '../components/Kartica';
import PoljeZaUnos from '../components/PoljeZaUnos';
import Dugme from '../components/Dugme';

export default function Registracija() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [forma, setForma] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [greske, setGreske] = useState({});
  const [poruka, setPoruka] = useState('');
  const [ucitava, setUcitava] = useState(false);

  const promena = (e) => setForma({ ...forma, [e.target.name]: e.target.value });

  const proveri = () => {
    const g = {};
    if (!forma.name.trim()) g.name = 'Unesite ime.';
    if (!forma.email.includes('@')) g.email = 'Unesite ispravnu e-mail adresu.';
    if (forma.password.length < 8) g.password = 'Lozinka mora imati bar 8 znakova.';
    if (forma.password !== forma.password_confirmation) g.password_confirmation = 'Lozinke se ne poklapaju.';
    setGreske(g);
    return Object.keys(g).length === 0;
  };

  const posalji = async (e) => {
    e.preventDefault();
    setPoruka('');
    if (!proveri()) return;
    setUcitava(true);
    try {
      await register(forma);
      navigate('/');
    } catch (error) {
      setGreske(greskeSaServera(error));
      setPoruka(error.response?.data?.message || 'Server nije dostupan.');
    } finally {
      setUcitava(false);
    }
  };

  return (
    <div className="forma-uska">
      <Kartica naslov="Registracija">
        {poruka && <Alert variant="danger">{poruka}</Alert>}
        <Form onSubmit={posalji} noValidate>
          <PoljeZaUnos label="Ime" name="name" value={forma.name} onChange={promena} error={greske.name} />
          <PoljeZaUnos label="E-mail" name="email" type="email" value={forma.email} onChange={promena} error={greske.email} />
          <PoljeZaUnos label="Lozinka" name="password" type="password" value={forma.password} onChange={promena} error={greske.password} />
          <PoljeZaUnos label="Ponovite lozinku" name="password_confirmation" type="password"
            value={forma.password_confirmation} onChange={promena} error={greske.password_confirmation} />
          <Dugme type="submit" loading={ucitava} className="w-100">Napravi nalog</Dugme>
        </Form>
        <p className="mt-3 mb-0 small">Već imate nalog? <Link to="/prijava">Prijavite se</Link></p>
      </Kartica>
    </div>
  );
}
