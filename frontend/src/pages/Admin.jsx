import { useEffect, useState } from 'react';
import { Table, Form, Badge, Tabs, Tab, Alert } from 'react-bootstrap';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { greskeSaServera } from '../utils/format';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import ModalProzor from '../components/ModalProzor';

function Korisnici() {
  const { user } = useAuth();
  const [korisnici, setKorisnici] = useState([]);
  const [pretraga, setPretraga] = useState('');
  const [uloga, setUloga] = useState('');
  const [osvezi, setOsvezi] = useState(0);

  // Pretraga se salje serveru tek kad korisnik prestane da kuca (300 ms)
  useEffect(() => {
    const tajmer = setTimeout(() => {
      api.get('/admin/users', { params: { search: pretraga || undefined, role: uloga || undefined } })
        .then((res) => setKorisnici(res.data.data));
    }, 300);
    return () => clearTimeout(tajmer);
  }, [pretraga, uloga, osvezi]);

  const [greska, setGreska] = useState('');

  const promeniBlokadu = async (u) => {
    await api.patch(`/admin/users/${u.id}`, { is_blocked: !u.is_blocked });
    setOsvezi(osvezi + 1);
  };

  // Uloga se menja samo izmedju Korisnik i Administrator
  const promeniUlogu = async (u, uloga) => {
    setGreska('');
    try {
      await api.patch(`/admin/users/${u.id}`, { role: uloga });
    } catch (error) {
      setGreska(error.response?.data?.message || 'Promena uloge nije uspela.');
    }
    setOsvezi(osvezi + 1);
  };

  return (
    <>
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <div style={{ minWidth: 260 }}>
          <PoljeZaUnos name="search" placeholder="Pretraga po imenu ili e-mailu" value={pretraga}
            onChange={(e) => setPretraga(e.target.value)} />
        </div>
        <div>
          <Form.Select value={uloga} onChange={(e) => setUloga(e.target.value)} aria-label="Uloga">
            <option value="">Sve uloge</option>
            <option value="USER">Korisnik</option>
            <option value="MEMBER">Član domaćinstva</option>
            <option value="ADMIN">Administrator</option>
          </Form.Select>
        </div>
      </div>

      {greska && <Alert variant="danger" dismissible onClose={() => setGreska('')}>{greska}</Alert>}

      <div className="table-responsive">
        <Table className="bg-white align-middle">
          <thead>
            <tr><th>Ime</th><th>E-mail</th><th>Uloga</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {korisnici.length === 0 && (
              <tr><td colSpan="5" className="text-muted text-center">Nema korisnika.</td></tr>
            )}
            {korisnici.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  {u.id !== user.id && u.role.name !== 'MEMBER' ? (
                    <Form.Select size="sm" value={u.role.name} onChange={(e) => promeniUlogu(u, e.target.value)}
                      aria-label="Uloga" style={{ maxWidth: 170 }}>
                      <option value="USER">Korisnik</option>
                      <option value="ADMIN">Administrator</option>
                    </Form.Select>
                  ) : u.role.label}
                </td>
                <td>{u.is_blocked ? <Badge bg="danger">Blokiran</Badge> : <Badge bg="success">Aktivan</Badge>}</td>
                <td className="text-end">
                  {u.id !== user.id && (
                    <Dugme size="sm" variant={u.is_blocked ? 'outline-success' : 'outline-danger'} onClick={() => promeniBlokadu(u)}>
                      {u.is_blocked ? 'Odblokiraj' : 'Blokiraj'}
                    </Dugme>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  );
}

function SistemskeKategorije() {
  const [kategorije, setKategorije] = useState([]);
  const [osvezi, setOsvezi] = useState(0);
  const [poruka, setPoruka] = useState('');
  const [prikaziFormu, setPrikaziFormu] = useState(false);
  const [forma, setForma] = useState({ name: '', type: 'expense', color: '#0d6efd' });
  const [greske, setGreske] = useState({});

  useEffect(() => {
    api.get('/admin/categories').then((res) => setKategorije(res.data.data));
  }, [osvezi]);

  const sacuvaj = async () => {
    try {
      await api.post('/admin/categories', forma);
      setPrikaziFormu(false);
      setOsvezi(osvezi + 1);
    } catch (error) {
      setGreske(greskeSaServera(error));
    }
  };

  const ukljuci = async (k) => {
    await api.put(`/admin/categories/${k.id}`, { is_active: true });
    setOsvezi(osvezi + 1);
  };

  const obrisi = async (k) => {
    const res = await api.delete(`/admin/categories/${k.id}`);
    setPoruka(res.data.message);
    setOsvezi(osvezi + 1);
  };

  return (
    <>
      <div className="mb-3">
        <Dugme onClick={() => { setForma({ name: '', type: 'expense', color: '#0d6efd' }); setGreske({}); setPrikaziFormu(true); }}>
          Nova sistemska kategorija
        </Dugme>
      </div>
      {poruka && <Alert variant="info" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}

      <Table className="bg-white align-middle">
        <thead>
          <tr><th>Naziv</th><th>Tip</th><th>Broj transakcija</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {kategorije.map((k) => (
            <tr key={k.id}>
              <td><span className="tacka" style={{ background: k.color }}></span>{k.name}</td>
              <td>{k.type === 'income' ? 'Prihod' : 'Rashod'}</td>
              <td>{k.transactions_count}</td>
              <td>{k.is_active ? 'Aktivna' : <span className="text-muted">Isključena</span>}</td>
              <td className="text-end">
                {k.is_active ? (
                  <Dugme size="sm" variant="outline-danger" onClick={() => obrisi(k)}>Obriši</Dugme>
                ) : (
                  <Dugme size="sm" variant="outline-success" onClick={() => ukljuci(k)}>Uključi</Dugme>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <ModalProzor
        show={prikaziFormu}
        onHide={() => setPrikaziFormu(false)}
        naslov="Nova sistemska kategorija"
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setPrikaziFormu(false)}>Odustani</Dugme>
          <Dugme onClick={sacuvaj}>Sačuvaj</Dugme>
        </>}
      >
        <PoljeZaUnos label="Naziv" name="name" value={forma.name}
          onChange={(e) => setForma({ ...forma, name: e.target.value })} error={greske.name} />
        <PoljeZaUnos label="Tip" name="type" value={forma.type}
          opcije={[{ value: 'expense', label: 'Rashod' }, { value: 'income', label: 'Prihod' }]}
          onChange={(e) => setForma({ ...forma, type: e.target.value })} error={greske.type} />
        <PoljeZaUnos label="Boja" name="color" type="color" value={forma.color}
          onChange={(e) => setForma({ ...forma, color: e.target.value })} error={greske.color} />
      </ModalProzor>
    </>
  );
}

export default function Admin() {
  return (
    <>
      <h2 className="mb-3">Administracija</h2>
      <Tabs defaultActiveKey="korisnici" className="mb-3">
        <Tab eventKey="korisnici" title="Korisnici"><Korisnici /></Tab>
        <Tab eventKey="kategorije" title="Sistemske kategorije"><SistemskeKategorije /></Tab>
      </Tabs>
    </>
  );
}