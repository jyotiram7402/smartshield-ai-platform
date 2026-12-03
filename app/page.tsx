import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Wordmark } from '@/components/layout/logo';

// Headline results, as reported in the SmartShield papers (validation-selected fusion).
const RESULTS = [
  { v: '0.991', l: 'F1-score', d: 'Bot-versus-human classification' },
  { v: '0.32%', l: 'False-positive rate', d: 'Share of legitimate requests flagged' },
  { v: '49 ms', l: 'Median end-to-end latency', d: 'With the decision cache; 209 ms without it' },
  { v: '0.999', l: 'ROC-AUC', d: 'Ranking quality of the fused risk score' },
];

const MODELS = [
  { name: 'Random Forest', kind: 'Supervised', d: 'Classifies each request as bot or human from the ten behavioural features.' },
  { name: 'Isolation Forest', kind: 'Unsupervised', d: 'Flags outliers, so new bots with no labelled examples are still caught.' },
  { name: 'Autoencoder', kind: 'Deep learning', d: 'Measures how far a request is from a learned profile of normal traffic.' },
  { name: 'LSTM', kind: 'Deep learning', d: 'Reads each client’s recent requests as a sequence: timing and order.' },
];

const PIPELINE = [
  ['Rate limit', 'A per-IP token bucket absorbs the crudest floods before any scoring.'],
  ['Extract features', 'Ten behavioural signals: request rate, session age, header anomalies, user-agent class, cookies, languages, referrer, method, challenge state and payload size.'],
  ['Score', 'The four models score the request and a weighted fusion gives one risk score, with per-feature contributions.'],
  ['Mitigate', 'Low risk is allowed, medium risk gets a JavaScript proof-of-work challenge, high risk is blocked with HTTP 403.'],
  ['Log and stream', 'Every decision is stored and streamed to the dashboard over WebSocket.'],
];

const THREATS = [
  ['Volumetric floods', 'Thousands of requests per second from rotating IPs, aimed at taking a site offline.'],
  ['Credential stuffing', 'Leaked username and password pairs replayed against login pages.'],
  ['Scraping and price bots', 'Headless clients harvesting catalogues, prices and articles.'],
  ['Vulnerability scanners', 'Automated probes for /wp-admin, /.env and other weak spots.'],
  ['Inventory hoarding', 'Bots holding stock in carts so real customers cannot buy.'],
  ['Fake sign-ups and spam', 'Scripted account creation and comment spam.'],
];

const SITES = [
  ['northbolt', 'NorthBolt Bank', 'Retail bank'],
  ['tinyshop', 'TinyShop', 'Online store'],
  ['bloglite', 'BlogLite', 'News magazine'],
  ['bookingmini', 'BookingMini', 'Hotel booking'],
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-border">
        <div className="container flex h-14 items-center justify-between">
          <Link href="/" className="text-[15px]"><Wordmark /></Link>
          <nav className="hidden items-center gap-7 text-[13px] text-muted-foreground md:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#models" className="hover:text-foreground">Models</a>
            <a href="#threats" className="hover:text-foreground">Threats</a>
            <a href="#sites" className="hover:text-foreground">Demo sites</a>
          </nav>
          <Link href="/dashboard" className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground hover:bg-primary/90">Open console <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </header>

      <section className="container grid gap-12 pb-16 pt-16 md:pt-24 lg:grid-cols-[1.15fr_1fr] lg:items-end">
        <div>
          <h1 className="text-balance max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight md:text-[56px]">Bot mitigation for small websites, with a reason for every decision.</h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
            SmartShield is a reverse proxy that sits in front of your site. It scores each request with four machine-learning models, then allows, challenges or blocks it before it reaches your server. It runs on ordinary hardware.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard" className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90">Open the live console <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/dashboard/simulator" className="inline-flex h-11 items-center rounded-md border border-border px-5 text-sm font-medium hover:bg-muted">Run an attack drill</Link>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-3 text-xs text-muted-foreground">Evaluation results</div>
          <dl className="divide-y divide-border">
            {RESULTS.map((r) => (
              <div key={r.l} className="grid grid-cols-[110px_1fr] items-baseline gap-4 px-5 py-3.5">
                <dd className="font-mono text-2xl font-medium tabular-nums">{r.v}</dd>
                <dt><div className="text-sm font-medium">{r.l}</div><div className="text-xs text-muted-foreground">{r.d}</div></dt>
              </div>
            ))}
            <div className="grid grid-cols-[110px_1fr] items-baseline gap-4 px-5 py-3.5">
              <dd className="text-2xl font-medium">None</dd>
              <dt><div className="text-sm font-medium">Flood traffic at the origin</div><div className="text-xs text-muted-foreground">A sustained 60-second request flood was kept from reaching the site</div></dt>
            </div>
          </dl>
        </div>
      </section>

      <section id="how" className="border-t border-border">
        <div className="container grid gap-10 py-16 lg:grid-cols-[320px_1fr]">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Five steps on every request</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">The pipeline runs inside the gateway, so a request is judged before it touches your origin server.</p>
          </div>
          <ol className="divide-y divide-border border-y border-border">
            {PIPELINE.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[32px_160px_1fr] gap-4 py-4 text-sm max-sm:grid-cols-[32px_1fr]">
                <span className="font-mono text-muted-foreground">{i + 1}</span>
                <span className="font-medium">{t}</span>
                <span className="text-muted-foreground max-sm:col-start-2">{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="models" className="border-t border-border">
        <div className="container grid gap-10 py-16 lg:grid-cols-[320px_1fr]">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Four models, one verdict</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Each model looks at the same request differently. Their scores are fused with tunable weights, so a bot caught by one model is still caught, while one model’s false alarm is damped.</p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
            {MODELS.map((m) => (
              <div key={m.name} className="bg-card p-5">
                <div className="flex items-baseline justify-between gap-2"><span className="font-medium">{m.name}</span><span className="text-xs text-muted-foreground">{m.kind}</span></div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="threats" className="border-t border-border">
        <div className="container grid gap-10 py-16 lg:grid-cols-[320px_1fr]">
          <h2 className="text-2xl font-semibold tracking-tight">What it stops</h2>
          <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {THREATS.map(([t, d]) => (
              <div key={t}><dt className="text-sm font-medium">{t}</dt><dd className="mt-1 text-sm text-muted-foreground">{d}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section id="sites" className="border-t border-border">
        <div className="container py-16">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Four demo sites behind the shield</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Attack a site directly and watch it go down. Send the same attack through SmartShield and the site stays up. The brands are fictional.</p>
            </div>
            <Link href="/dashboard/sites" className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md border border-border px-4 text-sm font-medium hover:bg-muted">Open attack drills <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {SITES.map(([id, n, k]) => (
              <Link key={id} href={`/sites/${id}`} className="group flex items-center justify-between bg-card px-5 py-4 hover:bg-muted/50">
                <span><span className="block font-medium">{n}</span><span className="text-xs text-muted-foreground">{k}</span></span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-8 text-xs text-muted-foreground">
          <span>SmartShield AI · Adaptive bot mitigation and traffic intelligence using deep learning</span>
          {process.env.NEXT_PUBLIC_SHOWCASE_NOTE !== 'false' && <span>Interactive showcase. All traffic on this site is simulated in your browser.</span>}
        </div>
      </footer>
    </main>
  );
}
