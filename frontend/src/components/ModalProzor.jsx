import { Modal } from 'react-bootstrap';

// Modalni prozor za formu ili potvrdu akcije.
// "dugmad" su dugmad u dnu prozora (npr. Sacuvaj i Odustani).
export default function ModalProzor({ show, onHide, naslov, children, dugmad }) {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fs-5">{naslov}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      {dugmad && <Modal.Footer>{dugmad}</Modal.Footer>}
    </Modal>
  );
}
