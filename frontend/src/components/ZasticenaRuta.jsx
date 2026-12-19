import { Navigate } from 'react-router-dom';
import { useAuth, pocetnaZaUlogu } from '../context/AuthContext';

// Pusta na stranicu samo prijavljene korisnike sa dozvoljenom ulogom.
// Prava zastita je na serveru, ovo samo sakriva stranice od pogresnih korisnika.
export default function ZasticenaRuta({ uloge, children }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/prijava" />;
  if (uloge && !uloge.includes(user.role.name)) {
    return <Navigate to={pocetnaZaUlogu(user)} />;
  }
  return children;
}