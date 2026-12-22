import { useEffect, useState } from 'react';
import { Table, Badge, Alert } from 'react-bootstrap';
import api from '../api/axios';
import { formatDatum, danas, greskeSaServera } from '../utils/format';
import { usloviIzazova, statusiIzazova } from '../utils/izazovi';
import Dugme from '../components/Dugme';
import PoljeZaUnos from '../components/PoljeZaUnos';
import ModalProzor from '../components/ModalProzor';

const praznaForma = {
  title: '', description: '', condition_type: '', category_id: '',
  target_value: '', starts_at: '', ends_at: '', reward_points: 50,
};

// Administrator pravi izazove: prvo kao nacrt, pa ih objavljuje ili otkazuje
export default function AdminIzazovi() {
  const [izazovi, setIzazovi] = useState([]);
  const [kategorije, setKategorije] = useState([]);
  const [osvezi, setOsvezi] = useState(0);
  const [prikaziFormu, setPrikaziFormu] = useState(false);
  const [izmenaId, setIzmenaId] = useState(null);
  const [forma, setForma] = useState(praznaForma);
  const [greske, setGreske] = useState({});
  const [zaOtkazivanje, setZaOtkazivanje] = useState(null);
  const [poruka, setPoruka] = useState('');

  useEffect(() => {
    api.get('/admin/challenges').then((res) => setIzazovi(res.data.data));
  }, [osvezi]);

  useEffect(() => {
    api.get('/admin/categories').then((res) => setKategorije(res.data.data));
  }, []);

  const otvoriNovi = () => {
    setIzmenaId(null);
    setForma(praznaForma);
    setGreske({});
    setPrikaziFormu(true);
  };

  const otvoriIzmenu = (iz) => {
    setIzmenaId(iz.id);
    setForma({
      title: iz.title, description: iz.description, condition_type: iz.condition_type,
      category_id: iz.category_id || '', target_value: Number(iz.target_value),
      starts_at: iz.starts_at, ends_at: iz.ends_at, reward_points: iz.reward_points,
    });
    setGreske({});
    setPrikaziFormu(true);
  };

  const proveri = () => {
    const g = {};
    if (!forma.title.trim()) g.title = 'Unesite naziv.';
    if (!forma.description.trim()) g.description = 'Unesite opis.';
    if (!forma.condition_type) g.condition_type = 'Izaberite vrstu izazova.';
    if (forma.condition_type === 'category_limit' && !forma.category_id) g.category_id = 'Izaberite kategoriju.';
    if (!(Number(forma.target_value) > 0)) g.target_value = 'Cilj mora biti veći od nule.';
    if (!forma.starts_at || forma.starts_at <= danas()) g.starts_at = 'Izazov mora da počne posle današnjeg dana.';
    if (!forma.ends_at || forma.ends_at <= forma.starts_at) g.ends_at = 'Kraj mora biti posle početka.';
    const poeni = Number(forma.reward_points);
    if (!(poeni >= 10 && poeni <= 500)) g.reward_points = 'Nagrada je od 10 do 500 poena.';
    setGreske(g);
    return Object.keys(g).length === 0;
  };

  const sacuvaj = async () => {
    if (!proveri()) return;
    const telo = { ...forma, category_id: forma.condition_type === 'category_limit' ? forma.category_id : null };
    try {
      if (izmenaId) {
        await api.put(`/admin/challenges/${izmenaId}`, telo);
        setPoruka('Izazov je izmenjen.');
      } else {
        await api.post('/admin/challenges', telo);
        setPoruka('Izazov je sačuvan kao nacrt.');
      }
      setPrikaziFormu(false);
      setOsvezi(osvezi + 1);
    } catch (error) {
      const g = greskeSaServera(error);
      if (Object.keys(g).length === 0) g.title = error.response?.data?.message;
      setGreske(g);
    }
  };

  const objavi = async (iz) => {
    await api.patch(`/admin/challenges/${iz.id}/publish`);
    setPoruka(`Izazov „${iz.title}” je objavljen.`);
    setOsvezi(osvezi + 1);
  };

  const otkazi = async () => {
    await api.patch(`/admin/challenges/${zaOtkazivanje.id}/cancel`);
    setPoruka(`Izazov „${zaOtkazivanje.title}” je otkazan.`);
    setZaOtkazivanje(null);
    setOsvezi(osvezi + 1);
  };

  const postavi = (polje) => (e) => setForma({ ...forma, [polje]: e.target.value });
  const opcijeKategorija = kategorije
    .filter((k) => k.type === 'expense' && k.is_active)
    .map((k) => ({ value: k.id, label: k.name }));
  const jedinicaCilja = forma.condition_type === 'entry_days' ? 'broj dana' : 'iznos';

  return (
    <>
      <div className="d-flex justify-content-end mb-3">
        <Dugme onClick={otvoriNovi}>Novi izazov</Dugme>
      </div>
      {poruka && <Alert variant="success" dismissible onClose={() => setPoruka('')}>{poruka}</Alert>}

      <div className="table-responsive">
        <Table className="bg-white align-middle">
          <thead>
            <tr><th>Naziv</th><th>Vrsta</th><th>Traje</th><th>Nagrada</th><th>Prijavljenih</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {izazovi.length === 0 && (
              <tr><td colSpan="7" className="text-muted text-center">Nema izazova.</td></tr>
            )}
            {izazovi.map((iz) => {
              const nijePoceo = iz.starts_at > danas();
              return (
                <tr key={iz.id}>
                  <td>{iz.title}</td>
                  <td className="small">{usloviIzazova[iz.condition_type]}{iz.category && ` (${iz.category.name})`}</td>
                  <td className="text-nowrap">{formatDatum(iz.starts_at)} – {formatDatum(iz.ends_at)}</td>
                  <td>{iz.reward_points}</td>
                  <td>{iz.participations_count}</td>
                  <td><Badge bg={statusiIzazova[iz.status].boja}>{statusiIzazova[iz.status].tekst}</Badge></td>
                  <td className="text-end text-nowrap">
                    {['draft', 'published'].includes(iz.status) && nijePoceo && (
                      <Dugme size="sm" variant="outline-secondary" className="me-1" onClick={() => otvoriIzmenu(iz)}>Izmeni</Dugme>
                    )}
                    {iz.status === 'draft' && (
                      <Dugme size="sm" variant="outline-success" className="me-1" onClick={() => objavi(iz)}>Objavi</Dugme>
                    )}
                    {['draft', 'published'].includes(iz.status) && (
                      <Dugme size="sm" variant="outline-danger" onClick={() => setZaOtkazivanje(iz)}>Otkaži</Dugme>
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
        naslov={izmenaId ? 'Izmena izazova' : 'Novi izazov'}
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setPrikaziFormu(false)}>Odustani</Dugme>
          <Dugme onClick={sacuvaj}>Sačuvaj</Dugme>
        </>}
      >
        <PoljeZaUnos label="Naziv" name="title" value={forma.title} maxLength={100}
          onChange={postavi('title')} error={greske.title} />
        <PoljeZaUnos label="Opis" name="description" as="textarea" rows={2} value={forma.description}
          onChange={postavi('description')} error={greske.description} />
        <PoljeZaUnos label="Vrsta izazova" name="condition_type" value={forma.condition_type}
          opcije={Object.keys(usloviIzazova).map((k) => ({ value: k, label: usloviIzazova[k] }))}
          onChange={postavi('condition_type')} error={greske.condition_type} />
        {forma.condition_type === 'category_limit' && (
          <PoljeZaUnos label="Kategorija" name="category_id" value={forma.category_id} opcije={opcijeKategorija}
            onChange={postavi('category_id')} error={greske.category_id} />
        )}
        <PoljeZaUnos label={`Cilj (${jedinicaCilja})`} name="target_value" type="number" min="1" value={forma.target_value}
          onChange={postavi('target_value')} error={greske.target_value} />
        <div className="d-flex gap-2">
          <div className="flex-fill">
            <PoljeZaUnos label="Početak" name="starts_at" type="date" value={forma.starts_at}
              onChange={postavi('starts_at')} error={greske.starts_at} />
          </div>
          <div className="flex-fill">
            <PoljeZaUnos label="Kraj" name="ends_at" type="date" value={forma.ends_at}
              onChange={postavi('ends_at')} error={greske.ends_at} />
          </div>
        </div>
        <PoljeZaUnos label="Nagrada (poena)" name="reward_points" type="number" min="10" max="500" value={forma.reward_points}
          onChange={postavi('reward_points')} error={greske.reward_points} />
      </ModalProzor>

      <ModalProzor
        show={!!zaOtkazivanje}
        onHide={() => setZaOtkazivanje(null)}
        naslov="Otkazivanje izazova"
        dugmad={<>
          <Dugme variant="secondary" onClick={() => setZaOtkazivanje(null)}>Odustani</Dugme>
          <Dugme variant="danger" onClick={otkazi}>Otkaži izazov</Dugme>
        </>}
      >
        {zaOtkazivanje && (
          <p className="mb-0">
            Da li sigurno želite da otkažete izazov „{zaOtkazivanje.title}”? Prijavljeni korisnici ({zaOtkazivanje.participations_count}) dobiće obaveštenje.
          </p>
        )}
      </ModalProzor>
    </>
  );
}
