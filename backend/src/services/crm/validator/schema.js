import { z } from 'zod';

const SOURCES = ['instagram', 'whatsapp', 'toko', 'website', 'lainnya'];
const STATUSES = ['baru', 'dihubungi', 'tertarik', 'jadi_pelanggan', 'tidak_tertarik'];
const CHANNELS = ['whatsapp', 'telepon', 'email', 'langsung', 'lainnya'];

// teks kosong berarti tidak diisi
const empty = z.literal('').transform(() => null);
const email = z.union([
  empty,
  z.string().trim().toLowerCase().max(100, 'Email maksimal 100 karakter').pipe(z.email('Format email tidak valid')),
], 'Format email tidak valid').nullable().optional();
// spasi, titik, strip, dan kurung dibuang; +62 ditulis 0, supaya nomor yang sama tersimpan sama
const cleanPhone = (value) => value.trim().replace(/[\s.()-]/g, '').replace(/^\+?62/, '0');
const phone = z.union([
  empty,
  z.string().transform(cleanPhone)
    .pipe(z.string().regex(/^\+?[0-9]{10,15}$/, 'Nomor telepon harus 10 sampai 15 angka')),
], 'Nomor telepon harus 10 sampai 15 angka').nullable().optional();

const fields = {
  name: z.string('Nama wajib diisi').trim()
    .min(3, 'Nama minimal 3 karakter')
    .max(50, 'Nama maksimal 50 karakter'),
  email,
  phone,
  source: z.enum(SOURCES, 'Pilih asal calon pelanggan'),
  status: z.enum(STATUSES, 'Status tidak valid'),
};

export const createLeadSchema = z.strictObject({ ...fields, status: fields.status.optional() })
  .refine((data) => data.email || data.phone, 'Isi email atau nomor telepon');

export const updateLeadSchema = z.strictObject(fields).partial()
  .refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');

export const createInteractionSchema = z.strictObject({
  leadId: z.uuid('Calon pelanggan tidak valid').optional(),
  userId: z.uuid('Pelanggan tidak valid').optional(),
  channel: z.enum(CHANNELS, 'Pilih cara menghubungi'),
  note: z.string('Catatan wajib diisi').trim()
    .min(3, 'Catatan minimal 3 karakter')
    .max(500, 'Catatan maksimal 500 karakter'),
}).refine((data) => Boolean(data.leadId) !== Boolean(data.userId), 'Pilih satu: calon pelanggan atau pelanggan');
