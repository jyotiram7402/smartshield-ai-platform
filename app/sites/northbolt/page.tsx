'use client';
/* eslint-disable @next/next/no-img-element -- demo photos come straight from the Unsplash CDN */

import { useState } from 'react';
import { ArrowRight, Building2, ChevronRight, CreditCard, Headphones, LockKeyhole, LogOut, MapPin, Menu, PiggyBank, Receipt, Search, Send, ShieldCheck, Smartphone } from 'lucide-react';
import { SiteShell, DemoNotice, input, label } from '@/components/sites/site-shell';
import { photo } from '@/lib/photos';
import { cn, fmt } from '@/lib/utils';

const ACCOUNTS = [
  { no: 'XXXX XXXX 2841', type: 'Savings account', meta: 'Pune, Viman Nagar', balance: 184320.45 },
  { no: 'XXXX XXXX 9930', type: 'Current account', meta: 'Pune, Viman Nagar', balance: 56210 },
  { no: 'XXXX XXXX 1107', type: 'Fixed deposit, 7.10% p.a.', meta: 'Matures 15 Mar 2027', balance: 250000 },
];
const TX = [
  ['22 Oct 2026', 'UPI / Fresh grocer, Kalyani Nagar', 2340, 0, 184320.45], ['21 Oct 2026', 'NEFT credit / Salary October', 0, 96500, 186660.45], ['20 Oct 2026', 'ATM withdrawal / Viman Nagar', 10000, 0, 90160.45],
  ['19 Oct 2026', 'Card / Supermarket, Phoenix Mall', 1875.3, 0, 100160.45], ['18 Oct 2026', 'UPI / R. Sharma', 1200, 0, 102035.75], ['15 Oct 2026', 'Interest credit / Savings', 0, 612.75, 103235.75],
  ['12 Oct 2026', 'EMI / Home loan 00421', 18450, 0, 102623], ['10 Oct 2026', 'Card / Streaming subscription', 649, 0, 121073],
] as const;
const RATES = [['Savings account', '3.50%'], ['Fixed deposit, 1 year', '6.80%'], ['Fixed deposit, 3 years', '7.10%'], ['Home loan', 'from 8.35%'], ['Car loan', 'from 8.90%'], ['Personal loan', 'from 10.75%']];
const FD_RATE: Record<string, number> = { '1': 6.8, '2': 7.0, '3': 7.1, '5': 7.0 };
const PRODUCTS = [
  { t: 'Savings accounts', d: 'Zero-balance savings with 3.50% interest, free UPI and a debit card on day one.', img: '1579621970563-ebec7560ff3e' },
  { t: 'Home loans', d: 'Rates from 8.35% p.a., approval in principle within 48 hours and doorstep paperwork.', img: '1560518883-ce09059eeffa' },
  { t: 'Cards', d: 'Debit and credit cards with tap-to-pay, instant freeze and spend alerts in the app.', img: '1601597111158-2fceff292cdc' },
  { t: 'Business banking', d: 'Current accounts, payroll and collections for shops, clinics and small firms.', img: '1521791136064-7986c2920216' },
];
const QUICK = [
  { l: 'Send money', i: Send }, { l: 'Pay bills', i: Receipt }, { l: 'Open a deposit', i: PiggyBank }, { l: 'Block a card', i: CreditCard }, { l: 'Find a branch', i: MapPin }, { l: 'Talk to us', i: Headphones },
];
const BRANCHES = [['Viman Nagar', 'Shop 4, Phoenix Market City Road, Pune 411014', 'NBOL0002841'], ['Kharadi', 'EON IT Park, Gate 2, Pune 411014', 'NBOL0002855'], ['Hinjawadi', 'Phase 1, Rajiv Gandhi Infotech Park, Pune 411057', 'NBOL0002870'], ['Andheri East', 'Chakala, Andheri East, Mumbai 400093', 'NBOL0001102']];

function BoltMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="7" fill="#10233f" />
      <path d="M9 23V9l7 9V9M23 9v14l-7-9" fill="none" stroke="#d4a24c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function NorthBoltPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [transfer, setTransfer] = useState<string | null>(null);
  const [amount, setAmount] = useState('5000');
  const [bene, setBene] = useState('');
  const [fdAmount, setFdAmount] = useState(100000);
  const [fdYears, setFdYears] = useState('3');
  const fdRate = FD_RATE[fdYears];
  const maturity = fdAmount * Math.pow(1 + fdRate / 400, 4 * Number(fdYears));

  function doTransfer(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || !bene) return setTransfer('Enter a payee name and an amount.');
    setTransfer(`Transfer of ${fmt.inr(amt)} to ${bene} is ready. Reference NB${Date.now().toString().slice(-8)}. In a real bank you would now confirm with an OTP.`);
  }

  return (
    <SiteShell siteId="northbolt" brand="NorthBolt Bank" className="font-bank">
      <div className="bg-[#0b1a30] text-[13px] text-white/75">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-2">
          <div className="flex gap-5"><span className="font-semibold text-white">Personal</span><span className="hidden sm:inline">Business</span><span className="hidden sm:inline">NRI</span><span className="hidden md:inline">Corporate</span></div>
          <div className="flex items-center gap-5"><span className="hidden md:inline">Customer care 1800 209 0000</span><span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />Branches</span></div>
        </div>
      </div>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5">
          <a href="#top" className="flex items-center gap-2.5"><BoltMark className="h-8 w-8" /><span className="text-[17px] font-extrabold tracking-tight text-[#10233f]">NorthBolt<span className="font-semibold text-slate-500"> Bank</span></span></a>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-700 lg:flex">
            <a href="#products" className="hover:text-[#10233f]">Accounts</a><a href="#products" className="hover:text-[#10233f]">Cards</a><a href="#products" className="hover:text-[#10233f]">Loans</a><a href="#rates" className="hover:text-[#10233f]">Deposits</a><a href="#help" className="hover:text-[#10233f]">Help</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" aria-label="Search" className="hidden h-9 w-9 place-items-center rounded-full text-slate-600 hover:bg-slate-100 sm:grid"><Search className="h-4 w-4" /></button>
            <a href="#products" className="hidden rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-[#10233f] hover:border-slate-400 sm:inline-block">Open an account</a>
            {loggedIn ? (
              <button type="button" onClick={() => setLoggedIn(false)} className="inline-flex items-center gap-1.5 rounded-full bg-[#10233f] px-4 py-2 text-sm font-semibold text-white"><LogOut className="h-4 w-4" />Log out</button>
            ) : (
              <a href="#login" className="inline-flex items-center gap-1.5 rounded-full bg-[#10233f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1b355c]"><LockKeyhole className="h-4 w-4" />Log in</a>
            )}
            <button type="button" aria-label="Menu" className="grid h-9 w-9 place-items-center rounded-full text-slate-700 hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
          </div>
        </div>
      </header>

      <main id="top">
        {loggedIn ? (
          <section className="bg-slate-50">
            <div className="mx-auto max-w-6xl px-5 py-10">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div><p className="text-sm text-slate-500">Good evening</p><h1 className="text-3xl font-extrabold tracking-tight text-[#10233f]">Aditi Sharma</h1><p className="mt-1 text-xs text-slate-500">Customer ID NB-48213076 · Last login 22 Oct, 18:42 from Pune</p></div>
                <p className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 ring-1 ring-amber-200">Demo account with sample data</p>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {ACCOUNTS.map((a, i) => (
                  <div key={a.no} className={cn('rounded-xl p-5', i === 0 ? 'bg-[#10233f] text-white' : 'border border-slate-200 bg-white')}>
                    <div className={cn('text-sm', i === 0 ? 'text-white/70' : 'text-slate-500')}>{a.type}</div>
                    <div className="mt-3 text-2xl font-extrabold tabular-nums">{fmt.inr(a.balance)}</div>
                    <div className={cn('mt-3 flex justify-between text-xs', i === 0 ? 'text-white/60' : 'text-slate-500')}><span className="font-mono">{a.no}</span><span>{a.meta}</span></div>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5"><h2 className="font-bold text-[#10233f]">Recent transactions</h2><span className="font-mono text-xs text-slate-500">Savings XXXX 2841</span></div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] text-sm">
                      <thead className="text-xs text-slate-500"><tr><th className="px-5 py-2.5 text-left font-medium">Date</th><th className="px-3 py-2.5 text-left font-medium">Description</th><th className="px-3 py-2.5 text-right font-medium">Amount</th><th className="px-5 py-2.5 text-right font-medium">Balance</th></tr></thead>
                      <tbody>{TX.map((t) => <tr key={t[1] + t[0]} className="border-t border-slate-100"><td className="whitespace-nowrap px-5 py-2.5 text-slate-500">{t[0]}</td><td className="px-3 py-2.5">{t[1]}</td><td className={cn('whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums', t[3] ? 'text-emerald-700' : 'text-slate-900')}>{t[3] ? '+' + fmt.inr(t[3]) : '−' + fmt.inr(t[2])}</td><td className="whitespace-nowrap px-5 py-2.5 text-right tabular-nums text-slate-500">{fmt.inr(t[4])}</td></tr>)}</tbody>
                    </table>
                  </div>
                </div>
                <form onSubmit={doTransfer} className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                  <h2 className="font-bold text-[#10233f]">Send money</h2>
                  {transfer && <div className="rounded-md bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900 ring-1 ring-emerald-200">{transfer}</div>}
                  <div><label htmlFor="nb-payee" className={label}>Payee name</label><input id="nb-payee" className={input} value={bene} onChange={(e) => setBene(e.target.value)} placeholder="Name as on the account" /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label htmlFor="nb-amt" className={label}>Amount (₹)</label><input id="nb-amt" className={input} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))} /></div>
                    <div><label htmlFor="nb-mode" className={label}>Mode</label><select id="nb-mode" className={input}><option>IMPS (instant)</option><option>NEFT</option><option>RTGS</option><option>UPI</option></select></div>
                  </div>
                  <button type="submit" className="w-full rounded-full bg-[#10233f] py-2.5 text-sm font-semibold text-white hover:bg-[#1b355c]">Continue</button>
                </form>
              </div>
            </div>
          </section>
        ) : (
          <section className="relative overflow-hidden bg-[#10233f] text-white">
            <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:py-20 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
              <div>
                <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[56px]">Banking that keeps up with you.</h1>
                <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/75">Open a savings account from your phone in ten minutes, send money any time with UPI and IMPS, and earn up to <strong className="font-bold text-white">7.10% p.a.</strong> on fixed deposits.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#products" className="inline-flex items-center gap-2 rounded-full bg-[#d4a24c] px-6 py-3 text-sm font-bold text-[#10233f] hover:bg-[#e0b261]">Open a savings account <ArrowRight className="h-4 w-4" /></a>
                  <a href="#rates" className="inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/30 hover:bg-white/10">See today&apos;s rates</a>
                </div>
                <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/15 pt-6 text-sm">
                  <div><dt className="text-white/60">Branches</dt><dd className="mt-1 text-xl font-bold">1,240</dd></div>
                  <div><dt className="text-white/60">ATMs</dt><dd className="mt-1 text-xl font-bold">9,800</dd></div>
                  <div><dt className="text-white/60">Customers</dt><dd className="mt-1 text-xl font-bold">12 million</dd></div>
                </dl>
              </div>
              <div className="relative">
                <img src={photo('1556740758-90de374c12ad', 900, 900)} alt="A customer using online banking on her laptop at a cafe" className="aspect-[4/3] w-full rounded-2xl object-cover lg:aspect-square" />
                <div id="login" className="relative -mt-16 mx-4 rounded-xl bg-white p-5 text-slate-900 shadow-[0_20px_50px_-20px_rgba(0,0,0,.5)] sm:absolute sm:bottom-5 sm:left-5 sm:mx-0 sm:mt-0 sm:w-80">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#10233f]"><LockKeyhole className="h-4 w-4" />Net banking</div>
                  <p className="mt-1.5 text-sm text-slate-600">This is a fictional bank. Explore a sample account with demo data; no login details are needed or stored.</p>
                  <button type="button" onClick={() => { setLoggedIn(true); window.scrollTo({ top: 0 }); }} className="mt-4 w-full rounded-full bg-[#10233f] py-2.5 text-sm font-semibold text-white hover:bg-[#1b355c]">Explore the demo account</button>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="border-b border-slate-200">
          <div className="mx-auto grid max-w-6xl grid-cols-3 gap-y-2 px-5 py-6 sm:grid-cols-6">
            {QUICK.map(({ l, i: Icon }) => (
              <a key={l} href="#help" className="group flex flex-col items-center gap-2 rounded-lg py-2 text-center text-[13px] font-semibold text-slate-700 hover:text-[#10233f]">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-[#10233f] transition-colors group-hover:bg-[#10233f] group-hover:text-white"><Icon className="h-5 w-5" strokeWidth={1.75} /></span>{l}
              </a>
            ))}
          </div>
        </section>

        <section id="products" className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#10233f]">Products for every stage of life</h2>
            <a href="#rates" className="inline-flex items-center gap-1 text-sm font-semibold text-[#10233f] hover:underline">Compare all products <ChevronRight className="h-4 w-4" /></a>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCTS.map((p) => (
              <a key={p.t} href="#rates" className="group">
                <div className="overflow-hidden rounded-xl"><img src={photo(p.img, 600, 420)} alt="" className="aspect-[10/7] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" /></div>
                <h3 className="mt-4 text-lg font-bold text-[#10233f]">{p.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{p.d}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#10233f] group-hover:underline">Learn more <ChevronRight className="h-4 w-4" /></span>
              </a>
            ))}
          </div>
        </section>

        <section id="rates" className="bg-[#f4f1ea]">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#10233f]">Interest rates</h2>
              <p className="mt-2 text-sm text-slate-600">Effective 1 October 2026. Rates are per annum and may change.</p>
              <table className="mt-6 w-full text-[15px]">
                <tbody>{RATES.map(([p, r]) => <tr key={p} className="border-b border-[#e2dccf]"><td className="py-3.5 text-slate-700">{p}</td><td className="py-3.5 text-right font-bold tabular-nums text-[#10233f]">{r}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-[0_12px_40px_-24px_rgba(16,35,63,.45)] md:p-8">
              <h3 className="text-xl font-bold text-[#10233f]">Fixed deposit calculator</h3>
              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex justify-between"><label htmlFor="fd-amt" className={label}>Deposit amount</label><span className="text-sm font-bold tabular-nums">{fmt.inr(fdAmount)}</span></div>
                  <input id="fd-amt" type="range" min={10000} max={1000000} step={10000} value={fdAmount} onChange={(e) => setFdAmount(Number(e.target.value))} className="w-full accent-[#10233f]" />
                </div>
                <div>
                  <span className={label}>Tenure</span>
                  <div className="grid grid-cols-4 gap-2">{Object.keys(FD_RATE).map((y) => <button key={y} type="button" onClick={() => setFdYears(y)} className={cn('rounded-md py-2 text-sm font-semibold ring-1', fdYears === y ? 'bg-[#10233f] text-white ring-[#10233f]' : 'text-slate-700 ring-slate-300 hover:ring-slate-400')}>{y} yr</button>)}</div>
                </div>
              </div>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5">
                <div><dt className="text-xs text-slate-500">Interest rate</dt><dd className="mt-1 text-lg font-bold tabular-nums">{fdRate.toFixed(2)}% p.a.</dd></div>
                <div><dt className="text-xs text-slate-500">Maturity amount</dt><dd className="mt-1 text-lg font-bold tabular-nums text-[#10233f]">{fmt.inr(maturity)}</dd></div>
              </dl>
              <p className="mt-3 text-xs text-slate-500">Compounded quarterly. Interest earned: {fmt.inr(maturity - fdAmount)}.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2 lg:items-center">
          <img src={photo('1559526324-4b87b5e36e44', 900, 640)} alt="" className="aspect-[7/5] w-full rounded-2xl object-cover" loading="lazy" />
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#10233f]">Your money, protected</h2>
            <ul className="mt-6 space-y-5">
              {[
                [ShieldCheck, 'Fraud monitoring on every payment', 'Unusual transfers are held and checked with you before they leave your account.'],
                [Smartphone, 'Device binding', 'The mobile app works only on phones you have registered with us.'],
                [LockKeyhole, 'We never ask for your OTP or PIN', 'Not by phone, not by email, not by text. If someone asks, it is not us.'],
              ].map(([I, t, d]) => {
                const Icon = I as typeof ShieldCheck;
                return <li key={String(t)} className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-[#10233f]"><Icon className="h-5 w-5" strokeWidth={1.75} /></span><div><div className="font-bold">{String(t)}</div><p className="mt-0.5 text-sm text-slate-600">{String(d)}</p></div></li>;
              })}
            </ul>
          </div>
        </section>

        <section id="help" className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#10233f]">Help when you need it</h2>
                <p className="mt-3 text-slate-600">Call us any time on <strong className="text-slate-900">1800 209 0000</strong> (toll-free, 24×7), or visit one of our branches.</p>
                <div className="mt-6 flex items-center gap-4 rounded-xl bg-white p-4 ring-1 ring-slate-200">
                  <img src={photo('1611348586804-61bf6c080437', 160, 160)} alt="" className="h-16 w-16 rounded-full object-cover" loading="lazy" />
                  <div className="text-sm"><div className="font-bold">Talk to a person, not a menu</div><p className="text-slate-600">Average wait time this week: under 2 minutes.</p></div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {BRANCHES.map(([n, a, i]) => (
                  <div key={n} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
                    <div className="flex items-center gap-2 font-bold"><Building2 className="h-4 w-4 text-slate-400" />{n}</div>
                    <p className="mt-1 text-sm text-slate-600">{a}</p>
                    <p className="mt-2 text-xs text-slate-500">IFSC <span className="font-mono font-semibold text-slate-700">{i}</span> · Mon to Sat, 9:30 to 16:30</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0b1a30] text-white/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5"><BoltMark className="h-8 w-8" /><span className="text-lg font-extrabold text-white">NorthBolt Bank</span></div>
            <p className="mt-3 max-w-xs">Personal and business banking across India since 1987.</p>
          </div>
          {[['Bank with us', ['Savings accounts', 'Fixed deposits', 'Home loans', 'Cards']], ['Support', ['Contact us', 'Report fraud', 'Branch locator', 'Service charges']], ['About', ['Our story', 'Careers', 'Investor relations', 'Privacy']]].map(([h, ls]) => (
            <div key={String(h)}><h3 className="mb-3 font-semibold text-white">{String(h)}</h3><ul className="space-y-2">{(ls as string[]).map((l) => <li key={l}><a href="#top" className="hover:text-white">{l}</a></li>)}</ul></div>
          ))}
        </div>
        <DemoNotice brand="NorthBolt Bank" dark />
      </footer>
    </SiteShell>
  );
}
