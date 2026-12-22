import { useEffect, useState } from 'react';
import { Table, Form, Alert, Badge } from 'react-bootstrap';
import api from '../api/axios';
import { formatIznos, formatDatum, tekuciMesec, danas, greskeSaServera, valuta } from '../utils/format';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import ModalProzor from '../components/ModalProzor';
import IzborMeseca from '../components/IzborMeseca';

const praznaForma = { category_id: '', amount: '', date: danas(), note: '' };

export default function Transakcije() {
  const [transakcije, setTransakcije] = useState([]);
  const [kategorije, setKategorije] = useState([]);
  const [mesec, setMesec] = useState(tekuciMesec());
  const [tip, setTip] = useState('');
  const [kategorija, setKategorija] = useState('');
  const [strana, setStrana] = useState(1);
  const [poslednjaStrana, setPoslednjaStrana] = useState(1);
  const [osvezi, setOsvezi] = useState(0);

  // Modal za unos i izmenu
  const [prikaziFormu, setPrikaziFormu] = useState(false);
  const [izmenaId, setIzmenaId] = useState(null);
  const [forma, setForma] = useState(praznaForma);
  const [greske, setGreske] = useState({});
  const [cuva, setCuva] = useState(false);

  // Modal za potvrdu brisanja
  const [zaBrisanje, setZaBrisanje] = useState(null);
  const [poruka, setPoruka] = useState('');

  // Kategorije ucitavamo jednom, kad se stranica otvori
  useEffect(() => {
    api.get('/categories').then((res) => setKategorije(res.data.data));
  }, []);

  // Lista se ponovo ucitava kad se promeni filter, strana ili posle izmene
  useEffect(() => {
    const params = { month: mesec, type: tip || undefined, category_id: kategorija || undefined, page: strana };
    api.get('/transactions', { params }).then((res) => {
      setTransakcije(res.data.data);
      setPoslednjaStrana(res.data.last_page);
    });
  }, [mesec, tip, kategorija, strana, osvezi]);

  // Kad se promeni filter vracamo se na prvu stranu
  const promeniFilter = (postavi) => (vrednost) => { postavi(vrednost); setStrana(1); };

  const otvoriNovi = () => {
    setIzmenaId(null);
    setForma(praznaForma);
    setGreske({});
    setPrikaziFormu(true);
  };

  const otvoriIzmenu = (t) => {
    setIzmenaId(t.id);
    setForma({ category_id: t.category_id, amount: t.amount, date: t.date, note: t.note || '' });
    setGreske({});
    setPrikaziFormu(true);
  };

  const proveri = () => {
    const g = {};
    if (!forma.category_id) g.category_id = 'Izaberite kategoriju.';
    if (!(Number(forma.amount) > 0)) g.amount = 'Iznos mora biti veći od nule.';
    if (!forma.date) g.date = 'Izaberite datum.';
    else if (forma.date > danas()) g.date = 'Datum ne sme biti u budućnosti.';
    setGreske(g);
    return Object.keys(g).length === 0;
  };

  const sacuvaj = async () => {
    if (!proveri()) return;
    setCuva(true);
    try {
      if (izmenaId) {
        await api.put(`/transactions/${izmenaId}`, forma);
        setPoruka('Transakcija je izmenjena.');
      } else {
        const res = await api.post('/transactions', forma);
        // Server vraca osvojene poene i nove notifikacije (npr. prekoracen budzet)
        let tekst = 'Transakcija je dodata.';
        if (res.data.points_earned > 0) tekst += ` Osvojili ste +${res.data.points_earned} poena.`;
        if (res.data.new_notifications > 0) tekst += ` Poslato obaveštenja: ${res.data.new_notifications}.`;
        setPoruka(tekst);
        window.dispatchEvent(new Event('notifikacije'));
      }
      setPrikaziFormu(false);
      setOsvezi(osvezi + 1);
    } catch (error) {
      const g = greskeSaServera(error);
      if (Object.keys(g).length === 0) g.category_id = error.response?.data?.message;
      setGreske(g);
    } finally {
      setCuva(false);
    }
  };

  const obrisi = async () => {
    await api.delete(`/transactions/${zaBrisanje.id}`);
    setZaBrisanje(null);
    setPoruka('Transakcija je obrisana.');
    setOsvezi(osvezi + 1);
  };

  const aktivneKategorije = kategorije.filter((k) => k.is_active);
  const opcijeKategorija = (lista) => lista.map((k) => ({
    value: k.id,
    label: `${k.name} (${k.type === 'income' ? 'prihod' : 'rashod'})`,
  }));

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Transakcije</h2>
        <Dugme onClick={otvoriNovi}>Novi unos</Dugme>
      </div>

      {poruka && <Alert variant="success" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}

      <div className="d-flex gap-2 mb-3 flex-wrap">
        <IzborMeseca value={mesec} onChange={promeniFilter(setMesec)} />
        <Form.Select value={tip} onChange={(e) => promeniFilter(setTip)(e.target.value)} style={{ maxWidth: 160 }} aria-label="Tip">
          <option value="">Svi tipovi</option>
          <option value="income">Prihodi</option>
          <option value="expense">Rashodi</option>
        </Form.Select>
        <Form.Select value={kategorija} onChange={(e) => promeniFilter(setKategorija)(e.target.value)} style={{ maxWidth: 220 }} aria-label="Kategorija">
          <option value="">Sve kategorije</option>
          {kategorije.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
        </Form.Select>
      </div>

      <div className="table-responsive">
        <Table hover className="bg-white align-middle">
          <thead>
            <tr><th>Datum</th><th>Kategorija</th><th>Napomena</th><th className="text-end">Iznos</th><th></th></tr>
          </thead>
          <tbody>
            {transakcije.length === 0 && (
              <tr><td colSpan="5" className="text-muted text-center">Nema transakcija za izabrane filtere.</td></tr>
            )}
            {transakcije.map((t) => (
              <tr key={t.id}>
                <td>{formatDatum(t.date)}</td>
                <td>
                  <span className="tacka" style={{ background: t.category.color }}></span>
                  {t.category.name}
                  {t.household_id && <Badge bg="secondary" className="ms-2">zajedničko</Badge>}
                </td>
                <td>{t.note}</td>
                <td className={`text-end text-nowrap ${t.type === 'income' ? 'text-success' : 'text-danger'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatIznos(t.amount)}
                </td>
                <td className="text-end text-nowrap">
                  <Dugme size="sm" variant="outline-secondary" className="me-1" onClick={() => otvoriIzmenu(t)}>Izmeni</Dugme>
                  <Dugme size="sm" variant="outline-danger" onClick={() => setZaBrisanje(t)}>Obriši</Dugme>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      {poslednjaStrana > 1 && (
        <div className="d-flex gap-2 align-items-center">
          <Dugme size="sm" variant="outline-primary" disabled={strana === 1} onClick={() => setStrana(strana - 1)}>Prethodna</Dugme>
          <span>Strana {strana} od {poslednjaStrana}</span>
          <Dugme size="sm" variant="outline-primary" disabled={strana === poslednjaStrana} onClick={() => setStrana(strana + 1)}>Sledeća</Dugme>
        </div>
      )}

      <ModalProzor
        show={prikaziFormu}
        onHide={() => setPrikaziFormu(false)}
        naslov={izmenaId ? 'Izmena transakcije' : 'Nova transakcija'}
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setPrikaziFormu(false)}>Odustani</Dugme>
          <Dugme loading={cuva} onClick={sacuvaj}>Sačuvaj</Dugme>
        </>}
      >
        <PoljeZaUnos label="Kategorija" name="category_id" value={forma.category_id}
          opcije={opcijeKategorija(aktivneKategorije)}
          onChange={(e) => setForma({ ...forma, category_id: e.target.value })} error={greske.category_id} />
        <PoljeZaUnos label={`Iznos (${valuta()})`} name="amount" type="number" min="0" step="0.01" value={forma.amount}
          onChange={(e) => setForma({ ...forma, amount: e.target.value })} error={greske.amount} />
        <PoljeZaUnos label="Datum" name="date" type="date" max={danas()} value={forma.date}
          onChange={(e) => setForma({ ...forma, date: e.target.value })} error={greske.date} />
        <PoljeZaUnos label="Napomena" name="note" value={forma.note} maxLength={255}
          onChange={(e) => setForma({ ...forma, note: e.target.value })} error={greske.note} />
      </ModalProzor>

      <ModalProzor
        show={!!zaBrisanje}
        onHide={() => setZaBrisanje(null)}
        naslov="Brisanje transakcije"
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setZaBrisanje(null)}>Odustani</Dugme>
          <Dugme variant="danger" onClick={obrisi}>Obriši</Dugme>
        </>}
      >
        {zaBrisanje && (
          <p className="mb-0">
            Da li sigurno želite da obrišete unos „{zaBrisanje.category.name}” od {formatIznos(zaBrisanje.amount)}?
          </p>
        )}
      </ModalProzor>
    </>
  );
}
