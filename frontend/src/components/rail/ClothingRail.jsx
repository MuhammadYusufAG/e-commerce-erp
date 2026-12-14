import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import RailItem from './RailItem.jsx';
import PieceViewer from './PieceViewer.jsx';

// Gambar sementara, nanti diganti foto produk
const PIECES = [
  ['kaos', 'Kaos polos'],
  ['tanktop', 'Tank top'],
  ['hoodie', 'Hoodie'],
  ['lavender', 'Kaos lengan pendek'],
  ['oversize', 'Kaos oversize'],
].map(([id, name]) => ({
  id,
  name,
  images: { depan: `/rail/${id}-depan.svg`, serong: `/rail/${id}-serong.svg` },
}));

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
