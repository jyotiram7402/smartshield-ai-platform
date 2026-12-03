'use client';
/* eslint-disable @next/next/no-img-element -- demo photos come straight from the Unsplash CDN */

import { useState } from 'react';
import { ArrowLeft, Menu, Search } from 'lucide-react';
import { SiteShell, DemoNotice, input, label } from '@/components/sites/site-shell';
import { photo } from '@/lib/photos';
import { cn } from '@/lib/utils';

const CATS: Record<string, string> = { security: 'Cybersecurity', business: 'Business', startups: 'Startups', technology: 'Technology' };
const POSTS = [
  { id: 1, cat: 'security', img: '1550751827-4bd374c3f58b', title: 'Bots now make up nearly half of all web traffic, new report finds', dek: 'Automated traffic overtook humans for the first time, and a growing share of it is malicious.', author: 'Meera Iyer', date: '22 Oct 2026', read: 5, body: ['Nearly half of all internet traffic in 2025 came from automated bots rather than people, according to an industry report released this week. It is the first time in a decade of measurement that automated requests have overtaken human ones.', 'More worrying for website owners is the make-up of that traffic. Roughly a third of all requests were classified as "bad bots": scrapers, credential-stuffing tools and inventory-hoarding scripts that imitate browsers to slip past simple filters.', 'Small businesses are the most exposed. Enterprise bot-management platforms cost thousands of dollars a month, which leaves smaller sites relying on CAPTCHAs and rate limits that modern bots routinely bypass.', '"The gap between what large companies can afford and what a local retailer can afford has never been wider," one analyst said. Open-source and machine-learning defences, she added, are "the most promising route to closing it."'] },
  { id: 2, cat: 'business', img: '1556742049-0cfed4f6a45d', title: 'UPI limits raised for hospital and school payments', dek: 'The per-transaction cap rises to ₹5 lakh for selected categories from next month.', author: 'Arjun Deshpande', date: '21 Oct 2026', read: 3, body: ["India's payments regulator has raised the per-transaction limit for UPI payments to hospitals and educational institutions to ₹5 lakh, up from ₹1 lakh, to reduce the use of cheques and cards for large bills.", 'Banks have been asked to enable the higher limit by the end of next month. Several lenders said they would roll it out in phases, starting with verified merchants.', 'UPI processed more than 16 billion transactions last month, a record, as the platform continues to replace cash for everyday payments.'] },
  { id: 3, cat: 'startups', img: '1586528116311-ad8dd3c8310d', title: 'Pune start-up raises ₹40 crore to automate warehouse inspections', dek: 'The company uses computer vision to flag damaged goods before they ship.', author: 'Sneha Kulkarni', date: '20 Oct 2026', read: 4, body: ['A Pune-based start-up that uses computer vision to inspect goods on warehouse conveyor belts has raised ₹40 crore in a Series A round led by a Bengaluru venture fund.', 'The four-year-old company says its cameras can detect dents, tears and mislabelled packages at 1,200 items a minute, with an error rate below 0.5%.', 'The money will be used to grow its engineering team in Hinjawadi and open a second office in Chennai.'] },
  { id: 4, cat: 'technology', img: '1551288049-bebda4e38f71', title: 'Why explainable AI is becoming a legal requirement', dek: 'Regulators in three jurisdictions now require automated decisions to be explained to the people they affect.', author: 'Meera Iyer', date: '19 Oct 2026', read: 6, body: ['When a machine-learning model declines a loan, blocks a login or flags a payment, who can explain why? Increasingly, the law says someone must.', 'New rules in the European Union, and draft guidance in India, require organisations to give "meaningful information about the logic involved" in automated decisions that significantly affect people.', 'Engineers say the rule is changing how models are built. Ensembles that show per-feature contributions, and simpler models used alongside deep networks, are replacing black boxes in regulated settings.'] },
  { id: 5, cat: 'security', img: '1518770660439-4636190af475', title: 'Hosting provider says it blocked a record 7.3 Tbps DDoS attack', dek: 'The 45-second assault targeted a hosting company and was the largest yet recorded.', author: 'Rahul Menon', date: '18 Oct 2026', read: 3, body: ['A content-delivery network says it stopped the largest distributed denial-of-service attack yet recorded, a 7.3 terabit-per-second flood that lasted just 45 seconds.', 'The attack came from more than 120,000 compromised devices in 160 countries, most of them home routers and cameras.', 'Security researchers warn that attacks of this size are no longer rare, and that mid-sized businesses without automated mitigation are "one bad afternoon away" from an outage.'] },
  { id: 6, cat: 'business', img: '1563013544-824ae1b704d3', title: 'Three in four small retailers now sell online, survey finds', dek: 'But most say bot traffic and payment fraud are their biggest headaches.', author: 'Arjun Deshpande', date: '17 Oct 2026', read: 4, body: ['Seventy-four per cent of small retailers in India now sell through their own website or a marketplace, up from 51% three years ago, a survey of 2,400 businesses found.', 'Yet nearly half reported losing sales to "unexplained" website slowdowns, and a third had been hit by payment fraud in the past year.', 'The authors recommend that small businesses invest in basic bot protection and two-factor authentication before growing their catalogues.'] },
  { id: 7, cat: 'technology', img: '1488590528505-98d2b5aba04b', title: 'The open-source security tools every small team should know', dek: 'From reverse proxies to anomaly detectors, protection no longer has to cost a fortune.', author: 'Sneha Kulkarni', date: '15 Oct 2026', read: 7, body: ['A decade ago, protecting a website from automated abuse meant buying an appliance or paying a per-request fee to a security vendor. Today a small team can build a capable stack from open-source parts.', 'Reverse proxies handle TLS and rate limiting; anomaly-detection libraries flag unusual request patterns; and lightweight machine-learning models can classify traffic in milliseconds on ordinary hardware.', 'The catch, practitioners say, is integration: the parts exist, but wiring them into a system that is reliable and explainable still takes real engineering.'] },
  { id: 8, cat: 'security', img: '1559526324-4b87b5e36e44', title: 'Banks report a threefold rise in credential-stuffing attempts', dek: 'Leaked password lists are being replayed at scale against net-banking portals.', author: 'Rahul Menon', date: '14 Oct 2026', read: 4, body: ['Indian banks saw a threefold increase in credential-stuffing attempts over the past year, according to a security vendor that monitors login traffic for several lenders.', "In a credential-stuffing attack, bots replay username and password pairs leaked from other breaches against a target's login page, hoping customers reused passwords.", 'Behavioural detection, which looks at request timing, header patterns and navigation sequences rather than just IP addresses, is proving far more effective than blocklists, the vendor said.'] },
];
type Post = (typeof POSTS)[number];
const MOST_READ = [5, 1, 8, 4, 2];

function Meta({ p, className }: { p: Post; className?: string }) {
  return <p className={cn('font-sans text-xs text-neutral-500', className)}>{p.author} · {p.date} · {p.read} min read</p>;
}
function Kicker({ p }: { p: Post }) {
  return <span className="font-sans text-xs font-bold text-[#b42318]">{CATS[p.cat]}</span>;
}

export default function BlogLitePage() {
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState<number | null>(null);
  const [commented, setCommented] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const post = POSTS.find((p) => p.id === open);
  const list = POSTS.filter((p) => cat === 'all' || p.cat === cat);
  const [lead, ...rest] = list;
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const go = (id: number) => { setOpen(id); setCommented(false); window.scrollTo({ top: 0 }); };

  return (
    <SiteShell siteId="bloglite" brand="BlogLite" className="font-news">
      <header className="border-b border-neutral-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-4 font-sans text-xs text-neutral-600">
          <span className="flex items-center gap-3"><Menu className="h-4 w-4 md:hidden" /><span className="hidden md:inline">{today}</span></span>
          <span className="flex items-center gap-4"><Search className="h-4 w-4" /><a href="#subscribe" className="rounded-sm bg-[#b42318] px-3 py-1.5 font-semibold text-white">Subscribe</a></span>
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-3 pt-2 text-center">
          <button type="button" onClick={() => { setOpen(null); setCat('all'); }} className="text-5xl font-bold tracking-tight md:text-6xl">BlogLite</button>
          <p className="mt-1 font-sans text-xs text-neutral-500">Independent reporting on technology, business and security</p>
        </div>
        <nav className="border-t border-neutral-200">
          <div className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-5 font-sans text-sm font-medium [scrollbar-width:none] md:justify-center">
            {[['all', 'Latest'], ...Object.entries(CATS)].map(([k, v]) => (
              <button key={k} type="button" onClick={() => { setCat(k); setOpen(null); }} className={cn('shrink-0 border-b-2 py-3', cat === k && !post ? 'border-[#b42318] text-neutral-900' : 'border-transparent text-neutral-600 hover:text-neutral-900')}>{v}</button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        {post ? (
          <article className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div>
              <button type="button" onClick={() => setOpen(null)} className="inline-flex items-center gap-1 font-sans text-sm text-neutral-600 hover:text-neutral-900"><ArrowLeft className="h-4 w-4" />All stories</button>
              <div className="mt-6"><Kicker p={post} /></div>
              <h1 className="mt-2 text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl">{post.title}</h1>
              <p className="mt-4 text-xl leading-relaxed text-neutral-600">{post.dek}</p>
              <div className="mt-5 flex items-center gap-3 border-y border-neutral-200 py-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-neutral-200 font-sans text-xs font-bold text-neutral-700">{post.author.split(' ').map((s) => s[0]).join('')}</span>
                <div className="font-sans text-sm"><div className="font-semibold">{post.author}</div><div className="text-xs text-neutral-500">{post.date} · {post.read} min read</div></div>
              </div>
              <figure className="mt-6">
                <img src={photo(post.img, 1200, 680)} alt="" className="aspect-[16/9] w-full object-cover" />
                <figcaption className="mt-2 font-sans text-xs text-neutral-500">Photo: Unsplash</figcaption>
              </figure>
              <div className="mt-8 max-w-[65ch] space-y-5 text-[19px] leading-[1.7] text-neutral-800">{post.body.map((t, i) => <p key={i} className={i === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.9]' : ''}>{t}</p>)}</div>
              <section className="mt-12 max-w-[65ch] border-t border-neutral-900 pt-6 font-sans">
                <h2 className="text-lg font-bold">Comments</h2>
                {commented ? <p className="mt-3 rounded-md bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-emerald-200">Thanks. Your comment will appear after a moderator reviews it.</p> : (
                  <form onSubmit={(e) => { e.preventDefault(); setCommented(true); }} className="mt-4 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2"><div><label htmlFor="bl-name" className={label}>Name</label><input id="bl-name" className={input} required /></div><div><label htmlFor="bl-mail" className={label}>Email (not published)</label><input id="bl-mail" className={input} type="email" required /></div></div>
                    <div><label htmlFor="bl-c" className={label}>Comment</label><textarea id="bl-c" className={input} rows={4} required /></div>
                    <button type="submit" className="rounded-sm bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700">Post comment</button>
                  </form>
                )}
              </section>
            </div>
            <aside className="lg:pt-16">
              <h2 className="border-b-2 border-neutral-900 pb-2 font-sans text-sm font-bold">More in {CATS[post.cat]}</h2>
              {POSTS.filter((x) => x.cat === post.cat && x.id !== post.id).slice(0, 3).map((x) => (
                <button key={x.id} type="button" onClick={() => go(x.id)} className="group flex w-full gap-3 border-b border-neutral-200 py-4 text-left">
                  <img src={photo(x.img, 200, 200)} alt="" className="h-16 w-16 shrink-0 object-cover" loading="lazy" />
                  <span><span className="block text-[17px] font-bold leading-snug group-hover:underline">{x.title}</span><Meta p={x} className="mt-1" /></span>
                </button>
              ))}
            </aside>
          </article>
        ) : (
          <>
            {lead && (
              <div className="grid gap-8 border-b border-neutral-200 pb-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                <button type="button" onClick={() => go(lead.id)} className="group self-start text-left">
                  <img src={photo(lead.img, 1200, 720)} alt="" className="aspect-[5/3] w-full object-cover" />
                  <div className="mt-4"><Kicker p={lead} /></div>
                  <h1 className="mt-1 text-balance text-3xl font-bold leading-[1.12] tracking-tight group-hover:underline md:text-[42px]">{lead.title}</h1>
                  <p className="mt-3 text-lg leading-relaxed text-neutral-600">{lead.dek}</p>
                  <Meta p={lead} className="mt-3" />
                </button>
                <div className="divide-y divide-neutral-200 lg:border-l lg:border-neutral-200 lg:pl-8">
                  {rest.slice(0, 4).map((p, i) => (
                    <button key={p.id} type="button" onClick={() => go(p.id)} className="group block w-full py-4 text-left first:pt-0">
                      {i === 0 && <img src={photo(p.img, 700, 400)} alt="" className="mb-3 aspect-[7/4] w-full object-cover" loading="lazy" />}
                      <Kicker p={p} />
                      <h2 className="mt-1 text-xl font-bold leading-snug group-hover:underline">{p.title}</h2>
                      <Meta p={p} className="mt-1.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-10 pt-10 lg:grid-cols-[minmax(0,1fr)_300px]">
              <section>
                <h2 className="border-b-2 border-neutral-900 pb-2 font-sans text-sm font-bold">{cat === 'all' ? 'More stories' : `More in ${CATS[cat]}`}</h2>
                <div className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 md:grid-cols-3">
                  {(rest.length > 4 ? rest.slice(4) : rest).map((p) => (
                    <button key={p.id} type="button" onClick={() => go(p.id)} className="group self-start text-left">
                      <img src={photo(p.img, 600, 400)} alt="" className="aspect-[3/2] w-full object-cover" loading="lazy" />
                      <div className="mt-3"><Kicker p={p} /></div>
                      <h3 className="mt-1 text-lg font-bold leading-snug group-hover:underline">{p.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-neutral-600">{p.dek}</p>
                    </button>
                  ))}
                </div>
                {!list.length && <p className="font-sans text-sm text-neutral-500">No stories in this section yet.</p>}
              </section>
              <aside>
                <h2 className="border-b-2 border-neutral-900 pb-2 font-sans text-sm font-bold">Most read</h2>
                <ol>
                  {MOST_READ.map((id, i) => { const p = POSTS.find((x) => x.id === id)!; return (
                    <li key={id}><button type="button" onClick={() => go(id)} className="group flex w-full gap-4 border-b border-neutral-200 py-4 text-left"><span className="text-3xl font-bold leading-none text-neutral-300">{i + 1}</span><span className="text-[17px] font-bold leading-snug group-hover:underline">{p.title}</span></button></li>
                  ); })}
                </ol>
              </aside>
            </div>
          </>
        )}

        <section id="subscribe" className="mt-14 grid overflow-hidden bg-[#f3efe8] md:grid-cols-[1fr_1.2fr]">
          <img src={photo('1495020689067-958852a7765e', 800, 520)} alt="A reader with a morning newspaper" className="h-56 w-full object-cover md:h-full" loading="lazy" />
          <div className="p-7 md:p-10">
            <h2 className="text-3xl font-bold tracking-tight">The Morning Brief</h2>
            <p className="mt-2 max-w-md font-sans text-[15px] text-neutral-600">The five stories that matter, in your inbox by 7 am on weekdays. Free, and you can unsubscribe at any time.</p>
            {subscribed ? <p className="mt-5 font-sans text-sm font-semibold text-emerald-800">Done. Check your inbox to confirm your address.</p> : (
              <form onSubmit={(e) => { e.preventDefault(); setSubscribed(true); }} className="mt-5 flex max-w-md gap-2 font-sans">
                <label htmlFor="bl-sub" className="sr-only">Email address</label>
                <input id="bl-sub" className={input} type="email" placeholder="you@example.com" required />
                <button type="submit" className="shrink-0 rounded-sm bg-[#b42318] px-5 text-sm font-semibold text-white hover:bg-[#99201a]">Sign up</button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-900 font-sans">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-8 text-sm text-neutral-600">
          <span className="font-news text-2xl font-bold text-neutral-900">BlogLite</span>
          <nav className="flex flex-wrap gap-5">{['About us', 'Contact the newsroom', 'Corrections', 'Advertise', 'Privacy'].map((l) => <a key={l} href="#top" className="hover:text-neutral-900">{l}</a>)}</nav>
        </div>
        <DemoNotice brand="BlogLite" />
      </footer>
    </SiteShell>
  );
}
