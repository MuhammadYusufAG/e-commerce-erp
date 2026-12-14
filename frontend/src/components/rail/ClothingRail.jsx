import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import RailItem from './RailItem.jsx';
import PieceViewer from './PieceViewer.jsx';

const COLORS = {
  hitam: { label: 'Hitam', hex: '#1f1f1f' },
  krem: { label: 'Krem', hex: '#e8dcc0' },
  gading: { label: 'Putih gading', hex: '#faf7ef' },
  lavender: { label: 'Lavender', hex: '#b7a9d1' },
  putih: { label: 'Putih', hex: '#ffffff' },
  sage: { label: 'Hijau sage', hex: '#9caf94' },
  abu: { label: 'Abu tua', hex: '#4a4d50' },
  biru: { label: 'Biru', hex: '#4a6fa5' },
  coklat: { label: 'Coklat', hex: '#8b6a4e' },
  marun: { label: 'Marun', hex: '#7a2e3a' },
  navy: { label: 'Navy', hex: '#26335c' },
};

// Gambar sementara, nanti diganti foto produk
const PIECES = [
  ['kaos', 'Kaos polos', ['hitam', 'krem']],
  ['tanktop', 'Tank top', ['krem', 'hitam']],
  ['hoodie', 'Hoodie', ['gading', 'hitam']],
  ['lavender', 'Kaos lengan pendek', ['lavender', 'putih']],
  ['oversize', 'Kaos oversize', ['sage', 'abu']],
  ['kemeja', 'Kemeja', ['biru', 'putih']],
  ['jaket', 'Jaket', ['coklat', 'hitam']],
  ['panjang', 'Kaos lengan panjang', ['marun', 'abu']],
  ['sweater', 'Sweater', ['navy', 'krem']],
].map(([id, name, colorKeys]) => {
  const colors = colorKeys.map((key) => ({
    key,
    ...COLORS[key],
    images: {
      depan: `/rail/${id}-${key}-depan.svg`,
      serong: `/rail/${id}-${key}-serong.svg`,
      belakang: `/rail/${id}-${key}-belakang.svg`,
    },
  }));

  // Di rel yang tampil warna pertama
  return { id, name, colors, images: colors[0].images };
});

export default function ClothingRail() {
  const [selected, setSelected] = useState(null);
  const triggerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 200, damping: 24 };

  const handleSelect = (piece, trigger) => {
    triggerRef.current = trigger;
    setSelected(piece);
  };

  // Fokus dikembalikan ke kaos hanya kalau ditutup lewat keyboard
  const handleClose = useCallback((fromKeyboard) => {
    setSelected(null);
    if (fromKeyboard) {
      triggerRef.current.focus({ preventScroll: true });
    }
  }, []);

  return (
    <>
      <motion.section layoutScroll aria-label="Rel baju" className="mt-8 snap-x overflow-x-auto">
        <div className="relative mx-auto flex w-max px-12 py-6">
          {/* Posisi garis disamakan dengan lengkung kait di gambar */}
          <div className="absolute inset-x-0 top-8 h-1 rounded-full bg-neutral-400 sm:top-[35px]" />
          {PIECES.map((piece) => (
            <RailItem
              key={piece.id}
              piece={piece}
              isSelected={selected?.id === piece.id}
              transition={transition}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </motion.section>
      <AnimatePresence>
        {selected && (
          <PieceViewer piece={selected} transition={transition} onClose={handleClose} />
        )}
      </AnimatePresence>
    </>
  );
}
