import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api/client.js';
import Price from '../../components/Price.jsx';
import { useAuth } from '../../auth/auth-context.js';
import { ProductSkeleton } from '../../components/Skeleton.jsx';

const VIEW_ORDER = ['depan', 'serong', 'belakang'];
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetail() {
  // slug diambil dari alamat, contoh /produk/kaos-polos -> "kaos-polos"
  const { slug } = useParams();
  // Hasil pengambilan disimpan bersama slug-nya
  const [result, setResult] = useState({ slug: null, product: null, error: '' });
  const [colorChoice, setColorChoice] = useState('');
  const [viewChoice, setViewChoice] = useState('depan');
  const [sizeChoice, setSizeChoice] = useState('');
  const [qty, setQty] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [notice, setNotice] = useState(null);
  const [cartItems, setCartItems] = useState([]); // isi keranjang, untuk tahu yang sudah dimasukkan
  const { user, authApi } = useAuth();

  // Ambil keranjang kalau sudah login, supaya jumlah yang ditawarkan tidak melebihi sisa stok
  useEffect(() => {
    if (!user) return;
    let ignore = false;
    authApi('/carts')
      .then((data) => {
        if (!ignore) setCartItems(data.items);
      })
      .catch(() => {
        // keranjang gagal dimuat: server tetap memeriksa stok saat menambah
      });
    return () => {
      ignore = true;
    };
  }, [user, authApi]);

  useEffect(() => {
    let ignore = false; // abaikan jawaban lama kalau slug sudah berganti
    api(`/products/${slug}`)
      .then((data) => {
        if (!ignore) setResult({ slug, product: data.product, error: '' });
      })
      .catch((err) => {
        if (!ignore) setResult({ slug, product: null, error: err.message });
      });
    return () => {
      ignore = true;
    };
  }, [slug]);

  const { product, error } = result;
  // Masih memuat kalau hasil yang tersimpan bukan milik slug sekarang
  const isLoading = result.slug !== slug;

  if (isLoading) return <ProductSkeleton />;
  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>
        <Link to="/katalog" className="mt-2 inline-block text-accent">← Kembali ke katalog</Link>
      </div>
    );
  }

  // Daftar warna diambil dari varian, tanpa duplikat
  const colors = [...new Set(product.variants.map((variant) => variant.color))];
  const color = colors.includes(colorChoice) ? colorChoice : colors[0];
  // Foto warna terpilih, diurutkan depan, serong, belakang
  const photos = product.images
    .filter((image) => image.color?.toLowerCase() === color?.toLowerCase())
    .sort((a, b) => VIEW_ORDER.indexOf(a.view) - VIEW_ORDER.indexOf(b.view));
  const photo = photos.find((image) => image.view === viewChoice) ?? photos[0];
  // Varian (ukuran) untuk warna terpilih, diurutkan XS sampai XXL
  const sizes = product.variants
    .filter((item) => item.color === color)
    .sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size));
  // Pakai ukuran pilihan pengguna kalau stoknya ada; kalau tidak, ukuran pertama yang masih ada stok
  const variant = sizes.find((item) => item.size === sizeChoice && item.stock > 0)
    ?? sizes.find((item) => item.stock > 0);
  // Jumlah varian ini yang sudah ada di keranjang
  const inCart = user
    ? (cartItems.find((item) => item.variant.id === variant?.id)?.qty ?? 0)
    : 0;
  // Yang masih bisa ditambahkan = stok dikurangi isi keranjang
  const available = variant ? Math.max(0, variant.stock - inCart) : 0;
  const amount = Math.max(1, Math.min(qty, available));

  let buttonLabel = 'Tambah ke keranjang';
  if (isAdding) buttonLabel = 'Menambahkan...';
  else if (variant && available === 0) buttonLabel = 'Semua stok sudah di keranjang';

  const handleAddToCart = async () => {
    setIsAdding(true);
    setNotice(null);
    try {
      await authApi('/carts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId: variant.id, qty: amount }),
      });
      setNotice({ ok: true, text: `${product.name} (${color}, ${variant.size}) masuk keranjang` });
      setQty(1);
      // Perbarui isi keranjang supaya sisa yang bisa ditambah ikut berkurang
      setCartItems((await authApi('/carts')).items);
    } catch (err) {
      setNotice({ ok: false, text: err.message });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <article>
      <Link to="/katalog" className="text-sm text-[#6B6B6B] hover:text-accent">← Katalog</Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        {/* Kiri: foto besar + thumbnail tampak */}
        <div>
          <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl bg-white">
            {photo
              ? <img src={photo.url} alt={`${product.name} ${color}, tampak ${photo.view}`} className="h-full w-full object-contain" />
              : <span className="text-sm text-[#6B6B6B]">Belum ada foto</span>}
          </div>

          {photos.length > 1 && (
            <div className="mt-3 flex gap-2">
              {photos.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  aria-pressed={image.id === photo.id}
                  aria-label={`Tampak ${image.view}`}
                  onClick={() => setViewChoice(image.view)}
                  className="size-16 overflow-hidden rounded-xl border-2 border-transparent bg-white aria-pressed:border-accent"
                >
                  <img src={image.url} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Kanan: info produk + pilihan warna */}
        <div>
          <p className="text-xs tracking-widest text-[#6B6B6B] uppercase">{product.category?.name}</p>
          <h1 className="mt-1 text-3xl font-semibold">{product.name}</h1>
          <div className="mt-2">
            <Price price={product.price} finalPrice={product.final_price} className="text-2xl font-semibold text-accent" />
          </div>

          <p className="mt-6 mb-2 text-xs text-[#6B6B6B]">Warna: {color}</p>
          <div role="group" aria-label="Pilih warna" className="flex flex-wrap gap-2">
            {colors.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === color}
                onClick={() => setColorChoice(item)}
                className="rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
              >
                {item}
              </button>
            ))}
          </div>

          <p className="mt-6 mb-2 text-xs text-[#6B6B6B]">Ukuran</p>
          <div role="group" aria-label="Pilih ukuran" className="flex flex-wrap gap-2">
            {sizes.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={item.stock === 0}
                aria-pressed={item.id === variant?.id}
                onClick={() => setSizeChoice(item.size)}
                className="size-11 rounded-full border border-[#EDEDED] bg-white text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white disabled:cursor-not-allowed disabled:text-[#BDBDBD] disabled:line-through"
              >
                {item.size}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-[#6B6B6B]">
            {variant ? `Stok tersisa ${variant.stock}` : 'Stok warna ini habis'}
            {inCart > 0 && ` · di keranjangmu ${inCart}, bisa tambah ${available} lagi`}
          </p>

          <p className="mt-6 mb-2 text-xs text-[#6B6B6B]">Jumlah</p>
          <div className="inline-flex items-center rounded-full border border-[#EDEDED] bg-white">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              disabled={amount <= 1}
              onClick={() => setQty(amount - 1)}
              className="size-10 text-lg disabled:text-[#BDBDBD]"
            >
              −
            </button>
            <span className="w-8 text-center text-sm">{amount}</span>
            <button
              type="button"
              aria-label="Tambah jumlah"
              disabled={amount >= available}
              onClick={() => setQty(amount + 1)}
              className="size-10 text-lg disabled:text-[#BDBDBD]"
            >
              +
            </button>
          </div>

          {user ? (
            <button
              type="button"
              disabled={available === 0 || isAdding}
              onClick={handleAddToCart}
              className="mt-6 w-full rounded-full bg-accent py-3 text-sm font-medium text-white disabled:opacity-50"
            >
              {buttonLabel}
            </button>
          ) : (
            <Link to="/masuk" className="mt-6 block w-full rounded-full bg-accent py-3 text-center text-sm font-medium text-white">
              Masuk untuk belanja
            </Link>
          )}

          {notice && (
            <p role="status" className={`mt-2 text-center text-xs ${notice.ok ? 'text-accent' : 'text-red-600'}`}>
              {notice.text}
              {notice.ok && <> · <Link to="/keranjang" className="font-medium underline">Lihat keranjang</Link></>}
            </p>
          )}

          <p className="mt-6 max-w-prose leading-relaxed text-[#6B6B6B]">{product.description}</p>
        </div>
      </div>
    </article>
  );
}
