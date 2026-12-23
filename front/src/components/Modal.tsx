import { useContext, useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { BottomNavigationContext } from './BottomNavigationContext';

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  drawer?: boolean;
}

export function Modal({ title, children, onClose, drawer = false }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const bottomNavigation = useContext(BottomNavigationContext);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, []);
  return (
    <dialog ref={ref} className={drawer ? 'modal drawer' : 'modal'} aria-labelledby={headingId}
      onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal-content">
        <div className="modal-heading">
          <h2 id={headingId}>{title}</h2>
          <button className="icon-button" aria-label="Cerrar" onClick={onClose}><X size={20} /></button>
        </div>
        {children}
      </div>
      {bottomNavigation}
    </dialog>
  );
}
