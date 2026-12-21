import { useEffect, useState } from 'react';
import { Tabs, Tab, ListGroup, Table, Form, Alert } from 'react-bootstrap';
import api from '../api/axios';
import { formatDatum, formatIznos, greskeSaServera, valuta } from '../utils/format';
import { tipoviPravila } from '../utils/izazovi';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import ModalProzor from '../components/ModalProzor';

// Javljamo navigaciji da ponovo prebroji neprocitane notifikacije
const javiNavigaciji = () => window.dispatchEvent(new Event('notifikacije'));

function Notifikacije() {
  const [lista, setLista] = useState([]);
  const [neprocitane, setNeprocitane] = useState(0);
  const [osvezi, setOsvezi] = useState(0);

  useEffect(() => {
    api.get('/notifications').then((res) => {
      setLista(res.data.data);
      setNeprocitane(res.data.unread);
    });
  }, [osvezi]);

  const procitaj = async (n) => {
    await api.patch(`/notifications/${n.id}/read`);
    setOsvezi(osvezi + 1);
    javiNavigaciji();
  };

  const procitajSve = async () => {
    await api.patch('/notifications/read-all');
    setOsvezi(osvezi + 1);
    javiNavigaciji();
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span>Nepročitanih: <strong>{neprocitane}</strong></span>
        <Dugme size="sm" variant="outline-primary" disabled={neprocitane === 0} onClick={procitajSve}>
          Označi sve kao pročitano
        </Dugme>
      </div>
      {lista.length === 0 && <p className="text-muted">Nemate notifikacija.</p>}
      <ListGroup>
        {lista.map((n) => (
          <ListGroup.Item key={n.id} className="d-flex justify-content-between align-items-center gap-2">
            <div className={n.read_at ? 'text-muted' : 'fw-semibold'}>
              {n.message}
              <div className="small text-muted fw-normal">{formatDatum(n.created_at)}</div>
            </div>
            {!n.read_at && (
              <Dugme size="sm" variant="outline-secondary" onClick={() => procitaj(n)}>Pročitano</Dugme>
            )}
          </ListGroup.Item>
        ))}
      </ListGroup>
    </>
  );
}

function Pravila() {
  const [pravila, setPravila] = useState([]);
  const [osvezi, setOsvezi] = useState(0);
  const [prikaziFormu, setPrikaziFormu] = useState(false);
  const [izmena, setIzmena] = useState(null);
  const [forma, setForma] = useState({ type: '', value: '' });
  const [greske, setGreske] = useState({});
  const [poruka, setPoruka] = useState('');

  useEffect(() => {
    api.get('/notification-rules').then((res) => setPravila(res.data.data));
  }, [osvezi]);

  const otvoriNovo = () => {
    setIzmena(null);
    setForma({ type: '', value: '' });
    setGreske({});
    setPrikaziFormu(true);
  };

  // Kod izmene se menja samo vrednost, tip ostaje isti
  const otvoriIzmenu = (p) => {
    setIzmena(p);
    setForma({ type: p.type, value: Number(p.value) });
    setGreske({});
    setPrikaziFormu(true);
  };

  const sacuvaj = async () => {
    const g = {};
    if (!forma.type) g.type = 'Izaberite tip pravila.';
    if (!(Number(forma.value) > 0)) g.value = 'Vrednost mora biti veća od nule.';
    setGreske(g);
    if (Object.keys(g).length) return;
    try {
      if (izmena) {
        await api.patch(`/notification-rules/${izmena.id}`, { value: forma.value });
      } else {
        await api.post('/notification-rules', forma);
      }
      setPrikaziFormu(false);
      setPoruka('Pravilo je sačuvano.');
      setOsvezi(osvezi + 1);
    } catch (error) {
      setGreske(greskeSaServera(error));
    }
  };

  const ukljuci = async (p) => {
    await api.patch(`/notification-rules/${p.id}`, { is_active: !p.is_active });
    setOsvezi(osvezi + 1);
  };

  const obrisi = async (p) => {
    await api.delete(`/notification-rules/${p.id}`);
    setOsvezi(osvezi + 1);
  };

  const izabraniTip = tipoviPravila[forma.type];

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted">Sami birate kada želite da vas aplikacija upozori.</span>
        <Dugme onClick={otvoriNovo}>Novo pravilo</Dugme>
      </div>
      {poruka && <Alert variant="success" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}

      <div className="table-responsive">
        <Table className="bg-white align-middle">
          <thead>
            <tr><th>Tip</th><th>Vrednost</th><th>Uključeno</th><th></th></tr>
          </thead>
          <tbody>
            {pravila.length === 0 && (
              <tr><td colSpan="4" className="text-muted text-center">Nemate pravila.</td></tr>
            )}
            {pravila.map((p) => (
              <tr key={p.id}>
                <td>{tipoviPravila[p.type].tekst}</td>
                <td>{p.type === 'large_expense' ? formatIznos(p.value) : `${Number(p.value)} ${tipoviPravila[p.type].jedinica}`}</td>
                <td>
                  <Form.Check type="switch" id={`pravilo-${p.id}`} checked={!!p.is_active} onChange={() => ukljuci(p)} />
                </td>
                <td className="text-end">
                  <Dugme size="sm" variant="outline-secondary" className="me-1" onClick={() => otvoriIzmenu(p)}>Izmeni</Dugme>
                  <Dugme size="sm" variant="outline-danger" onClick={() => obrisi(p)}>Obriši</Dugme>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      <ModalProzor
        show={prikaziFormu}
        onHide={() => setPrikaziFormu(false)}
        naslov={izmena ? 'Izmena pravila' : 'Novo pravilo obaveštenja'}
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setPrikaziFormu(false)}>Odustani</Dugme>
          <Dugme onClick={sacuvaj}>Sačuvaj</Dugme>
        </>}
      >
        <PoljeZaUnos label="Tip pravila" name="type" value={forma.type} disabled={!!izmena}
          opcije={Object.keys(tipoviPravila).map((k) => ({ value: k, label: tipoviPravila[k].tekst }))}
          onChange={(e) => setForma({ ...forma, type: e.target.value })} error={greske.type} />
        {izabraniTip && <p className="small text-muted">{izabraniTip.opis}.</p>}
        <PoljeZaUnos label={`Vrednost${izabraniTip ? ` (${forma.type === 'large_expense' ? valuta() : izabraniTip.jedinica})` : ''}`} name="value" type="number" min="1"
          value={forma.value} onChange={(e) => setForma({ ...forma, value: e.target.value })} error={greske.value} />
      </ModalProzor>
    </>
  );
}

export default function Obavestenja() {
  return (
    <>
      <h2 className="mb-3">Obaveštenja</h2>
      <Tabs defaultActiveKey="notifikacije" className="mb-3">
        <Tab eventKey="notifikacije" title="Notifikacije"><Notifikacije /></Tab>
        <Tab eventKey="pravila" title="Moja pravila"><Pravila /></Tab>
      </Tabs>
    </>
  );
}
