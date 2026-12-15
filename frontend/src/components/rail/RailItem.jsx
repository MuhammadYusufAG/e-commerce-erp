import { useState } from 'react';
import { motion } from 'motion/react';
import { formatRupiah } from '../../utils/format.js';

export default function RailItem({ ref, piece, isOpened, transition, onSelect }) {
  const [isActive, setIsActive] = useState(false);

  return (
    <motion.button
      ref={ref}
      layout
      type="button"
      aria-label={`${piece.name}, ${formatRupiah(piece.price)}`}
      aria-haspopup="dialog"
      className="relative -mx-3 aspect-[4/5] w-(--w) shrink-0 snap-center cursor-pointer"
      style={{ originY: 0, zIndex: isActive ? 10 : 0 }}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0, scale: isActive ? 1.12 : 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={transition}
      onHoverStart={() => setIsActive(true)}
      onHoverEnd={() => setIsActive(false)}
      // Fokus dari keyboard saja, supaya tidak tetap besar setelah diklik
      onFocus={(event) => setIsActive(event.target.matches(':focus-visible'))}
      onBlur={() => setIsActive(false)}
      onClick={(event) => {
        setIsActive(false);
        onSelect(piece, event.currentTarget);
      }}
    >
      {/* layoutId sama dengan di PieceViewer, jadi gambar bergerak dari rel ke tengah */}
      <motion.img
        layoutId={piece.id}
        src={piece.colors[0].images.depan}
        alt=""
        className="absolute inset-0 size-full object-contain drop-shadow-[0_16px_14px_rgba(0,0,0,0.22)]"
        style={{ visibility: isOpened ? 'hidden' : 'visible' }}
        transition={transition}
      />
      <motion.span
        className="absolute inset-x-0 top-full mt-1 text-center text-xs whitespace-nowrap"
        initial={false}
        animate={{ opacity: isActive ? 1 : 0 }}
      >
        <span className="block font-semibold">{piece.name}</span>
        <span className="text-[#6B6B6B]">{formatRupiah(piece.price)}</span>
      </motion.span>
    </motion.button>
  );
}
