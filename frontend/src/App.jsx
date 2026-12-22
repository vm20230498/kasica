import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import Navigacija from './components/Navigacija';
import ZasticenaRuta from './components/ZasticenaRuta';
import Prijava from './pages/Prijava';
import Registracija from './pages/Registracija';
import Transakcije from './pages/Transakcije';
import Budzeti from './pages/Budzeti';
import Profil from './pages/Profil';
import KontrolnaTabla from './pages/KontrolnaTabla';
import Kategorije from './pages/Kategorije';
import Obavestenja from './pages/Obavestenja';
import Napredak from './pages/Napredak';
import Izazovi from './pages/Izazovi';
import Admin from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
      <Navigacija />
      <Container className="py-4">
        <Routes>
          <Route path="/prijava" element={<Prijava />} />
          <Route path="/registracija" element={<Registracija />} />
          <Route path="/" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><KontrolnaTabla /></ZasticenaRuta>} />
          <Route path="/transakcije" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><Transakcije /></ZasticenaRuta>} />
                    <Route path="/budzeti" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><Budzeti /></ZasticenaRuta>} />
          <Route path="/profil" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><Profil /></ZasticenaRuta>} />
          <Route path="/kategorije" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><Kategorije /></ZasticenaRuta>} />
          <Route path="/obavestenja" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><Obavestenja /></ZasticenaRuta>} />
          <Route path="/napredak" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><Napredak /></ZasticenaRuta>} />
          <Route path="/izazovi" element={<ZasticenaRuta uloge={['USER', 'MEMBER']}><Izazovi /></ZasticenaRuta>} />
          <Route path="/admin" element={<ZasticenaRuta uloge={['ADMIN']}><Admin /></ZasticenaRuta>} />
        </Routes>
      </Container>
    </BrowserRouter>    
  );
}