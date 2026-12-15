import {
  BarChart3,
  Briefcase,
  Check,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  Home,
  MapPin,
  Menu,
  MessageSquare,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserSegment } from '../types';
import { Logo } from './Logo';

interface LandingPageProps {
  onOpenAuth: (initialTab?: 'login' | 'register', segment?: UserSegment) => void;
  onStartDemo: (segment?: UserSegment) => void;
}

const FEATURES = [
  {
    icon: Wallet,
    title: 'Smart Budget Input',
    description:
      'Tetapkan batas belanja barang, cadangan ongkos transportasi, dan periode (Harian, Mingguan, Bulanan) dengan peringatan otomatis saat mendekati 85%.',
  },
  {
    icon: ClipboardList,
    title: 'Daftar Belanja Pintar',
    description:
      'Kelompokkan barang ke prioritas Utama, Penting, dan Tambahan. Barang yang sudah diceklis otomatis dilewati di Optimizer.',
  },
  {
    icon: Scale,
    title: 'Perbandingan Harga + Satuan',
    description:
      'Bandingkan harga antar-toko beserta ongkos jalannya, lengkap dengan normalisasi harga per kg, per liter, atau per pcs.',
  },
  {
    icon: Sparkles,
    title: 'Smart Shopping Optimizer',
    description:
      'Bandingkan 3 skenario sekaligus: Paling Hemat (split-store), Paling Praktis (1 toko), dan Sesuai Prioritas agar selalu masuk budget.',
  },
  {
    icon: MapPin,
    title: 'Deteksi Toko Terdekat & Ulasan',
    description:
      'Cari toko sekitar berdasarkan lokasi Anda, lihat rating dan ulasan pembeli lain, serta pantau estimasi jarak dan ongkos perjalanan.',
  },
  {
    icon: MessageSquare,
    title: 'Asisten Belanja & Savings Tracker',
    description:
      'Tanyakan rekomendasi hemat lewat asisten chat interaktif dan pantau akumulasi penghematan pada grafik keuangan mingguan.',
  },
];

const SOLUTIONS: Array<{
  segment: UserSegment;
  label: string;
  icon: typeof GraduationCap;
  problem: string;
  actions: string[];
  highlights: string[];
  strategyNote: string;
}> = [
  {
    segment: 'Mahasiswa - Anak Kos',
    label: 'Mahasiswa & Anak Kos',
    icon: GraduationCap,
    problem:
      'Uang saku mingguan sering habis di tengah jalan karena belanja tanpa daftar prioritas dan tidak memperhitungkan ongkos ojek ke pasar yang lebih jauh.',
    actions: [
      'Pisahkan kebutuhan pokok (Utama) dari camilan atau stok tambahan.',
      'Hitung apakah selisih harga di pasar sebanding dengan ongkos jalan PP.',
      'Pantau sisa budget kos setiap minggu agar tidak boncos di akhir bulan.',
    ],
    highlights: [
      'Preset anggaran mingguan Rp100 rb - Rp150 rb',
      'Strategi Paling Hemat (kombinasi toko dekat kos)',
      'Peringatan otomatis saat pemakaian mencapai 85%',
    ],
    strategyNote:
      'Dengan menghitung ongkos jalan, toko dekat kos sering kali lebih hemat dibanding pasar jauh.',
  },
  {
    segment: 'Rumah Tangga',
    label: 'Rumah Tangga',
    icon: Home,
    problem:
      'Belanja kebutuhan dapur dengan ukuran kemasan berbeda (3 kg vs 1 kg, 400ml vs 1 L) membuat sulit melihat toko mana yang benar-benar lebih murah.',
    actions: [
      'Bandingkan harga secara adil lewat normalisasi Rp/kg dan Rp/L.',
      'Kelola daftar belanja mingguan atau bulanan dalam satu tempat.',
      'Catat seluruh belanja ke Riwayat untuk evaluasi pengeluaran rutin.',
    ],
    highlights: [
      'Normalisasi harga kemasan (gr ke kg, ml ke L)',
      'Filter riwayat otomatis sesuai periode Bulanan/Mingguan',
      'Rincian struk digital per barang dan per toko',
    ],
    strategyNote:
      'Strategi Paling Praktis membantu menyelesaikan seluruh daftar di 1 toko saat waktu terbatas.',
  },
  {
    segment: 'Pekerja Kantoran',
    label: 'Pekerja Kantoran',
    icon: Briefcase,
    problem:
      'Jadwal kerja padat membuat belanja sering impulsif di minimarket terdekat tanpa tahu selisih harga dan total penghematan yang bisa diamankan.',
    actions: [
      'Susun daftar belanja cepat dari preset kebutuhan harian.',
      'Gunakan Strategi Paling Praktis untuk 1 kali mampir pulang kerja.',
      'Lihat akumulasi penghematan bulanan di Savings Tracker.',
    ],
    highlights: [
      'Tambah barang cepat dalam 1 klik',
      'Perbandingan 1 toko vs multi-toko secara instan',
      'Grafik mingguan budget vs pengeluaran aktual',
    ],
    strategyNote:
      'Tetap hemat tanpa harus keliling banyak toko di hari kerja.',
  },
  {
    segment: 'Perencana Harian',
    label: 'Perencana Harian',
    icon: UserCheck,
    problem:
      'Belanja harian yang kecil-kecil sering tidak terasa hingga totalnya melampaui anggaran yang direncanakan.',
    actions: [
      'Atur periode Harian dan cek pengeluaran hari ini secara langsung.',
      'Ceklis barang yang sudah masuk keranjang agar Optimizer hanya menghitung sisanya.',
      'Gunakan Strategi Sesuai Prioritas saat anggaran sedang ketat.',
    ],
    highlights: [
      'Mode periode Harian tersinkronisasi di Dashboard & Riwayat',
      'Opsi Optimizer: Hanya hitung barang yang belum dibeli',
      'Penyimpanan lokal cepat tanpa perlu loading server',
    ],
    strategyNote:
      'Kontrol pengeluaran harian tetap ringan dan terukur setiap hari.',
  },
];

const FAQS = [
  {
    q: 'Apakah PASARIN aplikasi pinjaman atau kredit?',
    a: 'Bukan. PASARIN sepenuhnya berfokus pada perencanaan anggaran belanja, perbandingan harga beserta ongkos transportasi, dan optimasi strategi belanja harian.',
  },
  {
    q: 'Bagaimana Smart Shopping Optimizer menghitung ongkos jalan?',
    a: 'Optimizer menggabungkan total harga barang di tiap toko dengan ongkos transportasi toko tersebut. Jika Anda memilih split-store (2 toko), ongkos kedua toko ikut dihitung. Opsi ini juga bisa diaktifkan atau dimatikan di halaman Profil.',
  },
  {
    q: 'Apakah barang yang sudah diceklis di Daftar Belanja akan dihitung ulang?',
    a: 'Secara default, Optimizer hanya menghitung barang yang belum dibeli (belum diceklis). Anda bisa mengubahnya kapan saja melalui tombol switch di bagian atas halaman Optimizer.',
  },
  {
    q: 'Bagaimana cara kerja perbandingan harga per satuan?',
    a: 'Setiap barang memiliki ukuran kemasan dan satuan (kg, gr, L, ml, pcs). PASARIN otomatis menormalisasi satuan gr ke / kg dan ml ke / L agar Anda bisa membandingkan harga kemasan berbeda secara adil.',
  },
  {
    q: 'Apakah pemilik toko juga bisa bergabung di PASARIN?',
    a: 'Ya. Pemilik toko atau warung sembako dapat masuk melalui Portal Mitra Toko di menu atas untuk mengelola katalog produk dan pembaruan harga.',
  },
];

export function LandingPage({ onOpenAuth, onStartDemo }: LandingPageProps) {
  const navigate = useNavigate();
  const [activeSolutionIdx, setActiveSolutionIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const activeSolution = SOLUTIONS[activeSolutionIdx];

  return (
    <div id="atas" className="min-h-screen bg-[#F4FAF9] text-[#183B56]">
      {/* Sticky Dark Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0F273A]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#atas" aria-label="PASARIN ke atas" className="shrink-0">
            <Logo inverted />
          </a>

          {/* Center Nav Links + Portal Mitra Pill */}
          <nav
            aria-label="Navigasi halaman utama"
            className="hidden items-center gap-6 text-sm font-semibold text-slate-300 md:flex"
          >
            <button
              type="button"
              onClick={() => navigate('/mitra')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#087E83]/60 bg-[#087E83]/20 px-3.5 py-1.5 text-xs font-bold text-[#9BE2DC] transition-colors hover:bg-[#087E83]/35 hover:text-white"
            >
              <Store className="h-3.5 w-3.5" aria-hidden="true" />
              Portal Mitra Toko
            </button>
            <a href="#fitur" className="transition-colors hover:text-white">
              Fitur
            </a>
            <a href="#solusi" className="transition-colors hover:text-white">
              Solusi
            </a>
            <a href="#demo" className="transition-colors hover:text-white">
              Demo
            </a>
            <a href="#faq" className="transition-colors hover:text-white">
              FAQ
            </a>
          </nav>

          {/* Right Corner Actions: Masuk + Coba Demo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="min-h-[40px] rounded-xl border border-white/25 bg-white/5 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:border-white/60 hover:bg-white/10 sm:px-4 sm:text-sm"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => onStartDemo()}
              className="hidden min-h-[40px] items-center justify-center rounded-xl bg-[#087E83] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#06666A] sm:inline-flex sm:text-sm"
            >
              Coba Demo
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 text-white hover:bg-white/10 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="space-y-2 border-t border-white/10 bg-[#0F273A] px-4 py-4 md:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/mitra');
              }}
              className="flex w-full items-center gap-2 rounded-xl border border-[#087E83]/50 bg-[#087E83]/20 px-3 py-2.5 text-sm font-bold text-[#9BE2DC]"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              Portal Mitra Toko
            </button>
            <a
              href="#fitur"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Fitur
            </a>
            <a
              href="#solusi"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Solusi
            </a>
            <a
              href="#demo"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Demo
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              FAQ
            </a>
            <div className="border-t border-white/10 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onStartDemo();
                }}
                className="min-h-[44px] w-full rounded-xl bg-[#087E83] py-3 text-sm font-bold text-white hover:bg-[#06666A]"
              >
                Coba Demo Langsung
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero Section (Dark Navy-Teal) */}
        <section className="bg-[#0F273A] py-16 text-white sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-[#FBBF24]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Smart Budget Planning &amp; Shopping Optimizer</span>
              </div>

              <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl">
                Satu sistem untuk seluruh urusan{' '}
                <span className="text-[#FBBF24]">
                  belanja hemat sesuai budget.
                </span>
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Atur batas pengeluaran, susun daftar belanja prioritas,
                bandingkan harga antar-toko beserta ongkos jalan, dan temukan
                strategi belanja paling hemat dalam satu aplikasi web.
              </p>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onStartDemo()}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#087E83] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Coba Demo Gratis
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60 hover:bg-white/10"
                >
                  Masuk ke Akun
                </button>
              </div>
            </div>

            {/* 4 Factual Capability Cards */}
            <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-xl font-extrabold text-white sm:text-2xl">
                  3 Strategi
                </p>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Paling Hemat, Paling Praktis, dan Sesuai Prioritas
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-xl font-extrabold text-[#FBBF24] sm:text-2xl">
                  Rp/kg &amp; Rp/L
                </p>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Normalisasi harga satuan antar-kemasan otomatis
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-xl font-extrabold text-white sm:text-2xl">
                  + Ongkos Jalan
                </p>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Biaya transportasi toko ikut dihitung di Optimizer
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-xl font-extrabold text-white sm:text-2xl">
                  4 Periode
                </p>
                <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                  Harian, Mingguan, Bulanan, hingga Sesuai Kebutuhan
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Breakdown (#fitur) - White */}
        <section id="fitur" className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <h2 className="text-2xl font-extrabold text-[#183B56] sm:text-3xl">
                Dibangun untuk cara belanja harian yang nyata
              </h2>
              <p className="text-sm text-[#526D82] sm:text-base">
                Bukan sekadar catatan pengeluaran. PASARIN membantu Anda
                mengambil keputusan sebelum uang keluar.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="space-y-3 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-6"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#087E83] text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-base font-extrabold text-[#183B56]">
                      {feat.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#526D82]">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive Solutions (#solusi) - Dark Navy */}
        <section id="solusi" className="bg-[#0F273A] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Solusi untuk setiap gaya belanja Anda
              </h2>
              <p className="text-sm text-slate-300 sm:text-base">
                Pilih profil di bawah untuk melihat bagaimana PASARIN
                menyesuaikan perencanaan anggaran Anda.
              </p>
            </div>

            {/* 4 Interactive Tabs */}
            <div
              role="tablist"
              aria-label="Pilih profil pengguna"
              className="grid grid-cols-2 gap-3 lg:grid-cols-4"
            >
              {SOLUTIONS.map((sol, idx) => {
                const Icon = sol.icon;
                const isActive = idx === activeSolutionIdx;
                return (
                  <button
                    key={sol.segment}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSolutionIdx(idx)}
                    className={`flex min-h-[56px] items-center gap-2.5 rounded-2xl border p-4 text-left transition-colors ${
                      isActive
                        ? 'border-[#FBBF24] bg-white/10 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        isActive ? 'text-[#FBBF24]' : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold sm:text-sm">
                      {sol.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Detail Panel */}
            <div className="grid grid-cols-1 gap-8 rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                    Tantangan yang Biasa Terjadi
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                    {activeSolution.problem}
                  </p>
                </div>

                <div>
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#6EE7B7]">
                    Yang PASARIN Kerjakan
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-200">
                    {activeSolution.actions.map((act) => (
                      <li key={act} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]"
                          aria-hidden="true"
                        />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Fitur yang Paling Terpakai
                  </p>
                  {activeSolution.highlights.map((hl) => (
                    <div
                      key={hl}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0F273A]/80 px-4 py-3 text-xs font-semibold text-white sm:text-sm"
                    >
                      <BarChart3
                        className="h-4 w-4 shrink-0 text-[#5EEAD4]"
                        aria-hidden="true"
                      />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-4 text-xs text-amber-100 sm:text-sm">
                  {activeSolution.strategyNote}
                </div>

                <button
                  type="button"
                  onClick={() => onStartDemo(activeSolution.segment)}
                  className="min-h-[48px] w-full rounded-xl bg-[#087E83] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
                >
                  Coba dengan Profil {activeSolution.label}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Live Demo Section (#demo) - White */}
        <section id="demo" className="bg-white py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-4 lg:col-span-6">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#087E83]">
                Langsung Bisa Dicoba
              </p>
              <h2 className="text-2xl font-extrabold text-[#183B56] sm:text-3xl">
                Uji seluruh alur belanja tanpa perlu daftar dulu
              </h2>
              <p className="text-sm leading-relaxed text-[#526D82] sm:text-base">
                Mode demo sudah dilengkapi contoh anggaran mingguan, 5 barang
                kebutuhan, 3 toko sekitar, dan asisten chat. Anda bisa mengubah
                budget, menambah barang, mengecek harga per kg/L, hingga
                menerapkan strategi di Optimizer.
              </p>
            </div>

            <div className="space-y-5 rounded-3xl border border-[#DCEEEB] bg-[#F4FAF9] p-6 sm:p-7 lg:col-span-6">
              <h3 className="text-base font-extrabold text-[#183B56]">
                Ringkasan Akses Demo
              </h3>
              <div className="space-y-2 rounded-2xl bg-[#0F273A] p-4 text-xs text-slate-200 sm:text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Akun Demo</span>
                  <span className="font-bold text-white">Raka Pratama</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Profil Awal</span>
                  <span className="font-bold text-white">
                    Mahasiswa - Anak Kos
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Budget Awal</span>
                  <span className="tabular-nums font-bold text-[#FBBF24]">
                    Rp150.000 / Mingguan
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Penyimpanan</span>
                  <span className="font-bold text-white">
                    Lokal di Browser (Reset kapan saja)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onStartDemo()}
                  className="min-h-[46px] rounded-xl bg-[#087E83] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
                >
                  Buka Demo Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="min-h-[46px] rounded-xl border border-[#183B56] bg-white py-3.5 text-sm font-bold text-[#183B56] transition-colors hover:bg-[#183B56] hover:text-white"
                >
                  Buat Akun Sendiri
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordion (#faq) - Mint Canvas */}
        <section id="faq" className="bg-[#F4FAF9] py-16 sm:py-20">
          <div className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6 lg:px-8">
            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-extrabold text-[#183B56] sm:text-3xl">
                Tanya Jawab
              </h2>
              <p className="text-sm text-[#526D82]">
                Pertanyaan umum seputar cara kerja PASARIN.
              </p>
            </div>

            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#183B56] transition-colors hover:bg-[#F4FAF9]/60 sm:text-base"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#526D82] transition-transform ${
                          isOpen ? 'rotate-180 text-[#087E83]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#DCEEEB] px-5 pb-4 pt-3 text-sm leading-relaxed text-[#526D82]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Conversion CTA */}
        <section className="border-b border-white/10 bg-[#0F273A] py-16 text-white">
          <div className="mx-auto max-w-3xl space-y-5 px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Siap membuat belanja harian lebih terukur dan hemat?
            </h2>
            <p className="text-sm text-slate-300 sm:text-base">
              Mulai dari mode demo atau masuk untuk menyimpan rencana anggaran
              Anda sendiri.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => onStartDemo()}
                className="min-h-[48px] rounded-xl bg-[#087E83] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
              >
                Coba Demo Gratis
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="min-h-[48px] rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60 hover:bg-white/10"
              >
                Masuk ke Akun
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#0F273A] py-12 text-slate-300">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-8 md:grid-cols-3">
            <div className="space-y-3">
              <Logo inverted />
              <p className="text-xs leading-relaxed text-slate-400">
                PASARIN fokus pada perencanaan budget belanja, perbandingan
                harga beserta ongkos transportasi, dan optimasi strategi
                belanja. Bukan aplikasi pinjaman atau kredit.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-white">
                Navigasi
              </p>
              <ul className="space-y-2">
                <li>
                  <a href="#fitur" className="hover:text-white">
                    Fitur Utama
                  </a>
                </li>
                <li>
                  <a href="#solusi" className="hover:text-white">
                    Solusi Profil
                  </a>
                </li>
                <li>
                  <a href="#demo" className="hover:text-white">
                    Akses Demo
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white">
                    Tanya Jawab
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-white">
                Aplikasi Web
              </p>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="hover:text-white"
                  >
                    Masuk Akun
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="hover:text-white"
                  >
                    Daftar Akun Baru
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/mitra')}
                    className="hover:text-white"
                  >
                    Portal Mitra Toko
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <p className="pt-6 text-center text-xs text-slate-400">
            PASARIN v1.0 Web App - Smart Budget Shopping
          </p>
        </div>
      </footer>
    </div>
  );
}
