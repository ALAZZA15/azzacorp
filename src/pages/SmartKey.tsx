import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Download,
  FileCode2,
  KeyRound,
  Lock,
  MapPin,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Terminal,
  Unlock,
} from "lucide-react";
import { Link } from "react-router-dom";

type CommandType = "UNLOCK" | "LOCK" | "PING_GPS" | "SPOOF_ATTACK";

interface SimStep {
  id: string;
  node: string;
  label: string;
  detail: string;
  passed: boolean;
}

const ARCHITECTURE_PILLARS = [
  {
    icon: Cpu,
    tag: "HARDWARE NODE",
    title: "ESP32 + SHA-256 Bawaan",
    description:
      "Mikrokontroler ESP32 memproses autentikasi dan hashing SHA-256 secara native untuk memastikan setiap frame perintah tidak dimodifikasi di tengah jalan.",
  },
  {
    icon: Radio,
    tag: "LONG-RANGE RF",
    title: "Transmisi LoRa Terenkripsi",
    description:
      "Kontrol motor jarak jauh tanpa ketergantungan penuh pada sinyal seluler. Paket data dipancarkan melalui gelombang LoRa dengan latensi rendah.",
  },
  {
    icon: MapPin,
    tag: "LIVE TELEMETRY",
    title: "GPS Latitude & Longitude",
    description:
      "Modul GPS membaca koordinat Latitude dan Longitude motor secara akurat, lalu mengirimkannya kembali dalam paket telemetri terenkripsi.",
  },
  {
    icon: KeyRound,
    tag: "ASYMMETRIC AUTH",
    title: "Private Key & Public Key",
    description:
      "Private Key tersimpan eksklusif di perangkat sendiri, sementara Public Key dipancarkan untuk verifikasi identitas selama sesi komunikasi.",
  },
];

const HANDSHAKE_FLOW = [
  {
    step: "01",
    title: "Sign Payload (Private Key)",
    desc: "Aplikasi Android menyusun perintah kontrol dan menandatanganinya menggunakan Private Key perangkat.",
  },
  {
    step: "02",
    title: "Digest SHA-256",
    desc: "Payload perintah beserta nonce & timestamp di-hash dengan SHA-256 untuk menjaga integritas paket.",
  },
  {
    step: "03",
    title: "LoRa Broadcast + Public Key",
    desc: "Frame terenkripsi bersama Public Key dipancarkan melalui modul LoRa menuju unit ESP32 di motor.",
  },
  {
    step: "04",
    title: "Handshake & Digital Signature",
    desc: "ESP32 memverifikasi tanda tangan digital dan SHA-256. Jika cocok, relay motor dieksekusi & koordinat GPS dikirim balik.",
  },
];

function buildSimulationLogs(cmd: CommandType): SimStep[] {
  if (cmd === "SPOOF_ATTACK") {
    return [
      {
        id: "sign",
        node: "UNKNOWN_SENDER",
        label: "Intercepted forged UNLOCK frame (untrusted key)",
        detail: "sig=0x00dead...beef (tidak cocok dengan Private Key perangkat)",
        passed: false,
      },
      {
        id: "hash",
        node: "SHA256_ENGINE",
        label: "Compute ESP32 SHA-256 integrity digest",
        detail: "sha256=e99a18c428cb38d5...f26089d1 (digest mismatch)",
        passed: false,
      },
      {
        id: "lora",
        node: "LORA_RX_433MHz",
        label: "Packet received with unverified Public Key",
        detail: "pubkey=0x04ff...0001 | REPLAY_NONCE=EXPIRED",
        passed: false,
      },
      {
        id: "verify",
        node: "ESP32_FIREWALL",
        label: "Handshake rejected — Digital Signature invalid",
        detail: "ACCESS_DENIED -> RELAY_IGNITION LOCKED & ALERT LOGGED",
        passed: false,
      },
    ];
  }

  const cmdHash =
    cmd === "UNLOCK"
      ? "8f4e2a9c71b0d4e3...9a12c4f0"
      : cmd === "LOCK"
        ? "3c91d0e8a54f22b1...7e80b3d9"
        : "5a77f1c209e481ab...4d21e6c8";

  const actionResult =
    cmd === "UNLOCK"
      ? "RELAY_IGNITION = ENABLED (Motor siap dinyalakan)"
      : cmd === "LOCK"
        ? "RELAY_IGNITION = CUTOFF (Motor terkunci aman)"
        : "GPS_FIX = -6.2088° S, 106.8456° E (Akurasi ±2.1m)";

  return [
    {
      id: "sign",
      node: "ANDROID_APP",
      label: `Sign command [${cmd}] with device Private Key`,
      detail: "sig=0x7a9f...e41c (private key tetap di perangkat)",
      passed: true,
    },
    {
      id: "hash",
      node: "SHA256_ENGINE",
      label: "Generate SHA-256 integrity digest",
      detail: `sha256=${cmdHash}`,
      passed: true,
    },
    {
      id: "lora",
      node: "LORA_TX_433MHz",
      label: "Transmit encrypted frame + Public Key over LoRa",
      detail: "pubkey=0x04b8...91f2 | RSSI=-64 dBm | SNR=+9.5 dB",
      passed: true,
    },
    {
      id: "verify",
      node: "ESP32_HANDSHAKE",
      label: "Verify Digital Signature & SHA-256 handshake",
      detail: `HANDSHAKE_OK -> ${actionResult}`,
      passed: true,
    },
  ];
}

export default function SmartKey() {
  const [selectedCmd, setSelectedCmd] = useState<CommandType>("UNLOCK");
  const [logs, setLogs] = useState<SimStep[]>(() => buildSimulationLogs("UNLOCK"));
  const [nonce, setNonce] = useState(1042);

  function runSimulation(cmd: CommandType) {
    setSelectedCmd(cmd);
    setLogs(buildSimulationLogs(cmd));
    setNonce((prev) => prev + 1);
  }

  return (
    <section className="relative overflow-hidden">
      {/* Cyber grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(229, 72, 77, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(125, 211, 252, 0.08) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse at 50% 15%, black 35%, transparent 80%)",
        }}
      />
      <div className="pointer-events-none absolute left-1/2 top-16 size-[28rem] -translate-x-1/2 rounded-full bg-mars/15 blur-[140px]" />

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        {/* SOC Security Telemetry Strip */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mars/25 bg-space-deep/90 px-4 py-2.5 font-mono text-[11px] text-dust backdrop-blur">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
              PERIMETER: ARMED
            </span>
            <span>CIPHER: SHA-256 + ECC</span>
            <span>CHANNEL: LORA_433MHz</span>
          </div>
          <span className="text-mars-soft">KEYSTORE: HARDWARE_BOUND</span>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-dust transition-colors hover:text-bone"
        >
          <ArrowLeft className="size-4" />
          Back to Azza Corporation
        </Link>

        {/* Hero / Security Header */}
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-mars/30 bg-mars/10 px-3.5 py-1.5 font-mono text-xs text-mars-soft">
              <span className="size-2 animate-pulse rounded-full bg-mars" />
              SYS_SECURITY // ESP32 + LORA + SHA-256
            </div>

            <h1 className="mt-6 font-heading text-4xl font-bold tracking-tight text-bone sm:text-6xl">
              Azza <span className="text-mars">Smart Key</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-dust sm:text-lg">
              Sistem kontrol motor jarak jauh berbasis aplikasi Android, mikrokontroler{" "}
              <span className="text-bone">ESP32</span>, modul <span className="text-bone">LoRa</span>, dan pelacakan{" "}
              <span className="text-bone">GPS (Latitude & Longitude)</span> — diamankan dengan enkripsi{" "}
              <span className="font-mono text-mars-soft">SHA-256</span> bawaan ESP32, pertukaran{" "}
              <span className="font-mono text-cosmic">Public/Private Key</span>, serta verifikasi{" "}
              <span className="text-bone">Handshake & Digital Signature</span>.
            </p>

            {/* Quick security badges */}
            <div className="mt-7 flex flex-wrap gap-2.5 font-mono text-xs">
              <span className="rounded-lg border border-white/10 bg-space-soft/70 px-3 py-1.5 text-bone">
                SHA-256 Hardware
              </span>
              <span className="rounded-lg border border-white/10 bg-space-soft/70 px-3 py-1.5 text-cosmic">
                Asymmetric Keypair
              </span>
              <span className="rounded-lg border border-white/10 bg-space-soft/70 px-3 py-1.5 text-mars-soft">
                LoRa RF Handshake
              </span>
              <span className="rounded-lg border border-white/10 bg-space-soft/70 px-3 py-1.5 text-emerald-300">
                GPS Lat / Lon
              </span>
            </div>
          </div>

          {/* Android App Download Card */}
          <div className="rounded-3xl border border-mars/30 bg-space-soft/60 p-6 shadow-2xl shadow-mars/10 backdrop-blur sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-mars/15 text-mars ring-1 ring-mars/30">
                  <Smartphone className="size-6" />
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-mars-soft">
                    Android Client
                  </p>
                  <h2 className="font-heading text-xl font-bold text-bone">SmartKey.apk</h2>
                </div>
              </div>
              <span className="rounded-full border border-mars/30 bg-mars/10 px-2.5 py-1 font-mono text-[11px] text-mars-soft">
                In Development
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-dust">
              Aplikasi Android untuk mengontrol kunci motor dari jarak jauh, memantau koordinat GPS, dan menyimpan{" "}
              <span className="font-mono text-bone">Private Key</span> secara lokal di perangkat Anda.
            </p>

            <div className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-space/70 p-4 font-mono text-xs text-dust">
              <div className="flex items-center justify-between">
                <span>Target Platform</span>
                <span className="text-bone">Android 9.0+</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Hash Verification</span>
                <span className="text-cosmic">SHA-256</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Key Storage</span>
                <span className="text-emerald-300">Local Private Key</span>
              </div>
            </div>

            <button
              type="button"
              disabled
              className="mt-6 inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-mars/30 bg-mars/20 px-6 text-sm font-semibold text-mars-soft opacity-85"
            >
              <Download className="size-4" />
              Download APK (Segera Hadir)
            </button>
            <p className="mt-2.5 text-center font-mono text-[11px] text-dust">
              Build APK & checksum SHA-256 akan dirilis di sini setelah pengujian hardware selesai.
            </p>
          </div>
        </div>

        {/* Interactive Cyber Handshake Terminal */}
        <div className="mt-16 rounded-3xl border border-white/10 bg-space-deep/90 p-6 shadow-2xl backdrop-blur sm:p-8">
          <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-cosmic/10 text-cosmic ring-1 ring-cosmic/20">
                <Terminal className="size-5" />
              </span>
              <div>
                <h2 className="font-heading text-lg font-bold text-bone">
                  Simulasi Protokol Handshake & Enkripsi
                </h2>
                <p className="font-mono text-xs text-dust">
                  SESSION_NONCE=#{nonce} • MODE=ASYMMETRIC_SHA256_LORA
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runSimulation("UNLOCK")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                  selectedCmd === "UNLOCK"
                    ? "bg-mars text-white"
                    : "border border-white/10 bg-space-soft text-dust hover:text-bone"
                }`}
              >
                <Unlock className="size-3.5" />
                UNLOCK
              </button>
              <button
                type="button"
                onClick={() => runSimulation("LOCK")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                  selectedCmd === "LOCK"
                    ? "bg-mars text-white"
                    : "border border-white/10 bg-space-soft text-dust hover:text-bone"
                }`}
              >
                <Lock className="size-3.5" />
                LOCK
              </button>
              <button
                type="button"
                onClick={() => runSimulation("PING_GPS")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                  selectedCmd === "PING_GPS"
                    ? "bg-cosmic text-space"
                    : "border border-white/10 bg-space-soft text-dust hover:text-bone"
                }`}
              >
                <MapPin className="size-3.5" />
                PING_GPS
              </button>
              <button
                type="button"
                onClick={() => runSimulation("SPOOF_ATTACK")}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors ${
                  selectedCmd === "SPOOF_ATTACK"
                    ? "bg-amber-500 text-space"
                    : "border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                }`}
              >
                <ShieldAlert className="size-3.5" />
                TEST_INTRUSION
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-3 font-mono text-xs sm:text-sm">
            {logs.map((entry, idx) => (
              <div
                key={entry.id}
                className={`flex flex-col gap-1 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  entry.passed
                    ? "border-white/5 bg-space-soft/40"
                    : "border-mars/30 bg-mars/10"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 text-mars-soft">0{idx + 1}</span>
                  <div>
                    <p className="font-semibold text-bone">
                      <span className="text-cosmic">[{entry.node}]</span> {entry.label}
                    </p>
                    <p className="mt-1 text-xs text-dust">{entry.detail}</p>
                  </div>
                </div>
                {entry.passed ? (
                  <span className="inline-flex items-center gap-1 self-start rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300 sm:self-center">
                    <CheckCircle2 className="size-3" />
                    VERIFIED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 self-start rounded-full bg-mars/20 px-2.5 py-1 text-[11px] text-mars-soft sm:self-center">
                    <ShieldAlert className="size-3" />
                    BLOCKED
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4 font-mono text-xs text-dust">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-emerald-400" />
              Private Key tidak pernah meninggalkan perangkat Android.
            </span>
            <button
              type="button"
              onClick={() => runSimulation(selectedCmd)}
              className="inline-flex items-center gap-1.5 text-cosmic transition-colors hover:text-cosmic-soft"
            >
              <RefreshCw className="size-3.5" />
              Regenerate Nonce
            </button>
          </div>
        </div>

        {/* Core Architecture Grid */}
        <div className="mt-16">
          <div className="mb-8 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-mars-soft">
            <Activity className="size-4" />
            System Architecture
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {ARCHITECTURE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-white/10 bg-space-soft/50 p-6 backdrop-blur transition-colors hover:border-mars/30"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-2xl bg-mars/10 text-mars ring-1 ring-mars/20">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-mono text-[11px] tracking-wider text-dust">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-bold text-bone">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-dust">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Handshake Flow */}
        <div className="mt-16 rounded-3xl border border-white/10 bg-space-soft/40 p-6 backdrop-blur sm:p-10">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-mars/10 text-mars ring-1 ring-mars/20">
              <FileCode2 className="size-5" />
            </span>
            <div>
              <h2 className="font-heading text-2xl font-bold text-bone">
                Alur Handshake & Tanda Tangan Digital
              </h2>
              <p className="text-sm text-dust">
                Bagaimana perintah dari HP Android diverifikasi oleh ESP32 sebelum mengeksekusi motor.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HANDSHAKE_FLOW.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-space/70 p-5"
              >
                <span className="font-mono text-xs font-bold text-mars-soft">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 font-heading text-base font-bold text-bone">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-dust">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
