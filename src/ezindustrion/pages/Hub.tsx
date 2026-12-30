import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Cpu,
  Download,
  Factory,
  Gauge,
  Shield,
  ShoppingBag,
  Terminal,
} from "lucide-react";
import { Link } from "react-router-dom";

const RUST_PILLARS = [
  {
    icon: Gauge,
    title: "Performa Tinggi",
    desc: "Dikompilasi native tanpa garbage collector sehingga operasional bisnis berjalan instan dan responsif.",
  },
  {
    icon: Shield,
    title: "Memory Safety",
    desc: "Arsitektur Rust meminimalkan crash dan bug memori pada sistem transaksi maupun manajemen data harian.",
  },
  {
    icon: Cpu,
    title: "Digitalisasi Cepat",
    desc: "Satu ekosistem industri dari Azza Corp untuk mempercepat transisi bisnis tradisional ke sistem digital.",
  },
];

export default function Hub() {
  return (
    <div className="min-h-dvh bg-[#0D1311] text-stone-100">
      {/* Industrial Top Bar */}
      <header className="sticky top-0 z-20 border-b border-amber-500/15 bg-[#0D1311]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
              <Factory className="size-5" />
            </span>
            <div>
              <span className="font-heading text-lg font-bold tracking-tight text-white">
                EzIndustrion
              </span>
              <span className="ml-2 hidden rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-amber-300 sm:inline-block">
                Rust Powered
              </span>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-1.5 text-xs font-semibold text-stone-300 transition-colors hover:border-amber-400/40 hover:text-white"
          >
            <ArrowLeft className="size-3.5" />
            Azza Corp
          </Link>
        </div>
      </header>

      <main className="relative overflow-hidden">
        {/* Subtle industrial grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(245, 158, 11, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(163, 230, 53, 0.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at 50% 10%, black 35%, transparent 80%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          {/* Hero */}
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 font-mono text-xs text-amber-300">
              <Terminal className="size-3.5" />
              INDUSTRIAL_SUITE // BUILT WITH RUST
            </div>
            <h1 className="mt-5 font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Pusat Aplikasi Industri{" "}
              <span className="text-amber-400">Azza Corp</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-300 sm:text-lg">
              EzIndustrion mengelompokkan seluruh perangkat lunak industri yang dikembangkan oleh Azza Corporation. Dirancang dengan bahasa pemrograman{" "}
              <span className="font-semibold text-amber-300">Rust</span> sebagai fondasi utama untuk menghadirkan sistem digitalisasi bisnis yang cepat, tangguh, dan efisien.
            </p>
          </div>

          {/* 2 Industrial Apps */}
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {/* 1. Boarding House System App */}
            <div className="flex flex-col justify-between rounded-3xl border border-lime/25 bg-[#131D18] p-7 shadow-xl">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-lime/15 text-lime ring-1 ring-lime/30">
                    <Building2 className="size-6" />
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-300">
                      Rust Stack
                    </span>
                    <span className="rounded-full border border-lime/30 bg-lime/10 px-2.5 py-0.5 text-[11px] font-semibold text-lime">
                      Beta
                    </span>
                  </div>
                </div>

                <h2 className="mt-6 font-heading text-2xl font-bold text-white">
                  Boarding House System App
                </h2>
                <p className="mt-1 text-xs font-medium uppercase tracking-wider text-lime">
                  Industri Properti &amp; Kos-Kosan
                </p>
                <p className="mt-3 text-sm leading-relaxed text-stone-300">
                  Aplikasi manajemen rumah kos Indonesia yang lengkap: pengelolaan kamar, data penghuni, tanggal jatuh tempo, dashboard operasional pemilik, serta portal khusus penyewa.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs text-stone-300">
                  <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                    Portal Owner &amp; Tenant
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                    Manajemen Kamar &amp; Jatuh Tempo
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/ezindustrion/boarding-house"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-[#0C2317] transition-colors hover:bg-lime-soft"
                >
                  Buka Boarding House App
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  to="/ezindustrion/login"
                  className="inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-stone-200 transition-colors hover:border-white/30 hover:bg-white/5"
                >
                  Login Portal
                </Link>
              </div>
            </div>

            {/* 2. Aplikasi Kasir (POS) */}
            <div className="flex flex-col justify-between rounded-3xl border border-amber-500/25 bg-[#161813] p-7 shadow-xl">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
                    <ShoppingBag className="size-6" />
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-300">
                      Rust Native
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-stone-300">
                      In Development
                    </span>
                  </div>
                </div>

                <h2 className="mt-6 font-heading text-2xl font-bold text-white">
                  Aplikasi Kasir (POS)
                </h2>
                <p className="mt-1 text-xs font-medium uppercase tracking-wider text-amber-400">
                  Industri Ritel &amp; UMKM
                </p>
                <p className="mt-3 text-sm leading-relaxed text-stone-300">
                  Aplikasi kasir ringan yang dapat diunduh langsung melalui EzIndustrion. Dibangun dengan bahasa Rust untuk pencatatan transaksi cepat, manajemen stok, dan operasional kasir yang stabil.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs text-stone-300">
                  <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                    Downloadable Desktop App
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                    Transaksi Cepat &amp; Ringan
                  </div>
                </div>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  disabled
                  className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/15 px-6 text-sm font-semibold text-amber-300 opacity-85 sm:w-auto"
                >
                  <Download className="size-4" />
                  Unduh Aplikasi Kasir (Segera Hadir)
                </button>
              </div>
            </div>
          </div>

          {/* Why Rust for Industrial Apps */}
          <div className="mt-12 rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="font-mono text-xs uppercase tracking-widest text-amber-400">
              Keunggulan Teknis Azza Corp
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-white">
              Mengapa Semua Aplikasi Industri Dibangun dengan Rust
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {RUST_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/10 bg-black/25 p-5"
                  >
                    <Icon className="size-5 text-amber-400" />
                    <h3 className="mt-3 font-heading text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
