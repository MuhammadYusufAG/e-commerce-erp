// Kerangka abu-abu berkedip selama data dimuat. Bentuknya meniru halaman aslinya
// supaya isi tidak "melompat" saat datanya datang.
const pulse = 'bg-[#E4E4E4] motion-safe:animate-pulse';
const line = `${pulse} rounded-full`;

function Loading({ label, className, children }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

// Katalog: judul, tombol kategori, lalu kartu produk
export function CatalogSkeleton() {
  return (
    <Loading label="Memuat produk...">
      <div className={`h-9 w-32 ${line}`} />
      <div className="mt-4 flex flex-wrap gap-2">
        {[1, 2, 3, 4].map((n) => <div key={n} className={`h-9 w-20 ${line}`} />)}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="rounded-3xl bg-white p-3">
            <div className={`aspect-[4/5] rounded-2xl ${pulse}`} />
            <div className={`mt-3 h-4 w-2/3 ${line}`} />
            <div className={`mt-2 h-4 w-1/3 ${line}`} />
          </div>
        ))}
      </div>
    </Loading>
  );
}

// Detail produk: foto besar di kiri, info dan pilihan di kanan
export function ProductSkeleton() {
  return (
    <Loading label="Memuat produk...">
      <div className={`h-4 w-20 ${line}`} />
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className={`aspect-[4/5] rounded-3xl ${pulse}`} />
        <div className="space-y-4">
          <div className={`h-9 w-3/4 ${line}`} />
          <div className={`h-6 w-1/3 ${line}`} />
          <div className={`h-3 w-full ${line}`} />
          <div className={`h-3 w-5/6 ${line}`} />
          <div className="flex gap-2 pt-2">
            {[1, 2, 3, 4].map((n) => <div key={n} className={`h-10 w-14 ${line}`} />)}
          </div>
          <div className={`h-12 w-full ${line}`} />
        </div>
      </div>
    </Loading>
  );
}

// Kartu form (Masuk dan Daftar)
export function FormSkeleton({ fields = 2 }) {
  return (
    <Loading label="Memuat..." className="mx-auto max-w-sm rounded-3xl bg-white p-6">
      <div className={`h-7 w-28 ${line}`} />
      {Array.from({ length: fields }, (unused, n) => (
        <div key={n} className="mt-4">
          <div className={`h-3 w-16 ${line}`} />
          <div className={`mt-2 h-10 rounded-xl ${pulse}`} />
        </div>
      ))}
      <div className={`mt-6 h-11 ${line}`} />
    </Loading>
  );
}

// Halaman admin selagi sesi login dipulihkan: menu samping + kartu
export function AdminSkeleton() {
  return (
    <Loading label="Memuat halaman admin..." className="min-h-screen bg-[#F6F6FA] md:flex">
      <div className="space-y-3 bg-white p-4 md:m-3 md:w-56 md:rounded-3xl">
        <div className={`h-6 w-32 ${line}`} />
        {[1, 2, 3, 4].map((n) => <div key={n} className={`h-9 rounded-xl ${pulse}`} />)}
      </div>
      <div className="flex-1 p-4 md:p-6">
        <div className={`h-8 w-40 ${line}`} />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => <div key={n} className="h-32 rounded-3xl bg-white motion-safe:animate-pulse" />)}
        </div>
        <div className="mt-4 h-64 rounded-3xl bg-white motion-safe:animate-pulse" />
      </div>
    </Loading>
  );
}
