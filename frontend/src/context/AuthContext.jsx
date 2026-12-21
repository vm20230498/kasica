import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Korisnika citamo iz localStorage, da ostane prijavljen posle osvezavanja
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));

  const sacuvaj = (odgovor) => {
    localStorage.setItem('token', odgovor.data.data.token);
    localStorage.setItem('user', JSON.stringify(odgovor.data.data.user));
    setUser(odgovor.data.data.user);
    return odgovor.data.data.user;
  };

  const login = async (email, password) => sacuvaj(await api.post('/login', { email, password }));
  const register = async (podaci) => sacuvaj(await api.post('/register', podaci));
  // Posle izmene profila cuvamo nove podatke o korisniku
  const osveziKorisnika = (noviUser) => {
    localStorage.setItem('user', JSON.stringify(noviUser));
    setUser(noviUser);
  };
  const logout = async () => {
    await api.post('/logout').catch(() => {});
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, osveziKorisnika }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

// Pocetna stranica za svaku ulogu (gde ide posle prijave)
export function pocetnaZaUlogu(user) {
  if (!user) return '/prijava';
  if (user.role.name === 'ADMIN') return '/admin';
  return '/';
}
