import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, Heart, Info, QrCode, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const AMOUNTS = [5000, 10000, 25000, 50000];
const MIN_AMOUNT = 1000;
const MAX_AMOUNT = 10000000;

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function Support() {
  const [selectedAmount, setSelectedAmount] = useState<number | "custom">(10000);
  const [customAmount, setCustomAmount] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [showCheckoutPreview, setShowCheckoutPreview] = useState(false);
  const amount = selectedAmount === "custom" ? Number(customAmount) : selectedAmount;
  const validAmount =
    Number.isSafeInteger(amount) && amount >= MIN_AMOUNT && amount <= MAX_AMOUNT;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-dust transition-colors hover:text-bone"
      >
        <ArrowLeft className="size-4" />
        Kembali ke Azza Corp
      </Link>

      <div className="mx-auto mt-12 max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-cosmic/30 bg-cosmic/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cosmic">
          <Sparkles className="size-3.5" />
          Dukung Azza Corp
        </span>
        <h1 className="mt-6 font-heading text-4xl font-bold tracking-tight text-bone sm:text-5xl">
          Dukung perjalanan Azza
        </h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-dust">
          Dukunganmu membantu kami terus mengembangkan produk-produk Azza Corp.
          Terima kasih sudah menjadi bagian dari perjalanan ini.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-white/10 bg-space-soft/50 p-6 backdrop-blur sm:p-8">
          <div className="flex items-start gap-3 rounded-2xl border border-cosmic/20 bg-cosmic/5 p-4">
            <Info className="mt-0.5 size-5 shrink-0 text-cosmic" />
            <p className="text-sm leading-relaxed text-dust">
              <span className="font-semibold text-bone">QRIS Statis Aktif:</span>{" "}
              kamu bisa langsung memindai QRIS untuk mengirim dukungan. Nominal dimasukkan secara manual di aplikasi pembayaran, dan konfirmasi otomatis belum terhubung.
            </p>
          </div>

          <div className="mt-8">
            <h2 className="font-heading text-xl font-bold text-bone">Pilih nominal dukungan</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AMOUNTS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selectedAmount === option}
                  onClick={() => {
                    setSelectedAmount(option);
                    setShowCheckoutPreview(false);
                  }}
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition-colors ${
                    selectedAmount === option
                      ? "border-cosmic/60 bg-cosmic/10 text-cosmic"
                      : "border-white/10 bg-space/40 text-bone hover:border-white/25"
                  }`}
                >
                  {formatRupiah(option)}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={selectedAmount === "custom"}
              onClick={() => {
                setSelectedAmount("custom");
                setShowCheckoutPreview(false);
              }}
              className={`mt-3 w-full rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                selectedAmount === "custom"
                  ? "border-cosmic/60 bg-cosmic/10 text-cosmic"
                  : "border-white/10 bg-space/40 text-bone hover:border-white/25"
              }`}
            >
              Nominal bebas
            </button>
            {selectedAmount === "custom" && (
              <label className="mt-3 block text-sm font-medium text-dust">
                Nominal dalam rupiah
                <input
                  type="number"
                  min={MIN_AMOUNT}
                  max={MAX_AMOUNT}
                  step="1000"
                  value={customAmount}
                  onChange={(event) => {
                    setCustomAmount(event.target.value);
                    setShowCheckoutPreview(false);
                  }}
                  placeholder="Contoh: 15000"
                  className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-space/60 px-4 text-bone outline-none transition focus:border-cosmic/50 focus:ring-2 focus:ring-cosmic/20"
                />
                <span className="mt-1 block text-xs text-dust">
                  {formatRupiah(MIN_AMOUNT)}–{formatRupiah(MAX_AMOUNT)}
                </span>
              </label>
            )}
          </div>

          <div className="mt-8">
            <h2 className="font-heading text-xl font-bold text-bone">Tambahkan pesan</h2>
            <label className="mt-4 block text-sm font-medium text-dust">
              Nama <span className="font-normal">(opsional)</span>
              <input
                type="text"
                maxLength={40}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setShowCheckoutPreview(false);
                }}
                placeholder="Nama kamu"
                disabled={anonymous}
                className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-space/60 px-4 text-bone outline-none transition placeholder:text-dust/60 focus:border-cosmic/50 focus:ring-2 focus:ring-cosmic/20 disabled:opacity-50"
              />
            </label>
            <label className="mt-4 block text-sm font-medium text-dust">
              Pesan <span className="font-normal">(opsional)</span>
              <textarea
                maxLength={240}
                rows={3}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  setShowCheckoutPreview(false);
                }}
                placeholder="Tulis pesan penyemangat..."
                className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-space/60 px-4 py-3 text-bone outline-none transition placeholder:text-dust/60 focus:border-cosmic/50 focus:ring-2 focus:ring-cosmic/20"
              />
              <span className="mt-1 block text-right text-xs text-dust">
                {message.length}/240
              </span>
            </label>
            <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm text-bone">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(event) => {
                  setAnonymous(event.target.checked);
                  setShowCheckoutPreview(false);
                }}
                className="size-4 accent-cosmic"
              />
              Tampilkan sebagai anonim
            </label>
          </div>

          <button
            type="button"
            disabled={!validAmount}
            onClick={() => setShowCheckoutPreview(true)}
            className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-cosmic px-6 text-sm font-semibold text-space transition-colors hover:bg-cosmic-soft disabled:cursor-not-allowed disabled:bg-cosmic/30 disabled:text-space/70"
          >
            <QrCode className="size-4" />
            Tampilkan QRIS Pembayaran
          </button>
          <p className="mt-3 text-center text-xs text-dust">
            Nama dan pesan hanya tampil di pratinjau; belum dikirim atau disimpan ke server.
          </p>
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-space-soft/50 p-6 backdrop-blur sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-cosmic/10 text-cosmic ring-1 ring-cosmic/20">
                <Heart className="size-5" />
              </span>
              <div>
                <h2 className="font-heading text-xl font-bold text-bone">Pratinjau dukungan</h2>
                <p className="text-xs text-dust">Tidak dikirim atau dipublikasikan</p>
              </div>
            </div>
            <div className="mt-6 rounded-2xl border border-white/5 bg-space/50 p-5">
              <p className="font-heading text-2xl font-bold text-cosmic">
                {validAmount ? formatRupiah(amount) : "Pilih nominal"}
              </p>
              <p className="mt-3 text-sm font-semibold text-bone">
                {anonymous ? "Anonim" : name.trim() || "Nama kamu"}
              </p>
              <p className="mt-2 min-h-10 break-words text-sm leading-relaxed text-dust">
                {message.trim() || "Pesan dukungan akan tampil di sini."}
              </p>
            </div>
          </div>

          {showCheckoutPreview ? (
            <div className="rounded-3xl border border-cosmic/20 bg-space-soft/50 p-6 backdrop-blur sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-cosmic/10 text-cosmic ring-1 ring-cosmic/20">
                  <QrCode className="size-5" />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-bold text-bone">Scan QRIS Statis</h2>
                  <p className="text-xs text-dust">Mendukung GoPay, OVO, DANA, ShopeePay &amp; m-Banking</p>
                </div>
              </div>
              <p className="mt-6 font-heading text-2xl font-bold text-cosmic">
                {formatRupiah(amount)}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-dust">
                Pindai QRIS di bawah ini, lalu masukkan nominal{" "}
                <span className="font-semibold text-bone">{formatRupiah(amount)}</span>{" "}
                secara manual di aplikasi pembayaranmu.
              </p>
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-white p-3">
                <img
                  src="/qris.jpeg"
                  alt="QRIS Statis Azza Corp"
                  className="mx-auto max-h-80 w-auto rounded-xl object-contain"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <a
                  href="/qris.jpeg"
                  download="QRIS-Azza-Corp.jpeg"
                  className="inline-flex items-center gap-1.5 rounded-full border border-cosmic/30 bg-cosmic/10 px-4 py-2 text-xs font-semibold text-cosmic transition-colors hover:bg-cosmic/20"
                >
                  <ArrowDownToLine className="size-3.5" />
                  Simpan QRIS
                </a>
                <button
                  type="button"
                  onClick={() => setShowCheckoutPreview(false)}
                  className="text-xs font-semibold text-dust transition-colors hover:text-bone"
                >
                  Ubah nominal
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-space-soft/50 p-6 backdrop-blur sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-dust">Langkah berikutnya</p>
              <p className="mt-3 font-heading text-xl font-bold text-bone">
                Pilih nominal lalu tampilkan QRIS
              </p>
              <p className="mt-2 text-sm leading-relaxed text-dust">
                QRIS statis sudah siap dipindai. QR dinamis dengan nominal otomatis akan menyusul jika payment gateway sudah terhubung.
              </p>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
