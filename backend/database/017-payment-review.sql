-- Pemeriksaan bukti bayar: alasan penolakan dan penanda bukti yang dipakai ulang
alter table public.payments
  add column reject_reason text check (char_length(reject_reason) between 3 and 200),
  -- SHA-256 isi file bukti
  add column proof_hash text,
  -- No. Transaksi yang terbaca dari bukti, disimpan saat ditandai lunas
  add column transaction_ref text;

create index payments_proof_hash_idx on public.payments (proof_hash);
create index payments_transaction_ref_idx on public.payments (transaction_ref);

notify pgrst, 'reload schema';
