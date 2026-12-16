import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  AnimatePresence, animate, motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity,
} from 'motion/react';
import RailItem from './RailItem.jsx';
import useDragScroll from './useDragScroll.js';
import PieceViewer from './PieceViewer.jsx';
import { RAIL_ENTRIES } from './pieces.js';
import useLivePrices from './useLivePrices.js';
import { formatRupiah } from '../../utils/format.js';

// Ukuran tali: tinggi ujung tali dan seberapa dalam tali melengkung ke bawah
const ROPE_TOP = 14;
const MIN_SLOT = 120;

export default function ClothingRail() {
  const PIECES = useLivePrices(RAIL_ENTRIES);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const [wrapperWidth, setWrapperWidth] = useState(0);
  const [hovered, setHovered] = useState(null);
  // openedId = pakaian yang diklik di tali, index = yang sedang dilihat
  const [openedId, setOpenedId] = useState(null);
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 200, damping: 24 };

  useDragScroll(wrapperRef);

  // Baju berayun mengikuti kecepatan geser rel, lalu kembali tenang seperti bandul
  const { scrollX } = useScroll({ container: wrapperRef });
  const scrollSpeed = useVelocity(scrollX);
  const tilt = useTransform(scrollSpeed, [-2500, 2500], [7, -7], { clamp: true });
  const swing = useSpring(tilt, { stiffness: 140, damping: 7 });

  // Lebar tali mengikuti lebar layar; di HP tali lebih panjang dan bisa digeser
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWrapperWidth(entry.contentRect.width));
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  // Saat halaman dibuka, rel bergeser pelan dari ujung kiri ke tengah.
  // Berhenti kalau pengunjung sudah menggeser sendiri.
  const introDone = useRef(false);
  useEffect(() => {
    const element = wrapperRef.current;
    if (wrapperWidth === 0 || introDone.current) return undefined;
    const middle = (element.scrollWidth - element.clientWidth) / 2;
    if (middle <= 0) return undefined;
    if (reduceMotion) {
      element.scrollLeft = middle;
      introDone.current = true;
      return undefined;
    }

    const controls = animate(element.scrollLeft, middle, {
      duration: 2.4,
      delay: 0.5,
      // Mulai pelan, lalu berhenti agak mendadak supaya baju terayun seperti rel yang direm
      ease: [0.45, 0, 0.8, 0.8],
      onUpdate: (value) => {
        element.scrollLeft = value;
      },
      onComplete: () => {
        introDone.current = true;
      },
    });
    const stop = () => {
      introDone.current = true;
      controls.stop();
    };
    element.addEventListener('pointerdown', stop);
    element.addEventListener('wheel', stop, { passive: true });
    element.addEventListener('touchstart', stop, { passive: true });

    return () => {
      controls.stop();
      element.removeEventListener('pointerdown', stop);
      element.removeEventListener('wheel', stop);
      element.removeEventListener('touchstart', stop);
    };
  }, [wrapperWidth, reduceMotion]);

  const total = PIECES.length;
  const trackWidth = Math.max(wrapperWidth, total * MIN_SLOT);
  const slot = trackWidth / total;
  const boxWidth = slot * 1.32;
  const sag = Math.min(80, trackWidth * 0.06);
  // Lengkung tali (parabola): 0 di ujung, paling dalam di tengah
  const ropeY = (x) => ROPE_TOP + 4 * sag * x * (1 - x);

  const handleSelect = (piece, trigger) => {
    triggerRef.current = trigger;
    setIndex(PIECES.findIndex((item) => item.id === piece.id));
    setOpenedId(piece.id);
  };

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

  // Saat panel terbuka, unduh duluan foto baju sebelum dan sesudahnya
  useEffect(() => {
    if (!openedId) return;
    [index - 1, index + 1].forEach((i) => {
      const neighbor = PIECES[(i + total) % total];
      const color = neighbor.colors.find((item) => item.key === neighbor.colorKey);
      const image = new Image();
      image.src = color.images.depan;
    });
  }, [openedId, index, total, PIECES]);

  return (
    <section
      aria-label="Rel baju"
      // -mt-28 menarik rel ke atas sampai ke balik navbar, pt-38 mengganti jarak yang hilang
      className="relative -mt-28 mx-[calc(50%-50vw)] overflow-hidden bg-[linear-gradient(#f7f3ec,#ece5d8)] pt-38 pb-6"
    >
      <div className="px-5 text-center">
        <p className="text-[11px] tracking-[0.25em] text-[#6B6B6B] uppercase">
          Koleksi baru · Kaos &amp; Luaran
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
          Pakaian yang <span className="text-[#9a9389]">pas di badan.</span>
        </h1>
      </div>

      <motion.div ref={wrapperRef} layoutScroll className="mt-6 cursor-grab overflow-x-auto [scrollbar-width:none]">
        {wrapperWidth > 0 && (
          <div
            className="relative"
            style={{ width: trackWidth, height: ROPE_TOP + sag + boxWidth * 1.25 + 24 }}
          >
            <svg
              aria-hidden="true"
              className="absolute inset-x-0 top-0"
              width={trackWidth}
              height={ROPE_TOP + sag + 6}
            >
              <path
                d={`M0 ${ROPE_TOP} Q${trackWidth / 2} ${ROPE_TOP + 2 * sag} ${trackWidth} ${ROPE_TOP}`}
                fill="none"
                stroke="#b9a88f"
                strokeWidth="2.5"
              />
            </svg>
            {PIECES.map((piece, i) => {
              // Sedikit ke dalam supaya pakaian di ujung tidak terpotong
              const center = 0.05 + ((i + 0.5) / total) * 0.9;
              const hook = piece.colors.find((item) => item.key === piece.colorKey).hook;

              return (
                <RailItem
                  key={piece.id}
                  piece={piece}
                  isOpened={openedId === piece.id}
                  transition={transition}
                  swing={reduceMotion ? 0 : swing}
                  style={{
                    left: center * trackWidth - boxWidth / 2,
                    top: ropeY(center) - hook * boxWidth,
                    width: boxWidth,
                  }}
                  onHover={setHovered}
                  onSelect={handleSelect}
                />
              );
            })}
          </div>
        )}
      </motion.div>

      <div className="mx-auto mt-2 flex max-w-6xl flex-col gap-3 px-5 text-sm sm:flex-row sm:items-end sm:justify-between">
        <p aria-live="polite" className="min-h-10">
          {hovered
            ? (
              <>
                <span className="block font-semibold">{hovered.name}</span>
                <span className="text-[#6B6B6B]">{formatRupiah(hovered.price)}</span>
              </>
            )
            : <span className="text-[#6B6B6B]">Sorot pakaian · Klik untuk melihat lebih dekat</span>}
        </p>
        <div className="sm:text-right">
          <p className="max-w-56 text-xs text-[#6B6B6B]">Katun pilihan, nyaman dipakai setiap hari.</p>
          <Link to="/katalog" className="mt-1 inline-block text-xs font-medium transition-colors hover:text-accent">
            Lihat katalog →
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {openedId && (
          <PieceViewer
            piece={PIECES[index]}
            position={index + 1}
            total={total}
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
