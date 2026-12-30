import { FormEvent, useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  HardDriveDownload,
  Monitor,
  ShieldCheck,
  Star,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";

const EZPRAYER_DOWNLOAD_URL =
  "https://github.com/ALAZZA15/ezprayer/releases/latest/download/EzPrayer-Setup-1.0.0.exe";
const EZPRAYER_REPO_URL = "https://github.com/ALAZZA15/ezprayer/releases";
const EZPRAYER_ICON_URL =
  "https://raw.githubusercontent.com/ALAZZA15/ezprayer/master/Assets/Images/EzPrayer.ico";

interface ReviewItem {
  appId: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface RatingsSummary {
  appId: string;
  averageRating: number;
  totalRatings: number;
  reviews: ReviewItem[];
  unavailable?: boolean;
}

function StarDisplay({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const iconSize = size === "md" ? "size-5" : "size-3.5";
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Rating ${rating} dari 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconSize} ${
            star <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-white/20"
          }`}
        />
      ))}
    </div>
  );
}

export default function OtherSoftware() {
  const [summary, setSummary] = useState<RatingsSummary>({
    appId: "ezprayer",
    averageRating: 0,
    totalRatings: 0,
    reviews: [],
  });
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/ratings?appId=ezprayer")
      .then((res) => res.json())
      .then((data: RatingsSummary) => {
        if (active && typeof data.averageRating === "number") {
          setSummary(data);
        }
      })
      .catch(() => {
        // Keep default empty state if API is unreachable locally
      })
      .finally(() => {
        if (active) setLoadingRatings(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmitReview(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId: "ezprayer",
          rating: selectedRating,
          name: reviewerName.trim(),
          comment: reviewComment.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan rating.");
      }

      setSummary(data);
      setReviewerName("");
      setReviewComment("");
      setSubmitSuccess(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Gagal menyimpan rating.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute left-1/2 top-16 size-[26rem] -translate-x-1/2 rounded-full bg-cosmic/12 blur-[130px]" />

      <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-dust transition-colors hover:text-bone"
        >
          <ArrowLeft className="size-4" />
          Back to Azza Corporation
        </Link>

        {/* Play Store Header Card */}
        <div className="mt-8 rounded-3xl border border-white/10 bg-space-soft/60 p-6 shadow-2xl backdrop-blur sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-5">
              <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-3xl border border-white/15 bg-space/80 p-3 shadow-lg shadow-cosmic/10 sm:size-24">
                <img
                  src={EZPRAYER_ICON_URL}
                  alt="EzPrayer icon"
                  className="size-full object-contain"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-cosmic/30 bg-cosmic/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-cosmic">
                    Azza Store
                  </span>
                  <span className="rounded-full border border-white/10 bg-space/60 px-2.5 py-0.5 text-[11px] text-dust">
                    Windows Desktop
                  </span>
                </div>
                <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-bone sm:text-4xl">
                  EzPrayer
                </h1>
                <p className="mt-0.5 text-sm font-medium text-cosmic">Azza Corporation</p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-dust">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-bone">
                    {loadingRatings ? "..." : summary.totalRatings > 0 ? summary.averageRating.toFixed(1) : "Baru"}
                    <StarDisplay rating={summary.averageRating} />
                  </span>
                  <span>•</span>
                  <span>
                    {loadingRatings
                      ? "Memuat ulasan..."
                      : `${summary.totalRatings} ulasan`}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:items-end">
              <a
                href={EZPRAYER_DOWNLOAD_URL}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-cosmic px-7 text-sm font-semibold text-space transition-colors hover:bg-cosmic-soft"
              >
                <ArrowDownToLine className="size-4" />
                Unduh (.exe)
              </a>
              <a
                href={EZPRAYER_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-dust transition-colors hover:text-cosmic"
              >
                Lihat GitHub Releases <ExternalLink className="size-3" />
              </a>
            </div>
          </div>

          {/* App Spec Strip (Play Store style) */}
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/5 bg-space/50 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-dust">Versi</p>
              <p className="mt-1 font-semibold text-bone">v1.0.0</p>
            </div>
            <div className="rounded-2xl border border-white/5 bg-space/50 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-dust">Platform</p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-bone">
                <Monitor className="size-3.5 text-cosmic" /> Windows 10/11
              </p>
            </div>
            <div className="rounded-2xl border border-white/5 bg-space/50 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-dust">Paket</p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-bone">
                <HardDriveDownload className="size-3.5 text-cosmic" /> Setup .exe
              </p>
            </div>
            <div className="rounded-2xl border border-white/5 bg-space/50 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-dust">Sumber</p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-semibold text-bone">
                <ShieldCheck className="size-3.5 text-emerald-400" /> GitHub Release
              </p>
            </div>
          </div>
        </div>

        {/* About & Ratings Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* App Description + Rating Form */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-space-soft/50 p-6 backdrop-blur">
              <h2 className="font-heading text-xl font-bold text-bone">Tentang aplikasi ini</h2>
              <p className="mt-3 text-sm leading-relaxed text-dust">
                EzPrayer adalah aplikasi desktop Windows independen dari Azza Corporation yang dirancang ringan, tenang, dan mudah digunakan sehari-hari.
              </p>
              <div className="mt-4 space-y-2 border-t border-white/5 pt-4 text-xs text-dust">
                <p>
                  File installer: <span className="font-mono text-bone">EzPrayer-Setup-1.0.0.exe</span>
                </p>
                <p>
                  Repositori: <span className="font-mono text-cosmic">ALAZZA15/ezprayer</span>
                </p>
              </div>
            </div>

            <form
              onSubmit={handleSubmitReview}
              className="rounded-3xl border border-white/10 bg-space-soft/50 p-6 backdrop-blur"
            >
              <h2 className="font-heading text-xl font-bold text-bone">Beri rating &amp; ulasan</h2>
              <p className="mt-1 text-xs text-dust">
                Bisa anonim atau pakai nama — tersimpan realtime ke MongoDB.
              </p>

              <div className="mt-5">
                <span className="text-xs font-medium text-dust">Pilih bintang</span>
                <div className="mt-2 flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setSelectedRating(star)}
                      aria-label={`Beri ${star} bintang`}
                      className="rounded-lg p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`size-7 ${
                          star <= selectedRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-white/20 hover:text-white/40"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-semibold text-bone">{selectedRating}/5</span>
                </div>
              </div>

              <label className="mt-4 block text-xs font-medium text-dust">
                Nama <span className="font-normal">(opsional, kosongkan untuk Anonim)</span>
                <input
                  type="text"
                  maxLength={40}
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Anonim"
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-space/70 px-3.5 text-sm text-bone outline-none placeholder:text-dust/50 focus:border-cosmic/50"
                />
              </label>

              <label className="mt-4 block text-xs font-medium text-dust">
                Ulasan singkat <span className="font-normal">(opsional)</span>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Tulis pengalamanmu menggunakan EzPrayer..."
                  className="mt-1.5 w-full resize-none rounded-xl border border-white/10 bg-space/70 px-3.5 py-2.5 text-sm text-bone outline-none placeholder:text-dust/50 focus:border-cosmic/50"
                />
              </label>

              {submitError && (
                <p className="mt-3 rounded-xl border border-mars/30 bg-mars/10 px-3 py-2 text-xs text-mars-soft">
                  {submitError}
                </p>
              )}
              {submitSuccess && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="size-4" />
                  Rating berhasil disimpan dan diperbarui!
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-cosmic px-6 text-sm font-semibold text-space transition-colors hover:bg-cosmic-soft disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : "Kirim Rating"}
              </button>
            </form>
          </div>

          {/* Realtime Reviews List */}
          <div className="rounded-3xl border border-white/10 bg-space-soft/50 p-6 backdrop-blur">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-bone">Rating &amp; Ulasan</h2>
                <p className="text-xs text-dust">Diambil langsung dari database MongoDB</p>
              </div>
              <div className="text-right">
                <p className="font-heading text-3xl font-bold text-bone">
                  {summary.totalRatings > 0 ? summary.averageRating.toFixed(1) : "0.0"}
                </p>
                <StarDisplay rating={summary.averageRating} />
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {loadingRatings ? (
                <p className="py-8 text-center text-sm text-dust">Memuat ulasan...</p>
              ) : summary.reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-bone">Belum ada ulasan</p>
                  <p className="mt-1 text-xs text-dust">
                    Jadilah yang pertama memberi rating untuk EzPrayer!
                  </p>
                </div>
              ) : (
                summary.reviews.map((item, idx) => (
                  <div
                    key={`${item.createdAt}-${idx}`}
                    className="rounded-2xl border border-white/5 bg-space/60 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="grid size-7 place-items-center rounded-full bg-cosmic/10 text-cosmic">
                          <User className="size-3.5" />
                        </span>
                        <span className="text-sm font-semibold text-bone">{item.name}</span>
                      </div>
                      <StarDisplay rating={item.rating} />
                    </div>
                    {item.comment && (
                      <p className="mt-2.5 text-sm leading-relaxed text-dust">{item.comment}</p>
                    )}
                    <p className="mt-2 text-[11px] text-dust/70">
                      {new Date(item.createdAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
