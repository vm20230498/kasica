// Nazivi koji se prikazuju korisniku za vrednosti koje stizu sa servera

export const usloviIzazova = {
  category_limit: 'Potrošnja u kategoriji ispod iznosa',
  entry_days: 'Broj dana sa unosom',
  saving_amount: 'Ušteda (prihodi minus rashodi)',
};

export const statusiIzazova = {
  draft: { tekst: 'Nacrt', boja: 'secondary' },
  published: { tekst: 'Objavljen', boja: 'primary' },
  finished: { tekst: 'Završen', boja: 'dark' },
  cancelled: { tekst: 'Otkazan', boja: 'danger' },
};

export const statusiPrijave = {
  joined: { tekst: 'Prijavljen', boja: 'info' },
  succeeded: { tekst: 'Uspešno', boja: 'success' },
  failed: { tekst: 'Neuspešno', boja: 'danger' },
};

export const tipoviPravila = {
  budget_threshold: { tekst: 'Prag budžeta', jedinica: '%', opis: 'Javi kad potrošim ovoliko procenata budžeta' },
  large_expense: { tekst: 'Veliki rashod', jedinica: 'iznos', opis: 'Javi kad unesem rashod veći od ovog iznosa' },
  inactivity: { tekst: 'Neaktivnost', jedinica: 'dana', opis: 'Javi ako ovoliko dana ne unesem ništa' },
};
