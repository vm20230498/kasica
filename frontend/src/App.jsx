import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import ZasticenaRuta from './components/ZasticenaRuta';

export default function App() {
  return (
    <BrowserRouter>
      <Container className="py-4">
        <Routes>
          <Route path="/prijava" element={<h2>Prijava</h2>} />
          <Route path="/" element={<ZasticenaRuta><h2>Kasica</h2></ZasticenaRuta>} />
        </Routes>
      </Container>
    </BrowserRouter>
  );
}