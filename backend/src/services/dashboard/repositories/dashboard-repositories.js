import supabase from '../../../utils/supabase.js';

const DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

// tanggal kalender Jakarta (YYYY-MM-DD) dari waktu UTC
const jakartaDate = (value) => new Date(new Date(value).getTime() + JAKARTA_OFFSET_MS)
  .toISOString().slice(0, 10);

const shiftDate = (date, days) => new Date(new Date(`${date}T00:00:00Z`).getTime() + days * DAY_MS)
  .toISOString().slice(0, 10);

const check = ({ data, error }) => {
  if (error) throw error;
  return data;
};

const PAID = ['diproses', 'dikirim', 'selesai'];

class DashboardRepository {
  async getDashboard() {
    const today = jakartaDate(Date.now());
    const start = shiftDate(today, -(DAYS - 1)); // 30 hari, termasuk hari ini
    const previousStart = shiftDate(start, -DAYS);

    const [entries, orders, pendingPayments, variants] = await Promise.all([
      supabase.from('finance_entries').select('amount, entry_date')
        .eq('type', 'pemasukan').gte('entry_date', previousStart),
      supabase.from('orders')
        .select(`status, total, created_at,
          payment:payments(method),
          items:order_items(product_name, price, qty,
            variant:product_variants(product:products(category:categories(name))))`)
        .gte('created_at', `${previousStart}T00:00:00+07:00`),
      supabase.from('payments').select('id', { count: 'exact', head: true }).eq('status', 'diperiksa'),
      supabase.from('product_variants').select('stock, min_stock'),
    ]).then(([a, b, c, d]) => [check(a), check(b), c, check(d)]);
    if (pendingPayments.error) throw pendingPayments.error;

    // pendapatan harian 30 hari terakhir dan 30 hari sebelumnya (dari pembayaran lunas)
    const daily = Array.from({ length: DAYS }, (_, index) => ({ date: shiftDate(start, index), amount: 0, previous: 0 }));
    entries.forEach((entry) => {
      const index = Math.round((new Date(entry.entry_date) - new Date(start)) / DAY_MS);
      if (index >= 0 && index < DAYS) daily[index].amount += entry.amount;
      else if (index < 0 && index >= -DAYS) daily[index + DAYS].previous += entry.amount;
    });
    const revenue = daily.reduce((total, day) => total + day.amount, 0);
    const previousRevenue = daily.reduce((total, day) => total + day.previous, 0);

    const current = orders.filter((order) => jakartaDate(order.created_at) >= start);
    const previousCount = orders.length - current.length;
    const countOf = (statuses) => current.filter((order) => statuses.includes(order.status)).length;

    // penjualan per kategori dan produk terlaris, dari pesanan yang sudah dibayar
    const byCategory = new Map();
    const byProduct = new Map();
    current.filter((order) => PAID.includes(order.status)).forEach((order) => {
      order.items.forEach((item) => {
        const name = item.variant?.product?.category?.name ?? 'Lainnya';
        byCategory.set(name, (byCategory.get(name) ?? 0) + item.price * item.qty);
        const product = byProduct.get(item.product_name) ?? { name: item.product_name, qty: 0, amount: 0 };
        product.qty += item.qty;
        product.amount += item.price * item.qty;
        byProduct.set(item.product_name, product);
      });
    });

    const paymentMix = ['qris', 'cod'].map((method) => {
      const list = current.filter((order) => order.payment?.method === method && order.status !== 'dibatalkan');
      return { method, count: list.length, amount: list.reduce((total, order) => total + order.total, 0) };
    });

    return {
      period: { start, end: today, days: DAYS },
      revenue: { total: revenue, previous: previousRevenue, daily },
      orders: { total: current.length, previous: previousCount },
      todo: {
        pendingPayments: pendingPayments.count ?? 0,
        toShip: countOf(['diproses']),
        lowStock: variants.filter((variant) => variant.stock > 0 && variant.stock <= variant.min_stock).length,
        outOfStock: variants.filter((variant) => variant.stock === 0).length,
      },
      funnel: [
        { key: 'dibuat', count: current.length },
        { key: 'dibayar', count: countOf(PAID) },
        { key: 'dikirim', count: countOf(['dikirim', 'selesai']) },
        { key: 'selesai', count: countOf(['selesai']) },
      ],
      rates: {
        completed: current.length ? countOf(['selesai']) / current.length : 0,
        cancelled: current.length ? countOf(['dibatalkan']) / current.length : 0,
        cancelledCount: countOf(['dibatalkan']),
      },
      categories: [...byCategory].map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount),
      topProducts: [...byProduct.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
      paymentMix,
    };
  }
}

export default DashboardRepository;
