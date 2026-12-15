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

const arrowClass = 'size-10 shrink-0 cursor-pointer rounded-full border border-[#EDEDED] bg-white text-lg';

export default function PieceViewer({ piece, position, total, openedId, transition, onNavigate, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const [view, setView] = useState('depan');
  const [colorKey, setColorKey] = useState(piece.colorKey ?? piece.colors[0].key);
  const [size, setSize] = useState('M');
  const [pieceId, setPieceId] = useState(piece.id);

  // Pilihan diulang dari awal saat pindah ke pakaian lain
  if (pieceId !== piece.id) {
    setPieceId(piece.id);
    setView('depan');
    setColorKey(piece.colorKey ?? piece.colors[0].key);
  }

  const color = piece.colors.find((item) => item.key === colorKey) ?? piece.colors[0];
  // Hanya pakaian yang diklik di tali yang terbang dari tali ke panel
  const isOpened = piece.id === openedId;

  // Unduh duluan foto yang mungkin dipilih, supaya ganti tampak/warna langsung berganti
  useEffect(() => {
    const urls = [
      color.images.depan,
      color.images.serong,
      color.images.belakang,
      ...piece.colors.map((item) => item.images.depan),
    ];
    urls.forEach((url) => {
      const image = new Image();
      image.src = url;
    });
  }, [piece, color]);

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
      className="fixed inset-0 z-50 overflow-y-auto p-3 sm:p-8"
    >
      {/* Latar buram, diklik untuk menutup */}
      <motion.div
        {...fade}
        className="fixed inset-0 bg-[#ece5d8]/70 backdrop-blur-md"
        onClick={(event) => onClose(event.detail === 0)}
      />
      {/* Kartu putih ikut memanjang setinggi isi, supaya di HP tidak terpotong saat digulir */}
      <div className="relative flex min-h-full">
        <motion.div
          {...fade}
          className="pointer-events-none absolute inset-0 rounded-3xl bg-white shadow-2xl"
        />

        <div className="relative mx-auto grid w-full max-w-5xl items-center gap-6 p-5 md:grid-cols-[1.2fr_1fr] md:gap-12 md:p-10">
          <div className="flex min-w-0 items-center justify-center gap-3 sm:gap-5">
            <motion.button {...fade} type="button" aria-label="Sebelumnya" className={arrowClass} onClick={() => onNavigate(-1)}>
            ‹
            </motion.button>
            <motion.img
              key={piece.id}
              layoutId={isOpened ? piece.id : undefined}
              src={color.images[view]}
              // Foto kecil jadi latar sementara selama foto besar belum selesai diunduh
              style={{
                backgroundImage: color.thumbs[view] ? `url(${color.thumbs[view]})` : undefined,
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
              }}
              alt={`${piece.name} ${color.label}, tampak ${view === 'serong' ? 'samping' : view}`}
              className="aspect-[4/5] min-w-0 flex-1 max-w-[min(62vw,46vh)] object-contain drop-shadow-[0_24px_20px_rgba(0,0,0,0.15)] md:max-w-[min(34vw,68vh)]"
              initial={isOpened ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={isOpened ? undefined : { opacity: 0 }}
              transition={transition}
            />
            <motion.button {...fade} type="button" aria-label="Berikutnya" className={arrowClass} onClick={() => onNavigate(1)}>
            ›
            </motion.button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="relative"
          >
            <p className="text-xs text-[#6B6B6B]">{position} / {total}</p>
            <h2 className="mt-1 text-2xl font-semibold">{piece.name}</h2>
            <p className="mt-1 text-[#6B6B6B]">{formatRupiah(piece.price)}</p>

            <div role="group" aria-label="Pilih tampak" className="mt-5 flex gap-5 border-b border-[#EDEDED] text-sm">
              {VIEWS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={view === key}
                  className="-mb-px cursor-pointer border-b-2 border-transparent pb-2 text-[#6B6B6B] aria-pressed:border-[#171717] aria-pressed:text-[#171717]"
                  onClick={() => setView(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="mt-5 mb-2 text-xs text-[#6B6B6B]">Warna: {color.label}</p>
            <ColorTags colors={piece.colors} selectedKey={color.key} onSelect={setColorKey} />

            <p className="mt-5 mb-2 text-xs text-[#6B6B6B]">Ukuran</p>
            <div role="group" aria-label="Pilih ukuran" className="flex gap-2">
              {SIZES.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={size === item}
                  className="size-10 cursor-pointer rounded-full border border-[#EDEDED] text-sm aria-pressed:border-[#1B2CC1] aria-pressed:bg-[#1B2CC1] aria-pressed:text-white"
                  onClick={() => setSize(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <button type="button" disabled className="mt-6 w-full rounded-full bg-[#1B2CC1] py-3 text-sm font-medium text-white disabled:opacity-50">
            Tambah ke keranjang
            </button>
            <p className="mt-2 text-center text-xs text-[#6B6B6B]">Keranjang segera hadir</p>
          </motion.div>
        </div>
      </div>

      {/* Ikut menghilang cepat saat panel ditutup, tidak menunggu animasi baju kembali ke tali */}
      <motion.button
        {...fade}
        transition={{ duration: 0.15 }}
        ref={closeRef}
        type="button"
        className="absolute top-6 right-6 cursor-pointer rounded-full border border-[#EDEDED] bg-white px-3 py-1 text-xs sm:top-12 sm:right-12"
        onClick={(event) => onClose(event.detail === 0)}
      >
        Tutup ×
      </motion.button>
    </div>
  );
}
