import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

export default function PieceViewer({ piece, transition, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current.focus();
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose(true);
      }
      // Hanya ada satu tombol, jadi fokus ditahan di dalam dialog
      if (event.key === 'Tab') {
        event.preventDefault();
        closeRef.current.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={piece.name}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4"
    >
      {/* Latar buram, diklik untuk menutup */}
      <motion.div
        className="absolute inset-0 bg-[#F2F1EC]/60 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(event) => onClose(event.detail === 0)}
      />
      <motion.img
        layoutId={piece.id}
        src={piece.images.depan}
        alt={piece.name}
        className="relative aspect-[4/5] w-[min(90vw,56vh)] object-contain"
        transition={transition}
      />
      <motion.p
        className="relative font-semibold"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {piece.name}
      </motion.p>
      <motion.button
        ref={closeRef}
        type="button"
        className="relative cursor-pointer rounded-full bg-[#1B2CC1] px-6 py-2 text-sm font-medium text-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(event) => onClose(event.detail === 0)}
      >
        Tutup
      </motion.button>
    </div>
  );
}
