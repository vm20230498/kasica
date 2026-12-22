import { useEffect, useState } from 'react';
import { Row, Col, ProgressBar, Alert } from 'react-bootstrap';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatIznos, tekuciMesec, greskeSaServera, valuta } from '../utils/format';
import Kartica from '../components/Kartica';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import ModalProzor from '../components/ModalProzor';
import IzborMeseca from '../components/IzborMeseca';

// Boja trake: zelena do 75%, zuta od 75% do 100%, crvena preko limita
function bojaTrake(procenat) {
  if (procenat >= 100) return 'danger';
  if (procenat >= 75) return 'warning';
  return 'success';
}

export default function Budzeti() {
  const { user } = useAuth();

  const [mesec, setMesec] = useState(tekuciMesec());
  const [budzeti, setBudzeti] = useState([]);
  const [kategorije, setKategorije] = useState([]);
  const [osvezi, setOsvezi] = useState(0);

  const [prikaziFormu, setPrikaziFormu] = useState(false);
  const [izmena, setIzmena] = useState(null);
  const [forma, setForma] = useState({ category_id: '', limit_amount: '' });
  const [greske, setGreske] = useState({});
  const [cuva, setCuva] = useState(false);
  const [zaBrisanje, setZaBrisanje] = useState(null);
  const [poruka, setPoruka] = useState('');

  useEffect(() => {
    api.get('/budgets', { params: { month: mesec } }).then((res) => setBudzeti(res.data.data));
  }, [mesec, osvezi]);

  useEffect(() => {
    api.get('/categories').then((res) => setKategorije(res.data.data));
  }, []);

  const otvoriNovi = () => {
    setIzmena(null);
    setForma({ category_id: '', limit_amount: '' });
    setGreske({});
    setPrikaziFormu(true);
  };

  const otvoriIzmenu = (b) => {
    setIzmena(b);
    setForma({ category_id: b.category_id, limit_amount: b.limit_amount });
    setGreske({});
    setPrikaziFormu(true);
  };

  const sacuvaj = async () => {
    const g = {};
    if (!forma.category_id) g.category_id = 'Izaberite kategoriju.';
    if (!(Number(forma.limit_amount) > 0)) g.limit_amount = 'Limit mora biti veći od nule.';
    setGreske(g);
    if (Object.keys(g).length) return;

    setCuva(true);
    try {
      if (izmena) {
        await api.put(`/budgets/${izmena.id}`, { limit_amount: forma.limit_amount });
      } else {
        await api.post('/budgets', { ...forma, month: mesec });
      }
      setPrikaziFormu(false);
      setOsvezi(osvezi + 1);
    } catch (error) {
      setGreske(greskeSaServera(error));
    } finally {
      setCuva(false);
    }
  };

  const obrisi = async () => {
    await api.delete(`/budgets/${zaBrisanje.id}`);
    setZaBrisanje(null);
    setOsvezi(osvezi + 1);
  };

  // Prenosi sve moje budzete iz proslog meseca u izabrani mesec
  const prenesi = async () => {
    const res = await api.post('/budgets/copy-previous', { month: mesec });
    setPoruka(res.data.message);
    setOsvezi(osvezi + 1);
  };

  // Budzet moze da se napravi samo za aktivnu kategoriju rashoda
  const opcije = kategorije
    // Budzet za zajednicku kategoriju postavlja samo vlasnik domacinstva
    .filter((k) => k.type === 'expense' && k.is_active && (!k.household_id || k.user_id === user.id))
    // Nudimo samo kategorije koje u ovom mesecu jos nemaju moj budzet
    .filter((k) => !budzeti.some((b) => b.category_id === k.id && b.user_id === user.id))
    .map((k) => ({ value: k.id, label: k.name }));

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h2 className="mb-0">Budžeti</h2>
        <div className="d-flex gap-2">
          <IzborMeseca value={mesec} onChange={setMesec} />
          <Dugme variant="outline-primary" onClick={prenesi}>Prenesi iz prošlog meseca</Dugme>
          <Dugme onClick={otvoriNovi}>Novi budžet</Dugme>
        </div>
      </div>

      {poruka && <Alert variant="success" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}

      {user.role.name === 'MEMBER' && (
        <Alert variant="info">Pored svojih, ovde vidite i budžete zajedničkih kategorija vašeg domaćinstva. Njih menja vlasnik domaćinstva.</Alert>
      )}

      {budzeti.length === 0 && <p className="text-muted">Za ovaj mesec nema budžeta.</p>}

      <Row className="g-3">
        {budzeti.map((b) => {
          const procenat = Math.round((b.spent / b.limit_amount) * 100);
          return (
            <Col md={6} lg={4} key={b.id}>
              <Kartica naslov={b.category.name}>
                <p className="mb-2">Potrošeno {formatIznos(b.spent)} od {formatIznos(b.limit_amount)}</p>
                <ProgressBar now={Math.min(procenat, 100)} variant={bojaTrake(procenat)} label={`${procenat}%`} />
                {procenat >= 100
                  ? <p className="text-danger small mt-2 mb-0">Limit je prekoračen.</p>
                  : <p className="text-muted small mt-2 mb-0">Preostalo: {formatIznos(b.limit_amount - b.spent)}</p>}
                {b.user_id === user.id && (
                  <div className="mt-3 d-flex gap-2">
                    <Dugme size="sm" variant="outline-secondary" onClick={() => otvoriIzmenu(b)}>Izmeni limit</Dugme>
                    <Dugme size="sm" variant="outline-danger" onClick={() => setZaBrisanje(b)}>Obriši</Dugme>
                  </div>
                )}
              </Kartica>
            </Col>
          );
        })}
      </Row>

      <ModalProzor
        show={prikaziFormu}
        onHide={() => setPrikaziFormu(false)}
        naslov={izmena ? `Izmena budžeta: ${izmena.category.name}` : `Novi budžet za ${mesec}`}
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setPrikaziFormu(false)}>Odustani</Dugme>
          <Dugme loading={cuva} onClick={sacuvaj}>Sačuvaj</Dugme>
        </>}
      >
        {!izmena && opcije.length === 0 && (
          <Alert variant="info" className="mb-3">Sve kategorije već imaju budžet u ovom mesecu. Možete izmeniti limit postojećeg budžeta.</Alert>
        )}
        {!izmena && (
          <PoljeZaUnos label="Kategorija rashoda" name="category_id" value={forma.category_id} opcije={opcije}
            onChange={(e) => setForma({ ...forma, category_id: e.target.value })} error={greske.category_id} />
        )}
        <PoljeZaUnos label={`Mesečni limit (${valuta()})`} name="limit_amount" type="number" min="0" value={forma.limit_amount}
          onChange={(e) => setForma({ ...forma, limit_amount: e.target.value })} error={greske.limit_amount} />
      </ModalProzor>

      <ModalProzor
        show={!!zaBrisanje}
        onHide={() => setZaBrisanje(null)}
        naslov="Brisanje budžeta"
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setZaBrisanje(null)}>Odustani</Dugme>
          <Dugme variant="danger" onClick={obrisi}>Obriši</Dugme>
        </>}
      >
        {zaBrisanje && <p className="mb-0">Obrisati budžet za kategoriju „{zaBrisanje.category.name}”?</p>}
      </ModalProzor>
    </>
  );
}