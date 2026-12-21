import { useEffect, useState } from 'react';
import { Table, Form, Alert, Badge } from 'react-bootstrap';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { greskeSaServera } from '../utils/format';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import ModalProzor from '../components/ModalProzor';

export default function Kategorije() {
  const { user } = useAuth();
  const [kategorije, setKategorije] = useState([]);
  const [osvezi, setOsvezi] = useState(0);
  const [poruka, setPoruka] = useState(null);

  const [prikaziFormu, setPrikaziFormu] = useState(false);
  const [izmena, setIzmena] = useState(null);
  const [forma, setForma] = useState({ name: '', type: 'expense', color: '#0d6efd', shared: false });
  const [greske, setGreske] = useState({});
  const [cuva, setCuva] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => setKategorije(res.data.data));
  }, [osvezi]);

  const otvoriNovu = () => {
    setIzmena(null);
    setForma({ name: '', type: 'expense', color: '#0d6efd', shared: false });
    setGreske({});
    setPrikaziFormu(true);
  };

  const otvoriIzmenu = (k) => {
    setIzmena(k);
    setForma({ name: k.name, type: k.type, color: k.color, shared: !!k.household_id });
    setGreske({});
    setPrikaziFormu(true);
  };

  const sacuvaj = async () => {
    if (!forma.name.trim()) {
      setGreske({ name: 'Unesite naziv.' });
      return;
    }
    setCuva(true);
    try {
      if (izmena) {
        await api.put(`/categories/${izmena.id}`, { name: forma.name, color: forma.color });
      } else {
        await api.post('/categories', forma);
      }
      setPrikaziFormu(false);
      setOsvezi(osvezi + 1);
    } catch (error) {
      const g = greskeSaServera(error);
      if (Object.keys(g).length === 0) g.name = error.response?.data?.message;
      setGreske(g);
    } finally {
      setCuva(false);
    }
  };

  const promeniAktivnost = async (k) => {
    await api.put(`/categories/${k.id}`, { is_active: !k.is_active });
    setOsvezi(osvezi + 1);
  };

  const obrisi = async (k) => {
    try {
      await api.delete(`/categories/${k.id}`);
      setPoruka({ tip: 'success', tekst: 'Kategorija je obrisana.' });
      setOsvezi(osvezi + 1);
    } catch (error) {
      setPoruka({ tip: 'danger', tekst: error.response?.data?.message });
    }
  };

  // Da li je korisnik vlasnik domacinstva (samo on pravi zajednicke kategorije)
  const vlasnikDomacinstva = user.role.name === 'USER' && !!user.household_id;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Kategorije</h2>
        <Dugme onClick={otvoriNovu}>Nova kategorija</Dugme>
      </div>

      {poruka && <Alert variant={poruka.tip} dismissible onClose={() => setPoruka(null)}>{poruka.tekst}</Alert>}

      <div className="table-responsive">
        <Table className="bg-white align-middle">
          <thead>
            <tr><th>Naziv</th><th>Tip</th><th>Vrsta</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {kategorije.map((k) => {
              const moja = k.user_id === user.id;
              return (
                <tr key={k.id}>
                  <td><span className="tacka" style={{ background: k.color }}></span>{k.name}</td>
                  <td>{k.type === 'income' ? 'Prihod' : 'Rashod'}</td>
                  <td>
                    {!k.user_id && <Badge bg="light" text="dark">sistemska</Badge>}
                    {moja && !k.household_id && <Badge bg="primary">moja</Badge>}
                    {k.household_id && <Badge bg="secondary">zajednička</Badge>}
                  </td>
                  <td>{k.is_active ? 'Aktivna' : <span className="text-muted">Isključena</span>}</td>
                  <td className="text-end text-nowrap">
                    {moja && (
                      <>
                        <Dugme size="sm" variant="outline-secondary" className="me-1" onClick={() => otvoriIzmenu(k)}>Izmeni</Dugme>
                        <Dugme size="sm" variant="outline-secondary" className="me-1" onClick={() => promeniAktivnost(k)}>
                          {k.is_active ? 'Isključi' : 'Uključi'}
                        </Dugme>
                        <Dugme size="sm" variant="outline-danger" onClick={() => obrisi(k)}>Obriši</Dugme>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>

      <ModalProzor
        show={prikaziFormu}
        onHide={() => setPrikaziFormu(false)}
        naslov={izmena ? 'Izmena kategorije' : 'Nova kategorija'}
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setPrikaziFormu(false)}>Odustani</Dugme>
          <Dugme loading={cuva} onClick={sacuvaj}>Sačuvaj</Dugme>
        </>}
      >
        <PoljeZaUnos label="Naziv" name="name" value={forma.name} maxLength={60}
          onChange={(e) => setForma({ ...forma, name: e.target.value })} error={greske.name} />
        {!izmena && (
          <PoljeZaUnos label="Tip" name="type" value={forma.type}
            opcije={[{ value: 'expense', label: 'Rashod' }, { value: 'income', label: 'Prihod' }]}
            onChange={(e) => setForma({ ...forma, type: e.target.value })} error={greske.type} />
        )}
        <PoljeZaUnos label="Boja" name="color" type="color" value={forma.color}
          onChange={(e) => setForma({ ...forma, color: e.target.value })} error={greske.color} />
        {!izmena && vlasnikDomacinstva && (
          <Form.Check type="checkbox" id="shared" label="Zajednička kategorija domaćinstva"
            checked={forma.shared} onChange={(e) => setForma({ ...forma, shared: e.target.checked })} />
        )}
      </ModalProzor>
    </>
  );
}
