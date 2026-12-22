import { useEffect, useState } from 'react';
import { Navbar, Nav, Container, Badge } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth, pocetnaZaUlogu } from '../context/AuthContext';
import api from '../api/axios';
import Dugme from './Dugme';

// Linkovi koji su isti za korisnika i clana domacinstva
const linkoviKorisnika = [
  { to: '/', tekst: 'Kontrolna tabla' },
  { to: '/transakcije', tekst: 'Transakcije' },
  { to: '/budzeti', tekst: 'Budžeti' },
  { to: '/kategorije', tekst: 'Kategorije' },
    { to: '/izazovi', tekst: 'Izazovi' },
    { to: '/napredak', tekst: 'Napredak' },
];

// Linkovi koje vidi svaka uloga
const linkovi = {
  USER: linkoviKorisnika,
  MEMBER: linkoviKorisnika,
  ADMIN: [{ to: '/admin', tekst: 'Administracija' }],
};

export default function Navigacija() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [neprocitane, setNeprocitane] = useState(0);
  const obicanKorisnik = user && user.role.name !== 'ADMIN';

  // Broj neprocitanih notifikacija: ucitava se na pocetku, svaki minut
  // i kad neka stranica javi da se nesto promenilo (dogadjaj "notifikacije")
  useEffect(() => {
    if (!obicanKorisnik) return;
    const ucitaj = () => api.get('/notifications').then((res) => setNeprocitane(res.data.unread)).catch(() => {});
    ucitaj();
    const tajmer = setInterval(ucitaj, 60000);
    window.addEventListener('notifikacije', ucitaj);
    return () => { clearInterval(tajmer); window.removeEventListener('notifikacije', ucitaj); };
  }, [obicanKorisnik]);

  const odjava = async () => {
    await logout();
    navigate('/prijava');
  };

  return (
    <Navbar bg="dark" data-bs-theme="dark" expand="md" className="mb-2">
      <Container>
        <Navbar.Brand as={Link} to={pocetnaZaUlogu(user)} className="fw-bold">Kasica</Navbar.Brand>
        <Navbar.Toggle aria-controls="glavni-meni" />
        <Navbar.Collapse id="glavni-meni">
          <Nav className="me-auto">
            {user && linkovi[user.role.name].map((l) => (
              <Nav.Link key={l.to} as={NavLink} to={l.to} end>{l.tekst}</Nav.Link>
            ))}
          </Nav>
          <Nav className="align-items-md-center gap-2">
            {user ? (
              <>
                {obicanKorisnik && (
                  <>
                    <Nav.Link as={NavLink} to="/obavestenja">
                      Obaveštenja {neprocitane > 0 && <Badge bg="danger" pill>{neprocitane}</Badge>}
                    </Nav.Link>
                    <Nav.Link as={NavLink} to="/profil">{user.name} ({user.role.label})</Nav.Link>
                  </>
                )}
                {!obicanKorisnik && <Navbar.Text>{user.name} ({user.role.label})</Navbar.Text>}
                <Dugme variant="outline-light" size="sm" onClick={odjava}>Odjava</Dugme>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/prijava">Prijava</Nav.Link>
                <Nav.Link as={NavLink} to="/registracija">Registracija</Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
