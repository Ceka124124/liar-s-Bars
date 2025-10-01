
import React from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ title, onClose, children }) => {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-wood-light border-4 border-gold-text/80 rounded-lg shadow-2xl p-6 w-full max-w-md text-white text-center">
        <h2 className="text-3xl font-bold text-gold-text mb-4">{title}</h2>
        <div className="text-lg mb-6">
          {children}
        </div>
        <button
          onClick={onClose}
          className="bg-gold-text/80 hover:bg-gold-text text-wood-dark font-bold py-2 px-8 rounded-lg transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};
   