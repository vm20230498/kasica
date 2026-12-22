# Kasica

Veb aplikacija za vođenje ličnih finansija. Korisnik unosi prihode i rashode po kategorijama, postavlja mesečne budžete i na kontrolnoj tabli vidi zbir meseca i grafikon rashoda. Više korisnika može da deli troškove kroz domaćinstvo, a administrator upravlja nalozima i sistemskim kategorijama. Aplikacija šalje obaveštenja po pravilima koja korisnik sam postavi (prag budžeta, veliki rashod, neaktivnost) i nagrađuje redovno vođenje finansija poenima, nivoima, nizom dana i izazovima.

## Tehnologije

- **Backend:** Laravel 12 (PHP 8.2+), Laravel Sanctum za tokene, MySQL
- **Frontend:** React (Vite), React Router, React Bootstrap, Axios, Chart.js

## Pokretanje

Potrebno je da su instalirani PHP 8.2+, Composer, Node.js i MySQL (npr. preko XAMPP-a), i da postoji prazna baza `kasica`.

### Backend

```bash
cd backend
composer install
copy .env.example .env        # na Macu/Linuxu: cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

API radi na adresi http://127.0.0.1:8000/api.

### Frontend

U drugom terminalu:

```bash
cd frontend
npm install
npm run dev
```

Sajt se otvara na http://localhost:5173.

## Probni nalozi

Lozinka za sve naloge je `lozinka123`.

| E-mail | Uloga |
|---|---|
| admin@kasica.rs | Administrator |
| marko@kasica.rs | Korisnik (vlasnik domaćinstva) |
| ana@kasica.rs | Član domaćinstva |

## Uloge

- **Gost** na stranici za prijavu vidi aktivne izazove i može da se registruje.
- **Korisnik** vodi svoje prihode, rashode, kategorije i budžete i vidi kontrolnu tablu. Postavlja pravila obaveštenja, prijavljuje se na izazove, prati poene, nivo i niz dana i menja profil (ime, valuta, lozinka).
- **Član domaćinstva** vodi svoje finansije kao i korisnik, a pored toga unosi troškove u zajedničke kategorije domaćinstva i vidi njihove budžete. Zajedničke kategorije i budžete za njih pravi i menja samo vlasnik domaćinstva.
- **Administrator** pretražuje i blokira korisnike, upravlja sistemskim kategorijama i pravi domaćinstva: bira vlasnika i dodaje ili uklanja članove (najviše 5). Dodati korisnik dobija ulogu Član domaćinstva, a uklonjeni se vraća na ulogu Korisnik. Administrator pravi, objavljuje i otkazuje izazove i vidi zbirnu statistiku.

## API

Postman kolekcija sa svim rutama je u `backend/postman/kasica.postman_collection.json`. Posle zahteva „Prijava” token se sam upisuje u kolekciju.

| Metoda | Ruta | Ko sme |
|---|---|---|
| POST | /api/register, /api/login | gost |
| POST | /api/logout, GET /api/me | svi prijavljeni |
| GET, POST, PUT, DELETE | /api/transactions | korisnik, član |
| GET, POST, PUT, DELETE | /api/categories, /api/budgets | korisnik, član |
| GET | /api/dashboard | korisnik, član |
| GET, PATCH | /api/admin/users | administrator |
| GET, POST, PUT, DELETE | /api/admin/categories | administrator |
| GET, POST, DELETE | /api/admin/households, /api/admin/households/{id}/members | administrator |
| GET | /api/challenges/public | gost |
| PATCH | /api/me (profil i lozinka) | korisnik, član |
| POST | /api/budgets/copy-previous | korisnik, član |
| GET, POST, PATCH, DELETE | /api/notification-rules | korisnik, član |
| GET, PATCH | /api/notifications, /api/notifications/{id}/read, /api/notifications/read-all | korisnik, član |
| GET, POST | /api/challenges, /api/challenges/{id}/join | korisnik, član |
| GET | /api/progress, /api/household/leaderboard | korisnik, član |
| GET, POST, PUT, PATCH | /api/admin/challenges, /api/admin/challenges/{id}/publish, /api/admin/challenges/{id}/cancel | administrator |
| GET | /api/admin/stats | administrator |

## Poeni i nivoi

- Svaki unos transakcije donosi 2 poena (najviše 10 poena dnevno).
- Svakih 7 dana zaredom sa unosom donosi 15 bonus poena.
- Mesec u kome nijedan budžet nije prekoračen donosi 30 poena.
- Ispunjen izazov donosi poene koje je odredio administrator.
- Nivoi: Početnik (0), Štediša (100), Planer (300), Majstor budžeta (700).

## Automatske provere

Laravel raspoređivač (scheduler) svake noći zatvara izazove kojima je istekao rok i dodeljuje poene, šalje obaveštenja o neaktivnosti, a prvog u mesecu dodeljuje bonus za budžete. Lokalno se pokreće komandom:

```bash
php artisan schedule:work
```

Svaka provera može da se pokrene i ručno: `php artisan challenges:close`, `php artisan rules:inactivity`, `php artisan budgets:monthly-bonus`.
