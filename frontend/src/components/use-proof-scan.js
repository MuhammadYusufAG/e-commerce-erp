import { useEffect, useState } from 'react';
import { createOcrWorker } from '../utils/ocr.js';

// teks hasil baca disimpan selama aplikasi terbuka, supaya foto yang sama tidak dibaca ulang
const cache = new Map();

// bagian depan tautan tetap sama untuk satu file; tandatangan di belakangnya berubah
export const proofKey = (payment) => payment.proofUrl?.split('?')[0] ?? payment.id;

const download = (url) => fetch(url)
  .then((res) => (res.ok ? res.blob() : null))
  .catch(() => null);

// Membaca foto bukti satu per satu di browser.
// Hasil: { [kunci]: teks }, teks null berarti gagal dibaca, belum ada berarti masih antre.
export default function useProofScan(payments) {
  const [texts, setTexts] = useState(() => Object.fromEntries(cache));

  useEffect(() => {
    const todo = (payments ?? []).filter((payment) => !cache.has(proofKey(payment)));
    if (todo.length === 0) return undefined;

    let isCancelled = false;
    let worker = null;
    const save = (key, text) => {
      if (isCancelled) return;
      if (text !== null) cache.set(key, text);
      setTexts((current) => ({ ...current, [key]: text }));
    };

    const scan = async () => {
      // semua foto diambil dulu, karena tautannya hanya berlaku 5 menit
      const images = await Promise.all(todo.map((payment) => download(payment.proofUrl)));
      worker = await createOcrWorker();

      await todo.reduce((queue, payment, index) => queue.then(async () => {
        if (isCancelled) return;
        const key = proofKey(payment);
        try {
          if (!images[index]) throw new Error('foto tidak bisa diambil');
          const { data } = await worker.recognize(images[index]);
          save(key, data.text);
        } catch {
          save(key, null);
        }
      }), Promise.resolve());
    };

    scan()
      .catch(() => todo.forEach((payment) => save(proofKey(payment), null)))
      .finally(() => worker?.terminate());

    return () => {
      isCancelled = true;
      worker?.terminate();
    };
  }, [payments]);

  return texts;
}
