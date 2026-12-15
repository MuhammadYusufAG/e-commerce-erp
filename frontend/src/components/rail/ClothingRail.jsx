import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import RailItem from './RailItem.jsx';
import PieceViewer from './PieceViewer.jsx';
import { CATEGORIES, PIECES } from './pieces.js';

export default function ClothingRail() {
  const [category, setCategory] = useState('Semua');
  // openedId = pakaian yang diklik di rel, index = yang sedang dilihat
  const [openedId, setOpenedId] = useState(null);
  const [index, setIndex] = useState(0);
  const triggerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 200, damping: 24 };

  const pieces = category === 'Semua'
    ? PIECES
    : PIECES.filter((piece) => piece.category === category);

  const handleSelect = (piece, trigger) => {
    triggerRef.current = trigger;
    setIndex(pieces.indexOf(piece));
    setOpenedId(piece.id);
  };

  const total = pieces.length;
  const handleNavigate = useCallback((step) => {
    setIndex((current) => (current + step + total) % total);
  }, [total]);

  // Fokus dikembalikan ke pakaian hanya kalau ditutup lewat keyboard
  const handleClose = useCallback((fromKeyboard) => {
    setOpenedId(null);
    if (fromKeyboard) {
      triggerRef.current.focus({ preventScroll: true });
    }
  }, []);

  return (
    <section
      aria-label="Rel baju"
      className="relative overflow-hidden rounded-3xl bg-[linear-gradient(#f4f4f4,#dcdcdc)] pt-10 pb-6 shadow-inner"
    >
      <div className="px-5 text-center">
        <p className="text-xs tracking-[0.3em] text-[#6B6B6B] uppercase">Koleksi terbaru</p>
        <h1 className="mt-1 text-4xl font-bold tracking-tight sm:text-6xl">Toko Fashion</h1>
      </div>

      <motion.div layoutScroll className="mt-8 snap-x overflow-x-auto [scrollbar-width:none]">
        <div className="relative mx-auto flex w-max px-10 pt-6 pb-20 [--w:9rem] sm:[--w:11rem]">
          {/* Posisi rel disamakan dengan lengkung kait di gambar */}
          <div className="absolute inset-x-0 top-[calc(1.5rem+var(--w)*0.055-3px)] h-1.5 rounded-full bg-neutral-800 shadow-[0_4px_6px_rgba(0,0,0,0.25)]" />
          <AnimatePresence mode="popLayout" initial={false}>
            {pieces.map((piece) => (
              <RailItem
                key={piece.id}
                piece={piece}
                isOpened={openedId === piece.id}
                transition={transition}
                onSelect={handleSelect}
              />
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      <div role="group" aria-label="Pilih jenis" className="mx-auto flex w-max max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-md">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            className="shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-sm aria-pressed:bg-[#1B2CC1] aria-pressed:text-white"
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {openedId && (
          <PieceViewer
            piece={pieces[index]}
            openedId={openedId}
            transition={transition}
            onNavigate={handleNavigate}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
