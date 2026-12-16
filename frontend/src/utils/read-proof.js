// Mencocokkan teks hasil OCR dari bukti bayar dengan tagihan.
// Hasilnya hanya petunjuk untuk admin; keputusan lunas atau tolak tetap di admin.

const squash = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

// semua nominal "Rp ..." di dalam teks; ",00" di belakang diabaikan
const readAmounts = (text) => [...text.matchAll(/R\s?p\.?\s*(\d{1,3}(?:[.,]\d{3})+|\d+)/gi)]
  .map((match) => Number(match[1].replace(/\D/g, '')));

const rupiah = (value) => `Rp ${value.toLocaleString('id-ID')}`;

// Nominal yang paling sering muncul di bukti; kalau sama banyak, yang terbesar
const mainAmount = (amounts) => {
  const times = (value) => amounts.filter((amount) => amount === value).length;
  return [...amounts].sort((a, b) => times(b) - times(a) || b - a)[0];
};

const amountProblem = (amounts, total) => {
  if (amounts.length === 0) return 'Nominal tidak terbaca';
  const read = mainAmount(amounts);
  const word = read > total ? 'lebih' : 'kurang';
  return `Nominal ${word} ${rupiah(Math.abs(read - total))} (terbaca ${rupiah(read)})`;
};

// No. Transaksi panjang sering terlipat; OCR bisa menyisipkan baris kosong di antaranya
export const readTransactionRef = (text) => {
  // OVO: "Kode Transaksi" berbentuk huruf dan angka berpisah strip
  const code = text.match(/Kode\s*Transaksi\s*([0-9a-z]{8}(?:-[0-9a-z]{4}){3}-[0-9a-z]{12})/i);
  if (code) return code[1].toLowerCase();

  const match = text.match(/(?:No\.?|Nomor|ID)\s*(?:Transaksi|Referensi|Ref\.?)\D*?(\d{10,})[^\d\n]{0,8}(?:\s*\n\s*(\d{1,20})[^\d\n]{0,8}(?=\n|$))?/i);
  return match ? `${match[1]}${match[2] ?? ''}`.slice(0, 40) : null;
};

// Peringatan untuk pembeli saat memilih foto. Sengaja tidak pernah bilang "cocok",
// supaya tidak jadi alat mencoba-coba bukti palsu. Teks kosong = tidak ada yang perlu diingatkan.
export const buyerWarning = (text, total) => {
  const amounts = readAmounts(text);
  if (amounts.length === 0 && !/diterima|berhasil|sukses|success/i.test(text)) {
    return 'Foto ini tidak terbaca sebagai bukti bayar. Pastikan yang dipilih tangkapan layar pembayaran dan tulisannya jelas.';
  }
  if (!amounts.includes(total)) {
    return `Nominal ${rupiah(total)} tidak terbaca di foto ini. Pastikan ini bukti bayar untuk pesanan ini.`;
  }
  return '';
};

export const readProof = (text, { total, merchant }) => {
  const amounts = readAmounts(text);
  const hasStatus = /diterima|berhasil|sukses|success/i.test(text);
  const hasFailure = /gagal|dibatalkan|pending|failed/i.test(text);
  // nomor merchant boleh terpisah strip, spasi, atau ganti baris
  const digits = text.replace(/[\s-]/g, '');
  const hasMerchant = Boolean(
    (merchant?.number && digits.includes(merchant.number))
    || (merchant?.name && squash(text).includes(squash(merchant.name))),
  );
  const transactionRef = readTransactionRef(text);

  if (amounts.length === 0 && !hasStatus && !hasMerchant) {
    return { status: 'tidak-terbaca', problems: ['Teks bukti tidak dikenali'], transactionRef };
  }

  const problems = [];
  if (!amounts.includes(total)) problems.push(amountProblem(amounts, total));
  if (!hasStatus || hasFailure) problems.push('Status berhasil tidak terbaca');
  if (!hasMerchant) problems.push('Nama atau nomor toko tidak terbaca');

  return { status: problems.length === 0 ? 'cocok' : 'teliti', problems, transactionRef };
};
