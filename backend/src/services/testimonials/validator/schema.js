import { z } from 'zod';

export const saveTestimonialSchema = z.strictObject({
  rating: z.number('Pilih jumlah bintang').int('Pilih jumlah bintang').min(1, 'Pilih jumlah bintang').max(5, 'Bintang maksimal 5'),
  content: z.string('Ulasan wajib diisi').trim()
    .min(10, 'Ulasan minimal 10 karakter')
    .max(500, 'Ulasan maksimal 500 karakter'),
});

export const publishTestimonialSchema = z.strictObject({
  isPublished: z.boolean('isPublished harus true atau false'),
});
