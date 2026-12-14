import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import ColorTags from './ColorTags.jsx';

const VIEWS = [
  ['depan', 'Depan'],
  ['belakang', 'Belakang'],
];

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export default function PieceViewer({ piece, transition, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [view, setView] = useState('depan');
  const [colorKey, setColorKey] = useState(piece.colors[0].key);
  const color = piece.colors.find((item) => item.key === colorKey);

  useEffect(() => {
    closeRef.current.focus();
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose(true);
      }
      // Tab hanya berputar di antara tombol di dalam dialog
      if (event.key === 'Tab') {
        event.preventDefault();
        const buttons = [...dialogRef.current.querySelectorAll('button')];
        const current = buttons.indexOf(document.activeElement);
        const step = event.shiftKey ? -1 : 1;
        buttons[(current + step + buttons.length) % buttons.length].focus();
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
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={piece.name}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-4"
    >
      {/* Latar buram, diklik untuk menutup */}
      <motion.div
        {...fade}
        className="absolute inset-0 bg-[#F2F1EC]/60 backdrop-blur-md"
        onClick={(event) => onClose(event.detail === 0)}
      />
      <motion.img
        layoutId={piece.id}
        src={color.images[view]}
        alt={`${piece.name} ${color.label}, tampak ${view}`}
        className="relative aspect-[4/5] w-[min(85vw,44vh)] object-contain"
        transition={transition}
      />
      <motion.div {...fade} className="relative flex flex-col items-center gap-3">
        <p className="font-semibold">{piece.name}</p>
        <div role="group" aria-label="Pilih tampak" className="flex rounded-full bg-white p-1 shadow-sm">
          {VIEWS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              className="cursor-pointer rounded-full px-4 py-1 text-sm aria-pressed:bg-[#E8EAF9] aria-pressed:text-[#1B2CC1]"
              onClick={() => setView(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <ColorTags colors={piece.colors} selectedKey={colorKey} onSelect={setColorKey} />
        <button
          ref={closeRef}
          type="button"
          className="cursor-pointer rounded-full bg-[#1B2CC1] px-6 py-2 text-sm font-medium text-white"
          onClick={(event) => onClose(event.detail === 0)}
        >
          Tutup
        </button>
      </motion.div>
    </div>
  );
}
