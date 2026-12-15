import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { formatRupiah } from '../../utils/format.js';

// Label harga singkat, contoh 89000 menjadi "89rb"
const shortPrice = (price) => `${Math.round(price / 1000)}rb`;

export default function RailItem({ piece, isOpened, transition, swing, style, onHover, onSelect }) {
  const [isActive, setIsActive] = useState(false);
  const color = piece.colors.find((item) => item.key === piece.colorKey);
  const reduceMotion = useReducedMotion();

  const activate = (value) => {
    setIsActive(value);
    onHover(value ? piece : null);
  };

  return (
    <motion.button
      type="button"
      aria-label={`${piece.name}, ${formatRupiah(piece.price)}`}
      aria-haspopup="dialog"
      className="absolute aspect-[4/5] cursor-pointer"
      // Membesar dan berayun dari titik kait, jadi kait tetap menempel di tali
      style={{ ...style, originY: color.hook * 0.8, rotate: swing, zIndex: isActive ? 10 : 0 }}
      animate={{ scale: isActive ? 1.1 : 1 }}
      transition={transition}
      onHoverStart={() => activate(true)}
      onHoverEnd={() => activate(false)}
      // Fokus dari keyboard saja, supaya tidak tetap besar setelah diklik
      onFocus={(event) => activate(event.target.matches(':focus-visible'))}
      onBlur={() => activate(false)}
      onClick={(event) => {
        activate(false);
        onSelect(piece, event.currentTarget);
      }}
    >
      {/* layoutId sama dengan di PieceViewer, jadi gambar terbang dari tali ke panel */}
      <motion.span
        layoutId={piece.id}
        className="absolute inset-0 block drop-shadow-[0_14px_12px_rgba(60,40,20,0.18)]"
        style={{ visibility: isOpened ? 'hidden' : 'visible' }}
        transition={transition}
      >
        {/* Di tali tampil serong; saat disorot berputar ke depan */}
        <motion.img
          // Kalau foto serong belum ada, pakai foto depan supaya ukurannya tidak loncat
          src={color.railTurns ? color.thumbs.serong : color.thumbs.depan}
          alt=""
          // Baju di luar layar baru diunduh saat rel digeser mendekat
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-contain"
          initial={false}
          animate={{ opacity: isActive ? 0 : 1, rotateY: isActive && !reduceMotion ? 35 : 0 }}
          transition={transition}
        />
        <motion.img
          src={color.thumbs.depan}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-contain"
          initial={false}
          animate={{ opacity: isActive ? 1 : 0, rotateY: !isActive && !reduceMotion ? -35 : 0 }}
          transition={transition}
        />
      </motion.span>
      <span
        aria-hidden="true"
        className="absolute top-[30%] right-[16%] rotate-6 rounded-sm bg-white px-1 py-0.5 text-[9px] leading-none font-medium text-[#171717] shadow-sm"
        style={{ visibility: isOpened ? 'hidden' : 'visible' }}
      >
        {shortPrice(piece.price)}
      </span>
    </motion.button>
  );
}
