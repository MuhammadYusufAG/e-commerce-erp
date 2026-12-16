import { formatRupiah } from '../utils/format.js';

// Harga yang dibayar, plus harga asli yang dicoret kalau sedang diskon.
// Angka setelah diskon dihitung server, di sini hanya ditampilkan.
export default function Price({ price, finalPrice = price, className = 'font-semibold text-accent' }) {
  if (finalPrice >= price) return <p className={className}>{formatRupiah(price)}</p>;

  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={className}>{formatRupiah(finalPrice)}</span>
      <s className="text-xs text-[#6B6B6B]">
        <span className="sr-only">Harga normal </span>{formatRupiah(price)}
      </s>
      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
        -{Math.round((1 - finalPrice / price) * 100)}%
      </span>
    </p>
  );
}
