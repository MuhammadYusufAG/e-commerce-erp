import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export default function RailItem({ piece, isSelected, transition, onSelect }) {
  const [isActive, setIsActive] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      aria-label={piece.name}
      aria-haspopup="dialog"
      className="relative -mx-8 aspect-[4/5] w-44 shrink-0 snap-center cursor-pointer sm:w-56"
      style={{ originY: 0, zIndex: isActive ? 10 : 0 }}
      animate={{ scale: isActive ? 1.08 : 1 }}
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
      <motion.span
        layoutId={piece.id}
        className="absolute inset-0 block"
        style={{ visibility: isSelected ? 'hidden' : 'visible' }}
        transition={transition}
      >
        <motion.img
          src={piece.images.serong}
          alt=""
          className="absolute inset-0 size-full object-contain"
          initial={false}
          animate={{ opacity: isActive ? 0 : 1, rotateY: isActive && !reduceMotion ? 35 : 0 }}
          transition={transition}
        />
        <motion.img
          src={piece.images.depan}
          alt=""
          className="absolute inset-0 size-full object-contain"
          initial={false}
          animate={{ opacity: isActive ? 1 : 0, rotateY: !isActive && !reduceMotion ? -35 : 0 }}
          transition={transition}
        />
      </motion.span>
    </motion.button>
  );
}
