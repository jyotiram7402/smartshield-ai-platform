'use client';
/* eslint-disable @next/next/no-img-element -- demo photos come straight from the Unsplash CDN */

import { useState } from 'react';
import { ArrowLeft, BadgeCheck, CalendarDays, Check, MapPin, Search, Users } from 'lucide-react';
import { SiteShell, DemoNotice, input, label } from '@/components/sites/site-shell';
import { photo } from '@/lib/photos';
import { cn, fmt } from '@/lib/utils';

const CITIES = [
  { name: 'Pune', img: '1596394516093-501ba68a0ba6' },
  { name: 'Mumbai', img: '1615460549969-36fa19521a4f' },
  { name: 'Goa', img: '1507525428034-b723cf961d3e' },
  { name: 'Bengaluru', img: '1618773928121-c32242e63f39' },
];
const HOTELS = [
  { id: 'h1', name: 'The Westbank Grand', city: 'Pune', area: 'Koregaon Park', rating: 9.1, reviews: 1842, price: 7200, star: 5, img: '1542314831-068cd1dbfeeb', amenities: ['Free Wi-Fi', 'Pool', 'Spa', 'Breakfast included', 'Gym'], desc: "A five-star hotel on the banks of the Mula-Mutha, minutes from Koregaon Park's restaurants." },
  { id: 'h2', name: 'Hinjawadi Business Suites', city: 'Pune', area: 'Hinjawadi Phase 1', rating: 8.4, reviews: 960, price: 3600, star: 4, img: '1564501049412-61c2a3083791', amenities: ['Free Wi-Fi', 'Breakfast included', 'Gym', 'Parking'], desc: 'A modern business hotel next to the Rajiv Gandhi Infotech Park, with a proper work desk in every room.' },
  { id: 'h3', name: 'Lavasa Lakeside Resort', city: 'Pune', area: 'Lavasa', rating: 8.9, reviews: 2210, price: 9800, star: 4, img: '1596394516093-501ba68a0ba6', amenities: ['Lake view', 'Pool', 'Kids club', 'Breakfast included'], desc: 'A hillside resort with lake-facing balconies, 90 minutes from Pune.' },
  { id: 'h4', name: 'Marine Drive Residency', city: 'Mumbai', area: 'Marine Drive', rating: 8.8, reviews: 3120, price: 11500, star: 5, img: '1615460549969-36fa19521a4f', amenities: ['Sea view', 'Rooftop pool', 'Spa', 'Bar'], desc: "An art-deco hotel on the Queen's Necklace with sunset views over the Arabian Sea." },
  { id: 'h5', name: 'BKC Executive Hotel', city: 'Mumbai', area: 'Bandra Kurla Complex', rating: 8.2, reviews: 1480, price: 6900, star: 4, img: '1571896349842-33c89424de2d', amenities: ['Free Wi-Fi', 'Breakfast included', 'Gym', 'Business centre'], desc: 'Steps from the financial district, with express check-in for business travellers.' },
  { id: 'h6', name: 'Palolem Beach Cottages', city: 'Goa', area: 'Palolem', rating: 9.3, reviews: 2890, price: 4200, star: 3, img: '1584132967334-10e028bd69f7', amenities: ['Beachfront', 'Restaurant', 'Yoga deck', 'Bike hire'], desc: 'Eco-friendly cottages a few steps from the crescent of Palolem beach.' },
  { id: 'h7', name: 'Candolim Sands Resort', city: 'Goa', area: 'Candolim', rating: 8.6, reviews: 1733, price: 6400, star: 4, img: '1520250497591-112f2f40a3f4', amenities: ['Pool', 'Breakfast included', 'Bar', 'Spa'], desc: 'A family resort with two pools and a beach shack, near Fort Aguada.' },
  { id: 'h8', name: 'Indiranagar Boutique Stay', city: 'Bengaluru', area: 'Indiranagar', rating: 9.0, reviews: 820, price: 4800, star: 4, img: '1618773928121-c32242e63f39', amenities: ['Free Wi-Fi', 'Breakfast included', 'Rooftop cafe', 'Parking'], desc: "A 24-room boutique hotel on 100 Feet Road, surrounded by the city's best cafes." },
];
const ROOMS = [
  { code: 'std', name: 'Standard room', mult: 1, desc: '28 m² · Queen bed · City view', img: '1631049307264-da0ec9d70304' },
  { code: 'dlx', name: 'Deluxe room', mult: 1.35, desc: '36 m² · King bed · Bathtub', img: '1590490360182-c33d57733427' },
  { code: 'ste', name: 'Suite', mult: 2.1, desc: '58 m² · Separate living area', img: '1582719478250-c89cae4dc85b' },
];
const plus = (d: number) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const nice = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const ratingWord = (r: number) => (r >= 9 ? 'Superb' : r >= 8.5 ? 'Excellent' : 'Very good');

function Mark() {
  return <svg viewBox="0 0 28 28" aria-hidden className="h-7 w-7"><rect width="28" height="28" rx="8" fill="#0d5c63" /><path d="M8 20V8h6.5a3.2 3.2 0 0 1 0 6.4H8m6.5 0a3.2 3.2 0 0 1 0 5.6H8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" /><circle cx="21" cy="19" r="1.8" fill="#f2994a" /></svg>;
}

export default function BookingMiniPage() {
  const [city, setCity] = useState('Pune');
  const [checkin, setCheckin] = useState(plus(7));
  const [checkout, setCheckout] = useState(plus(9));
  const [guests, setGuests] = useState(2);
  const [sort, setSort] = useState<'top' | 'price'>('top');
  const [hotelId, setHotelId] = useState<string | null>(null);
  const [room, setRoom] = useState<(typeof ROOMS)[number] | null>(null);
  const [guestName, setGuestName] = useState('');
  const [ref, setRef] = useState<string | null>(null);
  const hotel = HOTELS.find((h) => h.id === hotelId);
  const nights = Math.max(1, Math.round((new Date(checkout).getTime() - new Date(checkin).getTime()) / 864e5) || 1);
  const list = HOTELS.filter((h) => h.city === city).sort((a, b) => (sort === 'price' ? a.price - b.price : b.rating - a.rating));
  const roomTotal = hotel && room ? Math.round(hotel.price * room.mult) * nights : 0;

  function toResults() { document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' }); }
  function confirm(e: React.FormEvent) {
    e.preventDefault();
    if (!guestName || !hotel || !room) return;
    setRef('BM' + Date.now().toString(36).toUpperCase().slice(-7));
    toResults();
  }

  return (
    <SiteShell siteId="bookingmini" brand="BookingMini" className="font-hotel text-[#17252a]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5">
          <button type="button" onClick={() => { setHotelId(null); setRef(null); window.scrollTo({ top: 0 }); }} className="flex items-center gap-2 text-lg font-extrabold tracking-tight"><Mark />bookingmini</button>
          <nav className="hidden gap-6 text-sm font-semibold text-slate-600 md:flex"><a href="#stays" className="hover:text-[#0d5c63]">Stays</a><a href="#destinations" className="hover:text-[#0d5c63]">Destinations</a><a href="#help" className="hover:text-[#0d5c63]">Help</a></nav>
          <div className="ml-auto flex items-center gap-3 text-sm font-semibold"><span className="hidden text-slate-600 sm:inline">₹ INR</span><a href="#help" className="rounded-full px-4 py-2 text-[#0d5c63] ring-1 ring-[#0d5c63]/40 hover:bg-[#0d5c63]/5">My trips</a></div>
        </div>
      </header>

      <main id="top">
        <section className="relative">
          <img src={photo('1566073771259-6a8506099945', 1800, 820)} alt="A resort pool surrounded by palm trees" className="h-[440px] w-full object-cover md:h-[480px]" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/5" />
          <div className="absolute inset-x-0 top-0 mx-auto max-w-6xl px-5 pt-14 text-white md:pt-20">
            <h1 className="max-w-xl text-balance text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[52px]">Stays you will want to come back to.</h1>
            <p className="mt-3 max-w-md text-lg text-white/85">Hotels, resorts and homestays across India, with free cancellation on most rooms.</p>
          </div>
        </section>
        <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-5">
          <form onSubmit={(e) => { e.preventDefault(); setHotelId(null); setRoom(null); setRef(null); toResults(); }} className="grid gap-3 rounded-2xl bg-white p-4 shadow-[0_20px_50px_-24px_rgba(13,40,48,.45)] ring-1 ring-slate-200 md:grid-cols-[1.3fr_1fr_1fr_.8fr_auto] md:items-end md:p-5">
            <div><label htmlFor="bm-city" className={label}><MapPin className="mr-1 inline h-3.5 w-3.5" />Where to?</label><select id="bm-city" className={input} value={city} onChange={(e) => setCity(e.target.value)}>{CITIES.map((c) => <option key={c.name}>{c.name}</option>)}</select></div>
            <div><label htmlFor="bm-in" className={label}><CalendarDays className="mr-1 inline h-3.5 w-3.5" />Check-in</label><input id="bm-in" className={input} type="date" value={checkin} onChange={(e) => setCheckin(e.target.value)} /></div>
            <div><label htmlFor="bm-out" className={label}><CalendarDays className="mr-1 inline h-3.5 w-3.5" />Check-out</label><input id="bm-out" className={input} type="date" value={checkout} onChange={(e) => setCheckout(e.target.value)} /></div>
            <div><label htmlFor="bm-g" className={label}><Users className="mr-1 inline h-3.5 w-3.5" />Guests</label><select id="bm-g" className={input} value={guests} onChange={(e) => setGuests(Number(e.target.value))}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} {n > 1 ? 'adults' : 'adult'}</option>)}</select></div>
            <button type="submit" className="inline-flex h-[42px] items-center justify-center gap-2 rounded-md bg-[#f2994a] px-6 text-sm font-bold text-[#17252a] hover:bg-[#f5a862]"><Search className="h-4 w-4" />Search</button>
          </form>
        </div>

        <section id="stays" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-12">
          {ref && hotel && room ? (
            <div className="mx-auto max-w-2xl rounded-2xl p-6 ring-1 ring-emerald-200 md:p-8">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Check className="h-6 w-6" /></span>
              <h2 className="mt-4 text-2xl font-extrabold">Your stay is booked</h2>
              <p className="mt-1 text-slate-600">Booking reference <span className="font-mono font-bold text-[#17252a]">{ref}</span>. Free cancellation until {nice(checkin)}, 12:00.</p>
              <dl className="mt-6 divide-y divide-slate-100 text-sm">
                {[['Hotel', `${hotel.name}, ${hotel.area}`], ['Room', room.name], ['Guest', guestName], ['Dates', `${nice(checkin)} to ${nice(checkout)} (${nights} night${nights > 1 ? 's' : ''})`], ['Room charges', fmt.inr(roomTotal)], ['Taxes and fees (12%)', fmt.inr(Math.round(roomTotal * 0.12))]].map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
                <div className="flex justify-between py-3 text-base font-extrabold"><dt>Total, pay at the hotel</dt><dd>{fmt.inr(Math.round(roomTotal * 1.12))}</dd></div>
              </dl>
              <button type="button" onClick={() => { setRef(null); setRoom(null); setHotelId(null); }} className="mt-4 rounded-md bg-[#0d5c63] px-5 py-2.5 text-sm font-bold text-white">Book another stay</button>
            </div>
          ) : hotel ? (
            <div>
              <button type="button" onClick={() => { setHotelId(null); setRoom(null); }} className="inline-flex items-center gap-1 text-sm font-semibold text-[#0d5c63] hover:underline"><ArrowLeft className="h-4 w-4" />All stays in {hotel.city}</button>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                <div><div className="text-sm text-amber-500">{'★'.repeat(hotel.star)}</div><h2 className="text-3xl font-extrabold tracking-tight">{hotel.name}</h2><p className="mt-1 flex items-center gap-1 text-sm text-slate-600"><MapPin className="h-4 w-4" />{hotel.area}, {hotel.city}</p></div>
                <div className="flex items-center gap-2"><div className="text-right text-sm"><div className="font-bold">{ratingWord(hotel.rating)}</div><div className="text-xs text-slate-500">{hotel.reviews.toLocaleString('en-IN')} reviews</div></div><span className="grid h-10 w-10 place-items-center rounded-lg rounded-bl-none bg-[#0d5c63] font-bold text-white">{hotel.rating.toFixed(1)}</span></div>
              </div>
              <div className="mt-5 grid gap-2 md:grid-cols-[2fr_1fr] md:grid-rows-2">
                <img src={photo(hotel.img, 1100, 700)} alt={hotel.name} className="h-64 w-full rounded-xl object-cover md:row-span-2 md:h-[420px]" />
                <img src={photo(ROOMS[0].img, 600, 400)} alt="" className="hidden h-[206px] w-full rounded-xl object-cover md:block" />
                <img src={photo(ROOMS[1].img, 600, 400)} alt="" className="hidden h-[206px] w-full rounded-xl object-cover md:block" />
              </div>
              <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div>
                  <p className="max-w-2xl text-[17px] leading-relaxed text-slate-700">{hotel.desc}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">{hotel.amenities.map((a) => <li key={a} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-sm"><Check className="h-3.5 w-3.5 text-[#0d5c63]" />{a}</li>)}</ul>
                  <h3 className="mt-10 text-xl font-extrabold">Choose your room</h3>
                  <div className="mt-4 space-y-3">
                    {ROOMS.map((r) => { const pn = Math.round(hotel.price * r.mult); const sel = room?.code === r.code; return (
                      <div key={r.code} className={cn('flex flex-col gap-4 rounded-xl p-3 ring-1 sm:flex-row sm:items-center', sel ? 'bg-[#0d5c63]/5 ring-[#0d5c63]' : 'ring-slate-200')}>
                        <img src={photo(r.img, 360, 240)} alt="" className="h-32 w-full rounded-lg object-cover sm:h-24 sm:w-36" loading="lazy" />
                        <div className="flex-1"><div className="font-bold">{r.name}</div><div className="text-sm text-slate-600">{r.desc}</div><div className="mt-1 text-xs font-semibold text-emerald-700">Free cancellation · Pay at the hotel</div></div>
                        <div className="flex items-center justify-between gap-4 sm:block sm:text-right"><div><div className="text-xl font-extrabold tabular-nums">{fmt.inr(pn * nights)}</div><div className="text-xs text-slate-500">{fmt.inr(pn)} × {nights} night{nights > 1 ? 's' : ''}</div></div><button type="button" onClick={() => setRoom(r)} className={cn('mt-2 rounded-md px-4 py-2 text-sm font-bold', sel ? 'bg-[#0d5c63] text-white' : 'bg-[#f2994a] text-[#17252a] hover:bg-[#f5a862]')}>{sel ? 'Selected' : 'Select'}</button></div>
                      </div>
                    ); })}
                  </div>
                </div>
                <aside className="h-fit rounded-2xl p-5 ring-1 ring-slate-200 lg:sticky lg:top-24">
                  <h3 className="font-extrabold">Your stay</h3>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-xs text-slate-500">Check-in</dt><dd className="font-semibold">{nice(checkin)}</dd></div><div><dt className="text-xs text-slate-500">Check-out</dt><dd className="font-semibold">{nice(checkout)}</dd></div><div><dt className="text-xs text-slate-500">Guests</dt><dd className="font-semibold">{guests}</dd></div><div><dt className="text-xs text-slate-500">Nights</dt><dd className="font-semibold">{nights}</dd></div></dl>
                  {room ? (
                    <form onSubmit={confirm} className="mt-5 space-y-3 border-t border-slate-200 pt-5">
                      <div className="flex justify-between text-sm"><span>{room.name}</span><span className="font-bold tabular-nums">{fmt.inr(roomTotal)}</span></div>
                      <div className="flex justify-between text-xs text-slate-500"><span>Taxes and fees (12%)</span><span className="tabular-nums">{fmt.inr(Math.round(roomTotal * 0.12))}</span></div>
                      <div><label htmlFor="bm-name" className={label}>Lead guest name</label><input id="bm-name" className={input} value={guestName} onChange={(e) => setGuestName(e.target.value)} autoComplete="off" required /></div>
                      <div><label htmlFor="bm-mail" className={label}>Email for the confirmation</label><input id="bm-mail" className={input} type="email" autoComplete="off" required /></div>
                      <button type="submit" className="w-full rounded-md bg-[#f2994a] py-3 text-sm font-bold text-[#17252a] hover:bg-[#f5a862]">Book now, pay at the hotel</button>
                      <p className="text-center text-xs text-slate-500">Demo site: no booking is made.</p>
                    </form>
                  ) : <p className="mt-5 border-t border-slate-200 pt-5 text-sm text-slate-600">Select a room to continue. No prepayment is needed.</p>}
                </aside>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div><h2 className="text-2xl font-extrabold tracking-tight">{city}: {list.length} stays found</h2><p className="mt-1 text-sm text-slate-600">{nice(checkin)} to {nice(checkout)} · {nights} night{nights > 1 ? 's' : ''} · {guests} adult{guests > 1 ? 's' : ''}</p></div>
                <div className="flex rounded-md p-1 text-sm ring-1 ring-slate-200">{[['top', 'Top rated'], ['price', 'Lowest price']].map(([k, l]) => <button key={k} type="button" onClick={() => setSort(k as typeof sort)} className={cn('rounded px-3 py-1.5 font-semibold', sort === k ? 'bg-[#0d5c63] text-white' : 'text-slate-600')}>{l}</button>)}</div>
              </div>
              <div className="mt-5 space-y-4">
                {list.map((h) => (
                  <article key={h.id} className="grid overflow-hidden rounded-xl ring-1 ring-slate-200 transition-shadow hover:shadow-[0_12px_32px_-20px_rgba(13,40,48,.5)] sm:grid-cols-[260px_1fr]">
                    <img src={photo(h.img, 560, 420)} alt={h.name} className="h-48 w-full object-cover sm:h-full" loading="lazy" />
                    <div className="flex flex-col gap-4 p-5 md:flex-row md:justify-between">
                      <div>
                        <div className="text-xs text-amber-500">{'★'.repeat(h.star)}</div>
                        <h3 className="text-lg font-extrabold">{h.name}</h3>
                        <p className="flex items-center gap-1 text-sm text-slate-600"><MapPin className="h-3.5 w-3.5" />{h.area}, {h.city}</p>
                        <p className="mt-2 max-w-md text-sm text-slate-600">{h.desc}</p>
                        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-emerald-700">{h.amenities.slice(0, 2).map((a) => <span key={a} className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5" />{a}</span>)}<span className="inline-flex items-center gap-1"><BadgeCheck className="h-3.5 w-3.5" />Free cancellation</span></p>
                      </div>
                      <div className="flex shrink-0 flex-row items-end justify-between gap-3 md:flex-col md:items-end">
                        <div className="flex items-center gap-2"><div className="text-right text-sm"><div className="font-bold">{ratingWord(h.rating)}</div><div className="text-xs text-slate-500">{h.reviews.toLocaleString('en-IN')} reviews</div></div><span className="grid h-9 w-9 place-items-center rounded-lg rounded-bl-none bg-[#0d5c63] text-sm font-bold text-white">{h.rating.toFixed(1)}</span></div>
                        <div className="text-right"><div className="text-xs text-slate-500">{nights} night{nights > 1 ? 's' : ''}, {guests} adult{guests > 1 ? 's' : ''}</div><div className="text-2xl font-extrabold tabular-nums">{fmt.inr(h.price * nights)}</div><div className="text-xs text-slate-500">+ taxes and fees</div><button type="button" onClick={() => { setHotelId(h.id); setRoom(null); toResults(); }} className="mt-2 rounded-md bg-[#0d5c63] px-4 py-2 text-sm font-bold text-white hover:bg-[#0a4a50]">See rooms</button></div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>

        <section id="destinations" className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="text-2xl font-extrabold tracking-tight">Popular destinations</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {CITIES.map((c) => (
              <button key={c.name} type="button" onClick={() => { setCity(c.name); setHotelId(null); setRef(null); toResults(); }} className="group relative overflow-hidden rounded-xl text-left">
                <img src={photo(c.img, 500, 600)} alt="" className="aspect-[5/6] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-4 text-white"><div className="text-lg font-extrabold">{c.name}</div><div className="text-xs text-white/85">{HOTELS.filter((h) => h.city === c.name).length} stays</div></div>
              </button>
            ))}
          </div>
        </section>

        <section id="help" className="border-t border-slate-200 bg-[#f4f8f8]">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm md:grid-cols-3">
            {[['Price match', "Found the same room cheaper within 24 hours? We will refund the difference."], ['Free cancellation', 'On most stays, up to 24 hours before check-in.'], ['Support around the clock', 'Call 1800 266 7000 any time of day, in English, Hindi or Marathi.']].map(([t, d]) => <div key={t}><div className="font-extrabold">{t}</div><p className="mt-1 text-slate-600">{d}</p></div>)}
          </div>
        </section>
      </main>

      <footer className="bg-[#0d2b2f] text-white/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><div className="flex items-center gap-2 text-lg font-extrabold text-white"><Mark />bookingmini</div><p className="mt-2">Stays across India since 2014.</p></div>
          {[['Explore', ['Hotels', 'Resorts', 'Homestays', 'Weekend getaways']], ['Support', ['Manage a booking', 'Cancellation options', 'Safety', 'Contact us']], ['Company', ['About', 'List your property', 'Careers', 'Privacy']]].map(([h, ls]) => (
            <div key={String(h)}><h3 className="mb-3 font-semibold text-white">{String(h)}</h3><ul className="space-y-2">{(ls as string[]).map((l) => <li key={l}><a href="#top" className="hover:text-white">{l}</a></li>)}</ul></div>
          ))}
        </div>
        <DemoNotice brand="BookingMini" dark />
      </footer>
    </SiteShell>
  );
}
