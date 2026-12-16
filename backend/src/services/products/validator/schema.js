import { z } from 'zod';

const product = z.strictObject({
  categoryId: z.uuid('Kategori tidak valid'),
  name: z.string('Nama produk wajib diisi').trim()
    .min(3, 'Nama produk minimal 3 karakter')
    .max(120, 'Nama produk maksimal 120 karakter'),
  description: z.string('Deskripsi wajib diisi').trim()
    .min(10, 'Deskripsi minimal 10 karakter')
    .max(2000, 'Deskripsi maksimal 2000 karakter'),
  price: z.int('Harga harus bilangan bulat')
    .min(1000, 'Harga minimal Rp1.000')
    .max(100_000_000, 'Harga maksimal Rp100.000.000'),
  gender: z.enum(['pria', 'wanita', 'unisex'], 'Gender harus pria, wanita, atau unisex'),
  showOnRail: z.boolean().optional(),
});

// isActive boleh dikirim saat membuat: produk baru bisa disimpan tersembunyi dulu
// sampai warna, ukuran, dan fotonya lengkap
export const createProductSchema = product.extend({ isActive: z.boolean().optional() });

export const updateProductSchema = product.partial()
  .extend({ isActive: z.boolean().optional() })
  .refine((data) => Object.keys(data).length > 0, 'Tidak ada data yang diubah');

export const createVariantSchema = z.strictObject({
  sku: z.string('SKU wajib diisi').trim().toUpperCase()
    .min(3, 'SKU minimal 3 karakter')
    .max(40, 'SKU maksimal 40 karakter')
    .regex(/^[A-Z0-9-]+$/, 'SKU hanya boleh huruf, angka, dan -'),
  size: z.string('Ukuran wajib diisi').trim().min(1, 'Ukuran wajib diisi').max(10),
  color: z.string('Warna wajib diisi').trim().min(3, 'Warna minimal 3 karakter').max(30),
  stock: z.int('Stok harus bilangan bulat').min(0, 'Stok tidak boleh minus').max(100_000),
  minStock: z.int().min(0).max(100_000).optional(),
});


export const createImageSchema = z.strictObject({
  color: z.string('Warna wajib diisi').trim().min(3, 'Warna minimal 3 karakter').max(30),
  view: z.enum(['depan', 'serong', 'belakang'], 'Sisi harus depan, serong, atau belakang'),
});
