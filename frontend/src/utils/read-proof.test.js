import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buyerWarning, readProof, readTransactionRef } from './read-proof.js';

const merchant = { name: 'Warung Contoh, Sembako', number: '936009150000000001' };
// susunan meniru bukti asli, datanya karangan
const receipt = `Pembayaran Diterima
Rp 1.000
Ke Warung Contoh, Sembako
Nama Acguirer Dana
9360-0915-0000-0000-017
Nominal Transaksi Rp 1.000
Biaya Transaksi GRATIS
Jumlah Total Rp 1.000
No. Transaksi 20261216000000000000111 lu

22
Bagikan`;

test('bukti yang sesuai ditandai cocok', () => {
  const result = readProof(receipt, { total: 1000, merchant });
  assert.equal(result.status, 'cocok');
  assert.deepEqual(result.problems, []);
});

test('nomor transaksi yang terlipat disambung', () => {
  assert.equal(readTransactionRef(receipt), '2026121600000000000011122');
});

test('nominal kurang disebut selisihnya', () => {
  const result = readProof(receipt, { total: 15000, merchant });
  assert.equal(result.status, 'teliti');
  assert.deepEqual(result.problems, ['Nominal kurang Rp 14.000 (terbaca Rp 1.000)']);
});

test('nominal lebih disebut selisihnya', () => {
  assert.deepEqual(readProof(receipt, { total: 600, merchant }).problems, ['Nominal lebih Rp 400 (terbaca Rp 1.000)']);
});

test('bukti tanpa nominal', () => {
  const text = 'Pembayaran Berhasil Warung Contoh, Sembako';
  assert.deepEqual(readProof(text, { total: 1000, merchant }).problems, ['Nominal tidak terbaca']);
});

test('toko lain perlu diteliti', () => {
  const other = { name: 'Toko Lain', number: '936009159999999999' };
  assert.deepEqual(readProof(receipt, { total: 1000, merchant: other }).problems, ['Nama atau nomor toko tidak terbaca']);
});

test('nomor toko saja sudah cukup', () => {
  const renamed = { ...merchant, name: 'Nama Lama' };
  assert.equal(readProof(receipt, { total: 1000, merchant: renamed }).status, 'cocok');
});

test('transaksi gagal tidak dianggap cocok', () => {
  const failed = receipt.replace('Pembayaran Diterima', 'Pembayaran Gagal');
  assert.equal(readProof(failed, { total: 1000, merchant }).status, 'teliti');
});

test('nominal dengan ,00 tetap terbaca', () => {
  const text = 'Transfer Berhasil Rp150.000,00 Warung Contoh Sembako';
  assert.equal(readProof(text, { total: 150000, merchant }).status, 'cocok');
});

// susunan meniru bukti OVO, datanya karangan
test('bukti OVO terbaca, termasuk kode transaksinya', () => {
  const ovo = `Pembayaran Berhasil
Warung Contoh, Sembako
Total Transaksi Rp1.600
Kode Transaksi
00000000-1111-4222-8333-abcdefabcdef @)`;
  const result = readProof(ovo, { total: 1600, merchant });
  assert.equal(result.status, 'cocok');
  assert.equal(result.transactionRef, '00000000-1111-4222-8333-abcdefabcdef');
});

test('pembeli diingatkan kalau nominal tidak ada atau foto bukan bukti', () => {
  assert.equal(buyerWarning(receipt, 1000), '');
  assert.match(buyerWarning(receipt, 15000), /Nominal Rp 15\.000 tidak terbaca/);
  assert.match(buyerWarning('~ ;; kucing 12', 1000), /tidak terbaca sebagai bukti bayar/);
});

test('foto yang bukan bukti ditandai tidak terbaca', () => {
  assert.equal(readProof('~ ;; kucing 12', { total: 1000, merchant }).status, 'tidak-terbaca');
});
