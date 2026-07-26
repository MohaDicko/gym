import React, { ReactNode, useEffect } from 'react';

interface ModalProps {
  /** Contrôle la visibilité. Peut être omis (le modal s'affiche alors toujours). */
  isOpen?: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen = true, onClose, title, children }) => {
  // Fermer avec Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-box">
        <div className="modal-header">
          {title && <h2 className="modal-title">{title}</h2>}
          <button
            onClick={onClose}
            className="modal-close"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
