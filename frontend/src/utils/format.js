// Valuta koju je korisnik izabrao na profilu (RSD ili EUR)
export function valuta() {
  return JSON.parse(localStorage.getItem('user'))?.currency || 'RSD';
}

// Iznos u obliku "12.500,00 RSD"
export function formatIznos(iznos) {
  return new Intl.NumberFormat('sr-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .format(Number(iznos) || 0) + ' ' + valuta();
}

// Datum "2026-12-05" u obliku "05.12.2026."
export function formatDatum(datum) {
  if (!datum) return '';
  const [g, m, d] = datum.slice(0, 10).split('-');
  return `${d}.${m}.${g}.`;
}

// Tekuci mesec u obliku "2026-12"
export function tekuciMesec() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Danasnji datum u obliku "2026-12-17"
export function danas() {
  const d = new Date();
  return `${tekuciMesec()}-${String(d.getDate()).padStart(2, '0')}`;
}

// Greske validacije sa servera: { amount: ['...'] } -> { amount: '...' }
export function greskeSaServera(error) {
  const errors = error.response?.data?.errors || {};
  const rezultat = {};
  Object.keys(errors).forEach((k) => { rezultat[k] = errors[k][0]; });
  return rezultat;
}
