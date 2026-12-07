import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[100svh] grid grid-cols-1 lg:grid-cols-12 bg-[#f7f9f7]">
      {/* Left Atmospheric SolarShowcase Panel */}
      <aside className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between overflow-hidden bg-[#0b1426] p-10 xl:p-14 text-white">
        {/* Background photography matching the landing hero */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero/sky-night.webp"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-[50%_62%] scale-105 blur-[4px] opacity-90"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero/ground-night.webp"
          alt="Solar Doctor smart solar array at dusk"
          className="absolute inset-0 h-full w-full object-cover object-[50%_62%] opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(11,20,38,0.82) 0%, rgba(11,20,38,0.35) 48%, rgba(11,20,38,0.92) 100%)",
          }}
        />

        {/* Top Brand Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight text-white hover:opacity-90 transition"
          >
            <svg viewBox="0 0 40 40" className="h-8 w-8" aria-hidden="true">
              <g fill="#d8ee8e">
                <path id="auth-sun-ray" d="M18.3 3.5h3.4l.9 8.4h-5.2Z" />
                <use href="#auth-sun-ray" transform="rotate(30 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(60 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(90 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(120 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(150 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(180 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(210 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(240 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(270 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(300 20 20)" />
                <use href="#auth-sun-ray" transform="rotate(330 20 20)" />
              </g>
            </svg>
            Solar Doctor
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-[#d8ee8e] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d8ee8e]" />
            Closed-Loop O&amp;M Console
          </span>
        </div>

        {/* Bottom Value Proposition & Feature Strip */}
        <div className="relative z-10 max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl xl:text-4xl font-semibold leading-tight tracking-tight text-white">
            Every watt accounted for.
            <span className="block text-white/75 font-normal text-xl xl:text-2xl mt-2">
              Detect silent deficits, explain faults with Vision AI, and verify every fix against clear-sky telemetry.
            </span>
          </h2>

          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#d8ee8e]">01 · Detect</div>
              <div className="mt-1 text-xs text-white/85 leading-relaxed">
                pvlib clear-sky &amp; single-axis tracker baselines
              </div>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#d8ee8e]">02 · Explain</div>
              <div className="mt-1 text-xs text-white/85 leading-relaxed">
                Grad-CAM, LIME &amp; SCADA telemetry fusion
              </div>
            </div>
            <div className="rounded-lg border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#d8ee8e]">03 · Verify</div>
              <div className="mt-1 text-xs text-white/85 leading-relaxed">
                Post-repair PI recovery &amp; ₹/day ROI
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Authentication Form Panel */}
      <div className="site-grid lg:col-span-6 xl:col-span-5 flex min-h-[100svh] flex-col justify-between px-6 py-8 sm:px-10 xl:px-14">
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1a3a2a] hover:opacity-80 transition"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                clipRule="evenodd"
              />
            </svg>
            Back to Solar Doctor
          </Link>
          <span className="text-xs font-medium text-[#546857]">Enterprise SCADA &amp; AI</span>
        </header>

        <main id="main" className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-8">
          <div className="rounded-xl border border-[#d6ded6] bg-white p-7 sm:p-8 shadow-[0_12px_36px_-12px_rgba(20,32,47,0.12)]">
            {children}
          </div>
        </main>

        <footer className="text-center text-xs text-[#546857]">
          Solar Doctor O&amp;M Platform · Team Photosphere
        </footer>
      </div>
    </div>
  );
}
