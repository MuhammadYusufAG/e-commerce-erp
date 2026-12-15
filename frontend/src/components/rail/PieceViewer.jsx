import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import ColorTags from './ColorTags.jsx';
import { formatRupiah } from '../../utils/format.js';

const VIEWS = [
  ['depan', 'Depan'],
  ['serong', 'Samping'],
  ['belakang', 'Belakang'],
];
const SIZES = ['S', 'M', 'L', 'XL'];

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const optionClass = 'cursor-pointer rounded-full px-3 py-1 text-sm aria-pressed:bg-[#1B2CC1] aria-pressed:text-white';

export default function PieceViewer({ piece, openedId, transition, onNavigate, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [view, setView] = useState('depan');
  const [colorKey, setColorKey] = useState(piece.colors[0].key);
  const [size, setSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [pieceId, setPieceId] = useState(piece.id);

  // Pilihan diulang dari awal saat pindah ke pakaian lain
  if (pieceId !== piece.id) {
    setPieceId(piece.id);
    setView('depan');
    setColorKey(piece.colors[0].key);
    setQty(1);
  }

  const color = piece.colors.find((item) => item.key === colorKey) ?? piece.colors[0];
  // Hanya pakaian yang diklik di rel yang terbang dari rel ke tengah
  const isOpened = piece.id === openedId;

  useEffect(() => {
    closeRef.current.focus();
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose(true);
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        onNavigate(event.key === 'ArrowLeft' ? -1 : 1);
      }
      // Tab hanya berputar di antara tombol di dalam dialog
      if (event.key === 'Tab') {
        event.preventDefault();
        const buttons = [...dialogRef.current.querySelectorAll('button:not(:disabled)')];
        const current = buttons.indexOf(document.activeElement);
        const step = event.shiftKey ? -1 : 1;
        buttons[(current + step + buttons.length) % buttons.length].focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNavigate]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={piece.name}
      className="fixed inset-0 z-50 overflow-y-auto"
    >
      {/* Latar buram, diklik untuk menutup */}
      <motion.div
        {...fade}
        className="fixed inset-0 bg-[#F2F1EC]/70 backdrop-blur-md"
        onClick={(event) => onClose(event.detail === 0)}
      />
      <div className="pointer-events-none relative mx-auto flex min-h-full max-w-5xl flex-col items-center justify-center gap-6 p-4 md:flex-row md:gap-12">
        <div className="pointer-events-auto flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <motion.button {...fade} type="button" aria-label="Sebelumnya" className="size-10 shrink-0 cursor-pointer rounded-full bg-white text-lg shadow-md" onClick={() => onNavigate(-1)}>
              ‹
            </motion.button>
            <motion.img
              key={piece.id}
              layoutId={isOpened ? piece.id : undefined}
              src={color.images[view]}
              alt={`${piece.name} ${color.label}, tampak ${view === 'serong' ? 'samping' : view}`}
              className="aspect-[4/5] w-[min(65vw,46vh)] object-contain drop-shadow-[0_24px_20px_rgba(0,0,0,0.22)] md:w-[min(34vw,62vh)]"
              initial={isOpened ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={isOpened ? undefined : { opacity: 0 }}
              transition={transition}
            />
            <motion.button {...fade} type="button" aria-label="Berikutnya" className="size-10 shrink-0 cursor-pointer rounded-full bg-white text-lg shadow-md" onClick={() => onNavigate(1)}>
              ›
            </motion.button>
          </div>
          <motion.div {...fade} role="group" aria-label="Pilih tampak" className="flex rounded-full bg-white p-1 shadow-sm">
            {VIEWS.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={view === key} className={optionClass} onClick={() => setView(key)}>
                {label}
              </button>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="pointer-events-auto relative w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
        >
          <button
            ref={closeRef}
            type="button"
            aria-label="Tutup"
            className="absolute top-3 right-3 size-8 cursor-pointer rounded-full text-lg hover:bg-[#EDEDED]"
            onClick={(event) => onClose(event.detail === 0)}
          >
            ×
          </button>
          <p className="text-xs text-[#6B6B6B]">{piece.category}</p>
          <h2 className="pr-8 text-xl font-semibold">{piece.name}</h2>
          <p className="mt-1 font-semibold text-[#1B2CC1]">{formatRupiah(piece.price)}</p>

          <p className="mt-4 mb-2 text-sm">Warna: <span className="text-[#6B6B6B]">{color.label}</span></p>
          <ColorTags colors={piece.colors} selectedKey={color.key} onSelect={setColorKey} />

          <p className="mt-4 mb-2 text-sm">Ukuran</p>
          <div role="group" aria-label="Pilih ukuran" className="flex gap-2">
            {SIZES.map((item) => (
              <button key={item} type="button" aria-pressed={size === item} className={`${optionClass} border border-[#EDEDED] px-4`} onClick={() => setSize(item)}>
                {item}
              </button>
            ))}
          </div>

          <p className="mt-4 mb-2 text-sm">Jumlah</p>
          <div className="flex w-max items-center gap-3 rounded-full border border-[#EDEDED] px-2">
            <button type="button" aria-label="Kurangi" disabled={qty === 1} className="size-8 cursor-pointer disabled:opacity-30" onClick={() => setQty(qty - 1)}>−</button>
            <span aria-live="polite" className="w-4 text-center text-sm">{qty}</span>
            <button type="button" aria-label="Tambah" disabled={qty === 10} className="size-8 cursor-pointer disabled:opacity-30" onClick={() => setQty(qty + 1)}>+</button>
          </div>

          <button type="button" disabled className="mt-5 w-full rounded-full bg-[#1B2CC1] py-3 text-sm font-medium text-white disabled:opacity-50">
            Tambah ke keranjang
          </button>
          <p className="mt-2 text-center text-xs text-[#6B6B6B]">Keranjang segera hadir</p>
        </motion.div>
      </div>
    </div>
  );
}
