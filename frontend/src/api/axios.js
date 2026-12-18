import axios from 'axios';

// Jedno mesto odakle idu svi zahtevi ka serveru
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json' },
});

// Pre svakog zahteva dodajemo token, ako je korisnik prijavljen
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Ako server kaze 401 (token ne vazi), vracamo korisnika na prijavu
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/login')) {
      localStorage.clear();
      window.location.href = '/prijava';
    }
    return Promise.reject(error);
  }
);

export default api;