'use client';
/* eslint-disable @next/next/no-img-element -- demo photos come straight from the Unsplash CDN */

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Heart, Minus, Plus, RotateCcw, Search, ShoppingBag, Star, Truck, User, X } from 'lucide-react';
import { SiteShell, DemoNotice, input, label } from '@/components/sites/site-shell';
import { photo } from '@/lib/photos';
import { cn, fmt } from '@/lib/utils';

const CATS = [['all', 'All'], ['home', 'Home'], ['furniture', 'Furniture'], ['bags', 'Bags & accessories'], ['care', 'Self-care']] as const;
type Cat = (typeof CATS)[number][0];
const PRODUCTS = [
  { id: 'p1', name: 'Stoneware mug, 350 ml', maker: 'Khurja Clay Studio', cat: 'home', price: 549, mrp: 699, rating: 4.6, reviews: 312, img: '1514228742587-6b1558fcca3d' },
  { id: 'p2', name: 'Glazed cup and jar set', maker: 'Khurja Clay Studio', cat: 'home', price: 1299, mrp: 1599, rating: 4.8, reviews: 540, img: '1610701596007-11502861dcfa' },
  { id: 'p3', name: 'Soy wax candle, vetiver', maker: 'Lamplight Co.', cat: 'home', price: 649, mrp: 799, rating: 4.7, reviews: 211, img: '1603006905003-be475563bc59' },
  { id: 'p4', name: 'Succulent in a white planter', maker: 'Greenroom Nursery', cat: 'home', price: 450, mrp: 550, rating: 4.3, reviews: 74, img: '1485955900006-10f4d324d411' },
  { id: 'p5', name: 'Matte stoneware vases, set of 3', maker: 'Khurja Clay Studio', cat: 'home', price: 1899, mrp: 2399, rating: 4.5, reviews: 96, img: '1565193566173-7a0ee3dbe261' },
  { id: 'p6', name: 'Moulded lounge chair', maker: 'Teakline', cat: 'furniture', price: 8499, mrp: 10999, rating: 4.4, reviews: 61, img: '1580480055273-228ff5388ef8' },
  { id: 'p7', name: 'Velvet three-seater sofa', maker: 'Teakline', cat: 'furniture', price: 42999, mrp: 52999, rating: 4.6, reviews: 388, img: '1555041469-a586c61ea9bc' },
  { id: 'p8', name: 'Washed linen cushion', maker: 'Loom & Thread', cat: 'home', price: 899, mrp: 1199, rating: 4.5, reviews: 158, img: '1584100936595-c0654b55a2e2' },
  { id: 'p9', name: 'Canvas everyday backpack', maker: 'Field Goods', cat: 'bags', price: 2499, mrp: 2999, rating: 4.7, reviews: 266, img: '1553062407-98eeb64c6a62' },
  { id: 'p10', name: 'Leather rucksack, tan', maker: 'Field Goods', cat: 'bags', price: 5499, mrp: 6999, rating: 4.8, reviews: 1021, img: '1622560480605-d83c853bc5c3' },
  { id: 'p11', name: 'Suede derby shoes', maker: 'Cobbler Lane', cat: 'bags', price: 3999, mrp: 4999, rating: 4.2, reviews: 44, img: '1560343090-f0409e92791a' },
  { id: 'p12', name: 'Cold-pressed face oil, 30 ml', maker: 'Ayu Botanics', cat: 'care', price: 899, mrp: 1099, rating: 4.4, reviews: 128, img: '1608571423902-eed4a5ad8108' },
] as const;
type Product = (typeof PRODUCTS)[number];
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p])) as Record<string, Product>;

export default function TinyShopPage() {
  const [cat, setCat] = useState<Cat>('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'popular' | 'low' | 'high'>('popular');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => { if (!added) return; const t = setTimeout(() => setAdded(null), 1600); return () => clearTimeout(t); }, [added]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const l = PRODUCTS.filter((p) => (cat === 'all' || p.cat === cat) && (!term || p.name.toLowerCase().includes(term) || p.maker.toLowerCase().includes(term)));
    return sort === 'popular' ? l.slice().sort((a, b) => b.reviews - a.reviews) : l.slice().sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price));
  }, [cat, q, sort]);
  const lines = Object.entries(cart).filter(([, n]) => n > 0).map(([id, qty]) => ({ p: byId[id], qty }));
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 79;

  function add(id: string) { setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 })); setStep('cart'); setAdded(id); }
  function change(id: string, d: number) { setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + d) })); }
  function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !address) return;
    setOrderRef('TS-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000));
    setStep('done');
    setCart({});
  }

  return (
    <SiteShell siteId="tinyshop" brand="TinyShop" className="bg-[#faf7f2] font-shop text-[#1d1a16]">
      <div className="bg-[#1d1a16] px-4 py-2 text-center text-xs text-[#efe8dc]">Free delivery on orders over ₹999 · Easy 7-day returns</div>
      <header className="sticky top-0 z-30 border-b border-[#e7dfd2] bg-[#faf7f2]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 md:gap-8">
          <a href="#top" className="text-2xl font-bold tracking-tight">tiny<span className="text-[#b5502f]">shop</span></a>
          <nav className="hidden gap-6 text-sm font-medium md:flex">{CATS.slice(1, 4).map(([id, n]) => <button key={id} type="button" onClick={() => { setCat(id); document.getElementById('shop')?.scrollIntoView(); }} className="hover:text-[#b5502f]">{n}</button>)}</nav>
          <label className="relative ml-auto hidden w-64 sm:block">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8176]" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setCat('all'); }} placeholder="Search mugs, bags, candles" className="h-10 w-full rounded-full border border-[#e0d6c6] bg-white pl-9 pr-3 text-sm placeholder:text-[#a39a8d] focus:border-[#b5502f] focus:outline-none" />
          </label>
          <div className="ml-auto flex items-center gap-1 sm:ml-0">
            <button type="button" aria-label="Account" className="grid h-10 w-10 place-items-center rounded-full hover:bg-[#efe8dc]"><User className="h-5 w-5" strokeWidth={1.75} /></button>
            <button type="button" onClick={() => setOpen(true)} aria-label={`Cart, ${count} items`} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-[#efe8dc]">
              <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
              {count > 0 && <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#b5502f] px-1 text-[11px] font-bold text-white">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto grid max-w-6xl gap-4 px-5 pt-6 md:grid-cols-[2fr_1fr]">
          <div className="relative overflow-hidden rounded-2xl">
            <img src={photo('1586023492125-27b2c045efd7', 1300, 820)} alt="A sunlit living room with a yellow armchair" className="h-[380px] w-full object-cover md:h-[480px]" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 max-w-md p-7 text-white md:p-10">
              <p className="text-sm font-medium text-white/85">Festive edit · up to 30% off</p>
              <h1 className="mt-2 text-balance text-4xl font-bold leading-[1.05] tracking-tight md:text-5xl">Small-batch things for a warmer home.</h1>
              <a href="#shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#1d1a16] hover:bg-[#efe8dc]">Shop the edit <ArrowRight className="h-4 w-4" /></a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
            {[['Ceramics', 'home', '1610701596007-11502861dcfa'], ['Bags', 'bags', '1622560480605-d83c853bc5c3']].map(([t, c, img]) => (
              <button key={t} type="button" onClick={() => { setCat(c as Cat); document.getElementById('shop')?.scrollIntoView(); }} className="group relative overflow-hidden rounded-2xl text-left">
                <img src={photo(img, 600, 460)} alt="" className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] md:h-[232px]" />
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold">{t}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-5 py-8 text-sm sm:grid-cols-3">
          {[[Truck, 'Free delivery over ₹999', 'Delivered in 3 to 5 days across India'], [RotateCcw, '7-day returns', 'Free pickup from your door'], [Heart, 'Made by small makers', '120 independent studios and workshops']].map(([I, t, d]) => {
            const Icon = I as typeof Truck;
            return <div key={String(t)} className="flex items-center gap-3"><Icon className="h-5 w-5 shrink-0 text-[#b5502f]" strokeWidth={1.75} /><div><div className="font-semibold">{String(t)}</div><div className="text-[#6f675c]">{String(d)}</div></div></div>;
          })}
        </section>

        <section id="shop" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e7dfd2] pt-8">
            <h2 className="text-2xl font-bold tracking-tight">{q ? `Results for “${q}”` : CATS.find(([id]) => id === cat)?.[1] === 'All' ? 'Bestsellers' : CATS.find(([id]) => id === cat)?.[1]}</h2>
            <label className="flex items-center gap-2 text-sm text-[#6f675c]">Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="rounded-full border border-[#e0d6c6] bg-white px-3 py-1.5 text-sm text-[#1d1a16]"><option value="popular">Most popular</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
            </label>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">{CATS.map(([id, n]) => <button key={id} type="button" onClick={() => setCat(id)} className={cn('shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition-colors', cat === id ? 'bg-[#1d1a16] text-white ring-[#1d1a16]' : 'bg-white ring-[#e0d6c6] hover:ring-[#1d1a16]')}>{n}</button>)}</div>

          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
            {list.map((p) => {
              const off = Math.round(100 * (1 - p.price / p.mrp));
              return (
                <article key={p.id} className="group">
                  <div className="relative overflow-hidden rounded-xl bg-[#efe8dc]">
                    <img src={photo(p.img, 520, 620)} alt={p.name} loading="lazy" className="aspect-[5/6] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#b5502f]">−{off}%</span>
                    <button type="button" onClick={() => add(p.id)} className={cn('absolute inset-x-2.5 bottom-2.5 rounded-full py-2.5 text-sm font-semibold transition md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100', added === p.id ? 'bg-emerald-700 text-white md:translate-y-0 md:opacity-100' : 'bg-[#1d1a16] text-white')}>
                      {added === p.id ? <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4" />Added</span> : 'Add to bag'}
                    </button>
                  </div>
                  <div className="mt-3 text-xs text-[#6f675c]">{p.maker}</div>
                  <h3 className="mt-0.5 text-[15px] font-medium leading-snug">{p.name}</h3>
                  <div className="mt-1.5 flex items-baseline gap-2"><span className="font-bold">{fmt.inr(p.price)}</span><span className="text-xs text-[#8a8176] line-through">{fmt.inr(p.mrp)}</span></div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-[#6f675c]"><Star className="h-3.5 w-3.5 fill-[#d79a2b] text-[#d79a2b]" />{p.rating} ({p.reviews.toLocaleString('en-IN')})</div>
                </article>
              );
            })}
          </div>
          {!list.length && (
            <div className="mt-6 rounded-xl border border-dashed border-[#e0d6c6] px-6 py-12 text-center">
              <p className="font-semibold">Nothing matches “{q}”</p>
              <p className="mt-1 text-sm text-[#6f675c]">Try a shorter word, or browse all products.</p>
              <button type="button" onClick={() => { setQ(''); setCat('all'); }} className="mt-4 rounded-full bg-[#1d1a16] px-4 py-2 text-sm font-semibold text-white">Show all products</button>
            </div>
          )}
        </section>

        <section className="bg-[#efe8dc]">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-14 md:grid-cols-2">
            <img src={photo('1513519245088-0e12902e5a38', 900, 640)} alt="" loading="lazy" className="aspect-[7/5] w-full rounded-2xl object-cover" />
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Every piece has a maker</h2>
              <p className="mt-3 max-w-md leading-relaxed text-[#4f483f]">We work directly with 120 small studios, from potters in Khurja to weavers in Bhagalpur. Each product page tells you who made it and where.</p>
              <a href="#shop" className="mt-6 inline-flex items-center gap-2 font-semibold text-[#b5502f] hover:underline">Meet the makers <ArrowRight className="h-4 w-4" /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e7dfd2]">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><div className="text-xl font-bold">tiny<span className="text-[#b5502f]">shop</span></div><p className="mt-2 text-[#6f675c]">care@tinyshop.example<br />1800 123 4567, 9 am to 9 pm</p></div>
          {[['Shop', ['New in', 'Bestsellers', 'Gift cards', 'Sale']], ['Help', ['Track your order', 'Returns', 'Shipping', 'FAQs']], ['TinyShop', ['Our makers', 'Sell with us', 'Careers', 'Privacy']]].map(([h, ls]) => (
            <div key={String(h)}><h3 className="mb-3 font-semibold">{String(h)}</h3><ul className="space-y-2 text-[#6f675c]">{(ls as string[]).map((l) => <li key={l}><a href="#top" className="hover:text-[#1d1a16]">{l}</a></li>)}</ul></div>
          ))}
        </div>
        <DemoNotice brand="TinyShop" />
      </footer>

      <div className={cn('fixed inset-0 z-50 transition', open ? 'visible' : 'invisible')} aria-hidden={!open}>
        <div className={cn('absolute inset-0 bg-black/40 transition-opacity', open ? 'opacity-100' : 'opacity-0')} onClick={() => setOpen(false)} />
        <aside role="dialog" aria-label="Your bag" className={cn('absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-[#faf7f2] shadow-2xl transition-transform duration-300', open ? 'translate-x-0' : 'translate-x-full')}>
          <div className="flex items-center justify-between border-b border-[#e7dfd2] px-5 py-4"><h2 className="text-lg font-bold">{step === 'checkout' ? 'Delivery details' : 'Your bag'}</h2><button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-[#efe8dc]"><X className="h-5 w-5" /></button></div>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {step === 'done' ? (
              <div className="py-10 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Check className="h-6 w-6" /></span>
                <h3 className="mt-4 text-lg font-bold">Thank you, {name}</h3>
                <p className="mt-1 text-sm text-[#6f675c]">Order <span className="font-mono font-semibold text-[#1d1a16]">{orderRef}</span> is confirmed and will reach {address} in 3 to 5 days.</p>
                <button type="button" onClick={() => { setStep('cart'); setOpen(false); }} className="mt-6 rounded-full bg-[#1d1a16] px-5 py-2.5 text-sm font-semibold text-white">Continue shopping</button>
              </div>
            ) : !lines.length ? (
              <div className="py-12 text-center">
                <ShoppingBag className="mx-auto h-8 w-8 text-[#a39a8d]" strokeWidth={1.5} />
                <p className="mt-3 font-semibold">Your bag is empty</p>
                <p className="mt-1 text-sm text-[#6f675c]">Bestsellers ship free over ₹999.</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-5 rounded-full bg-[#1d1a16] px-5 py-2.5 text-sm font-semibold text-white">Start shopping</button>
              </div>
            ) : step === 'cart' ? (
              <ul className="divide-y divide-[#e7dfd2]">
                {lines.map(({ p, qty }) => (
                  <li key={p.id} className="flex gap-3 py-3">
                    <img src={photo(p.img, 160, 190)} alt="" className="h-20 w-[68px] rounded-md object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{p.name}</div>
                      <div className="text-xs text-[#6f675c]">{p.maker}</div>
                      <div className="mt-2 inline-flex items-center rounded-full ring-1 ring-[#e0d6c6]">
                        <button type="button" onClick={() => change(p.id, -1)} aria-label="Remove one" className="grid h-7 w-7 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
                        <button type="button" onClick={() => change(p.id, 1)} aria-label="Add one" className="grid h-7 w-7 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold tabular-nums">{fmt.inr(p.price * qty)}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <form id="checkout" onSubmit={placeOrder} className="space-y-4">
                <div><label htmlFor="ts-name" className={label}>Full name</label><input id="ts-name" className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" required /></div>
                <div><label htmlFor="ts-addr" className={label}>Delivery address</label><textarea id="ts-addr" className={input} rows={3} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House number, street, city, PIN code" autoComplete="off" required /></div>
                <div><label htmlFor="ts-pay" className={label}>Payment</label><select id="ts-pay" className={input}><option>Cash on delivery</option><option>UPI on delivery</option></select></div>
                <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">Demo store: no payment is taken and nothing is shipped.</p>
              </form>
            )}
          </div>
          {lines.length > 0 && step !== 'done' && (
            <div className="border-t border-[#e7dfd2] px-5 py-4">
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between"><dt className="text-[#6f675c]">Subtotal</dt><dd className="tabular-nums">{fmt.inr(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-[#6f675c]">Delivery</dt><dd>{shipping ? fmt.inr(shipping) : 'Free'}</dd></div>
                <div className="flex justify-between pt-1 text-base font-bold"><dt>Total</dt><dd className="tabular-nums">{fmt.inr(subtotal + shipping)}</dd></div>
              </dl>
              {step === 'cart' ? (
                <button type="button" onClick={() => setStep('checkout')} className="mt-4 w-full rounded-full bg-[#b5502f] py-3 text-sm font-semibold text-white hover:bg-[#9d4326]">Checkout</button>
              ) : (
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => setStep('cart')} className="rounded-full px-4 py-3 text-sm font-semibold ring-1 ring-[#e0d6c6]">Back</button>
                  <button type="submit" form="checkout" className="flex-1 rounded-full bg-[#b5502f] py-3 text-sm font-semibold text-white hover:bg-[#9d4326]">Place order · {fmt.inr(subtotal + shipping)}</button>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </SiteShell>
  );
}
