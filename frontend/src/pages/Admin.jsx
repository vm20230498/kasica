import { useEffect, useState } from 'react';
import { Table, Form, Badge, Tabs, Tab, Alert } from 'react-bootstrap';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { greskeSaServera } from '../utils/format';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import ModalProzor from '../components/ModalProzor';
import AdminIzazovi from './AdminIzazovi';
import AdminStatistika from './AdminStatistika';

function Korisnici() {
  const { user } = useAuth();
  const [korisnici, setKorisnici] = useState([]);
  const [pretraga, setPretraga] = useState('');
  const [uloga, setUloga] = useState('');
  const [status, setStatus] = useState('');
  const [osvezi, setOsvezi] = useState(0);

  // Pretraga se salje serveru tek kad korisnik prestane da kuca (300 ms)
  useEffect(() => {
    const tajmer = setTimeout(() => {
      api.get('/admin/users', { params: { search: pretraga || undefined, role: uloga || undefined, status: status || undefined } })
        .then((res) => setKorisnici(res.data.data));
    }, 300);
    return () => clearTimeout(tajmer);
  }, [pretraga, uloga, status, osvezi]);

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
        <div>
          <Form.Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="">Svi statusi</option>
            <option value="active">Aktivni</option>
            <option value="blocked">Blokirani</option>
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

function Domacinstva() {
  const [domacinstva, setDomacinstva] = useState([]);
  const [slobodni, setSlobodni] = useState([]);
  const [osvezi, setOsvezi] = useState(0);
  const [poruka, setPoruka] = useState('');
  const [prikaziFormu, setPrikaziFormu] = useState(false);
  const [forma, setForma] = useState({ name: '', owner_id: '' });
  const [greske, setGreske] = useState({});
  // Za svako domacinstvo pamti se koji korisnik je izabran za dodavanje
  const [izabrani, setIzabrani] = useState({});

  useEffect(() => {
    api.get('/admin/households').then((res) => {
      setDomacinstva(res.data.data);
      setSlobodni(res.data.free_users);
    });
  }, [osvezi]);

  const opcijeKorisnika = slobodni.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }));

  const napravi = async () => {
    try {
      await api.post('/admin/households', forma);
      setPrikaziFormu(false);
      setOsvezi(osvezi + 1);
    } catch (error) {
      setGreske(greskeSaServera(error));
    }
  };

  const dodajClana = async (d) => {
    try {
      await api.post(`/admin/households/${d.id}/members`, { user_id: izabrani[d.id] });
      setIzabrani({ ...izabrani, [d.id]: '' });
      setPoruka('');
      setOsvezi(osvezi + 1);
    } catch (error) {
      setPoruka(error.response?.data?.message ?? 'Član nije dodat.');
    }
  };

  const ukloniClana = async (d, u) => {
    const res = await api.delete(`/admin/households/${d.id}/members/${u.id}`);
    setPoruka(res.data.message);
    setOsvezi(osvezi + 1);
  };

  const obrisi = async (d) => {
    const res = await api.delete(`/admin/households/${d.id}`);
    setPoruka(res.data.message);
    setOsvezi(osvezi + 1);
  };

  return (
    <>
      <div className="mb-3">
        <Dugme onClick={() => { setForma({ name: '', owner_id: '' }); setGreske({}); setPrikaziFormu(true); }}>
          Novo domaćinstvo
        </Dugme>
      </div>
      {poruka && <Alert variant="info" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}
      {domacinstva.length === 0 && <p className="text-muted">Još nema domaćinstava.</p>}

      {domacinstva.map((d) => (
        <div key={d.id} className="bg-white rounded p-3 mb-3 border">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h5 className="mb-0">{d.name}</h5>
              <small className="text-muted">Vlasnik: {d.owner?.name} ({d.owner?.email})</small>
            </div>
            <Dugme size="sm" variant="outline-danger" onClick={() => obrisi(d)}>Obriši domaćinstvo</Dugme>
          </div>

          <Table size="sm" className="align-middle mb-2">
            <tbody>
              {d.members.filter((u) => u.id !== d.owner_id).length === 0 && (
                <tr><td className="text-muted">Domaćinstvo još nema članova.</td></tr>
              )}
              {d.members.filter((u) => u.id !== d.owner_id).map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td className="text-end">
                    <Dugme size="sm" variant="outline-secondary" onClick={() => ukloniClana(d, u)}>Ukloni</Dugme>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>

          <div className="d-flex gap-2 flex-wrap">
            <Form.Select style={{ maxWidth: 320 }} aria-label="Korisnik za dodavanje"
              value={izabrani[d.id] ?? ''} onChange={(e) => setIzabrani({ ...izabrani, [d.id]: e.target.value })}>
              <option value="">Izaberite korisnika</option>
              {opcijeKorisnika.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Form.Select>
            <Dugme size="sm" disabled={!izabrani[d.id]} onClick={() => dodajClana(d)}>Dodaj člana</Dugme>
          </div>
        </div>
      ))}

      <ModalProzor
        show={prikaziFormu}
        onHide={() => setPrikaziFormu(false)}
        naslov="Novo domaćinstvo"
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setPrikaziFormu(false)}>Odustani</Dugme>
          <Dugme onClick={napravi}>Sačuvaj</Dugme>
        </>}
      >
        <PoljeZaUnos label="Naziv" name="name" value={forma.name}
          onChange={(e) => setForma({ ...forma, name: e.target.value })} error={greske.name} />
        <PoljeZaUnos label="Vlasnik" name="owner_id" value={forma.owner_id} opcije={opcijeKorisnika}
          onChange={(e) => setForma({ ...forma, owner_id: e.target.value })} error={greske.owner_id} />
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
        <Tab eventKey="domacinstva" title="Domaćinstva"><Domacinstva /></Tab>
        <Tab eventKey="izazovi" title="Izazovi"><AdminIzazovi /></Tab>
        <Tab eventKey="statistika" title="Statistika" mountOnEnter><AdminStatistika /></Tab>
      </Tabs>
    </>
  );
}
