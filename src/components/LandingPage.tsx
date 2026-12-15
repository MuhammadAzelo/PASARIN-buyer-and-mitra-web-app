import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  Home,
  MapPin,
  Menu,
  MessageSquare,
  Package,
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
import { formatRupiah } from '../utils/format';
import { Logo } from './Logo';

interface LandingPageProps {
  onOpenAuth: (initialTab?: 'login' | 'register', segment?: UserSegment) => void;
  onStartDemo: (segment?: UserSegment) => void;
}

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
      'Uang saku mingguan sering habis sebelum waktunya karena belanja tanpa prioritas dan tidak menghitung ongkos ojek ke pasar yang jauh.',
    actions: [
      'Pisahkan kebutuhan pokok (Utama) dari camilan atau stok tambahan.',
      'Hitung apakah selisih harga pasar sebanding dengan ongkos jalan PP.',
      'Pantau sisa budget kos tiap minggu dengan peringatan otomatis 85%.',
    ],
    highlights: [
      'Preset anggaran mingguan Rp100 rb hingga Rp150 rb',
      'Strategi Paling Hemat berbasis kombinasi toko dekat kos',
      'Notifikasi over-budget sebelum uang benar-benar keluar',
    ],
    strategyNote:
      'Saat ongkos perjalanan ikut dihitung, kombinasi 2 toko dekat kos sering lebih hemat daripada ke pasar jauh.',
  },
  {
    segment: 'Rumah Tangga',
    label: 'Rumah Tangga',
    icon: Home,
    problem:
      'Ukuran kemasan yang berbeda (3 kg vs 1 kg, 400 ml vs 1 L) membuat sulit melihat toko mana yang benar-benar menawarkan harga satuan termurah.',
    actions: [
      'Bandingkan harga secara adil lewat normalisasi otomatis Rp/kg dan Rp/L.',
      'Saring toko dengan centang banyak barang sekaligus agar tidak keliling cari stok kosong.',
      'Catat seluruh belanja ke Riwayat Belanja yang sinkron dengan periode Bulanan.',
    ],
    highlights: [
      'Normalisasi harga kemasan otomatis (gr ke kg, ml ke L)',
      'Filter ketersediaan stok lintas toko secara real-time',
      'Struk digital per barang dan analisis Laporan Hemat',
    ],
    strategyNote:
      'Strategi Paling Praktis menyusun 1 kali kunjungan ke toko yang stok seluruh daftarnya tersedia.',
  },
  {
    segment: 'Pekerja Kantoran',
    label: 'Pekerja Kantoran',
    icon: Briefcase,
    problem:
      'Jadwal kerja padat membuat belanja sering impulsif di minimarket terdekat tanpa mengetahui selisih harga maupun estimasi penghematannya.',
    actions: [
      'Susun daftar cepat dari katalog kategori yang sudah terstruktur rapi.',
      'Gunakan Strategi Paling Praktis untuk 1 kali mampir pulang kerja.',
      'Tanyakan status sisa anggaran lewat Asisten AI PASARIN.',
    ],
    highlights: [
      'Katalog kebutuhan siap pilih dalam 1 klik',
      'Perbandingan 1 toko vs multi-toko secara instan',
      'Grafik mingguan budget terhadap pengeluaran aktual',
    ],
    strategyNote:
      'Belanja tetap efisien tanpa perlu menyisihkan waktu ekstra untuk keliling banyak toko.',
  },
  {
    segment: 'Perencana Harian',
    label: 'Perencana Harian',
    icon: UserCheck,
    problem:
      'Pengeluaran harian kecil sering tidak terasa sampai totalnya melewati batas anggaran yang sudah direncanakan di awal.',
    actions: [
      'Atur periode Harian dan pantau transaksi hari ini secara langsung.',
      'Ceklis barang yang sudah masuk keranjang agar Optimizer hanya menghitung sisanya.',
      'Aktifkan Strategi Sesuai Prioritas saat anggaran sedang ketat.',
    ],
    highlights: [
      'Sinkronisasi periode Harian di Beranda, Riwayat, dan Laporan Hemat',
      'Opsi Optimizer: hanya hitung barang yang belum dibeli',
      'Penyimpanan lokal cepat tanpa menunggu loading server',
    ],
    strategyNote:
      'Setiap keputusan belanja kecil tetap terukur dan terjaga dalam batas aman.',
  },
];

const FAQS = [
  {
    q: 'Apakah PASARIN aplikasi pinjaman atau kredit?',
    a: 'Bukan. PASARIN sepenuhnya berfokus pada perencanaan budget belanja, perbandingan harga beserta ongkos transportasi, pengecekan stok, dan optimasi strategi belanja harian.',
  },
  {
    q: 'Bagaimana Smart Shopping Optimizer menghitung ongkos jalan?',
    a: 'Optimizer menggabungkan total harga barang di tiap toko dengan ongkos transportasi toko tersebut. Jika memilih kombinasi 2 toko, ongkos kedua toko ikut dihitung. Opsi ini bisa diaktifkan atau dimatikan di Profil.',
  },
  {
    q: 'Bagaimana cara kerja filter penyempitan toko & informasi stok?',
    a: 'Di halaman Banding Harga, Anda bisa mencentang beberapa barang sekaligus. Semakin banyak barang yang dicentang, daftar toko otomatis menyempit hanya ke toko yang memiliki stok seluruh barang tersebut.',
  },
  {
    q: 'Apa bedanya akun Pengguna dan Mitra Toko?',
    a: 'Akun Pengguna dipakai pembeli untuk mengatur budget, daftar belanja, dan mencari strategi hemat. Akun Mitra Toko dipakai pemilik toko/warung di Portal Mitra untuk mengelola produk dan pembaruan harga.',
  },
  {
    q: 'Di mana data anggaran dan daftar belanja saya disimpan?',
    a: 'Pada versi web ini, seluruh data tersimpan lokal di browser Anda melalui localStorage sehingga tetap aman saat halaman di-refresh, dan bisa di-reset ke data demo kapan saja.',
  },
];

const HERO_PREVIEW_ITEMS = [
  { name: 'Beras Ramos 3 kg', store: 'Indomaret Veteran', price: 44500, unit: 'Rp14.833/kg', stock: 'Stok 14' },
  { name: 'Telur Ayam 1 kg', store: 'Indomaret Veteran', price: 26000, unit: 'Rp26.000/kg', stock: 'Stok 9' },
  { name: 'Minyak Goreng 1 L', store: 'Alfamart Soetta', price: 15500, unit: 'Rp15.500/L', stock: 'Stok 15' },
  { name: 'Sabun Cair 400ml', store: 'Alfamart Soetta', price: 14500, unit: 'Rp36.250/L', stock: 'Stok 10' },
];

export function LandingPage({ onOpenAuth, onStartDemo }: LandingPageProps) {
  const navigate = useNavigate();
  const [activeSolutionIdx, setActiveSolutionIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Hero Mini-Simulator state
  const [previewBudget, setPreviewBudget] = useState<120000 | 150000>(150000);
  const [previewIncludeTransport, setPreviewIncludeTransport] = useState(true);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const activeSolution = SOLUTIONS[activeSolutionIdx];
  const previewItemsSum = HERO_PREVIEW_ITEMS.reduce((s, i) => s + i.price, 0); // 100500
  const previewTransport = previewIncludeTransport ? 3000 : 0;
  const previewTotal = previewItemsSum + previewTransport;
  const previewRemaining = previewBudget - previewTotal;
  const previewPercent = Math.min(100, Math.round((previewTotal / previewBudget) * 100));

  return (
    <div id="atas" className="min-h-screen bg-[#F4FAF9] text-[#183B56]">
      {/* Sticky Dark Top Navbar (Single glass accent in app) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B2133]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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
              className="inline-flex items-center gap-1.5 rounded-full border border-[#22C58B]/40 bg-[#087E83]/25 px-3.5 py-1.5 text-xs font-bold text-[#A7F3D0] transition-colors hover:border-[#22C58B]/80 hover:bg-[#087E83]/45 hover:text-white"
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
              Akun Demo
            </a>
            <a href="#faq" className="transition-colors hover:text-white">
              FAQ
            </a>
          </nav>

          {/* Right Corner Actions: Masuk + Coba Demo */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="min-h-[40px] rounded-xl border border-white/25 bg-white/5 px-4 py-2 text-xs font-bold text-white transition-colors hover:border-white/60 hover:bg-white/15 sm:text-sm"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => onStartDemo()}
              className="hidden min-h-[40px] items-center justify-center rounded-xl bg-[#087E83] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#06666A] sm:inline-flex sm:text-sm"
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
          <div className="space-y-2 border-t border-white/10 bg-[#0B2133] px-4 py-4 md:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('/mitra');
              }}
              className="flex w-full items-center gap-2 rounded-xl border border-[#22C58B]/40 bg-[#087E83]/25 px-3 py-2.5 text-sm font-bold text-[#A7F3D0]"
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
              Akun Demo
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
                Coba Demo Gratis
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Asymmetric Split Hero with Live Interactive Mini-Optimizer */}
        <section
          className="relative overflow-hidden py-14 text-white sm:py-20 lg:py-24"
          style={{
            background:
              'linear-gradient(155deg, #0B2133 0%, #102F45 58%, #0C3A44 100%)',
          }}
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Copy Column */}
              <div className="space-y-6 lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-semibold text-[#FBBF24]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Budgeting &amp; Belanja Bijak untuk Harian</span>
                </div>

                <h1 className="text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
                  Satu tempat untuk{' '}
                  <span className="text-[#FBBF24]">
                    belanja hemat tanpa lewat budget.
                  </span>
                </h1>

                <p className="max-w-xl text-base leading-relaxed text-slate-300">
                  Atur batas pengeluaran, cek ketersediaan stok antar-toko,
                  hitung harga per satuan beserta ongkos jalan, lalu jalankan
                  strategi paling hemat dalam 5 langkah yang jelas.
                </p>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onStartDemo()}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#087E83] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(8,126,131,0.35)] transition-colors hover:bg-[#06666A]"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Coba Demo Gratis
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:border-white/60 hover:bg-white/12"
                  >
                    Masuk ke Akun
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Concise verifiable highlights */}
                <div className="grid grid-cols-3 gap-3 border-t border-white/12 pt-5">
                  <div>
                    <p className="text-base font-extrabold text-white sm:text-lg">
                      3 Strategi
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Hemat, Praktis, Prioritas
                    </p>
                  </div>
                  <div className="border-l border-white/12 pl-3">
                    <p className="text-base font-extrabold text-[#FBBF24] sm:text-lg">
                      Rp/kg &amp; Rp/L
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Normalisasi satuan
                    </p>
                  </div>
                  <div className="border-l border-white/12 pl-3">
                    <p className="text-base font-extrabold text-[#6EE7B7] sm:text-lg">
                      Cek Stok
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Filter lintas toko
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Interactive Mini-Optimizer Card */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-white/15 bg-white p-5 text-[#183B56] shadow-[0_24px_60px_rgba(6,22,36,0.45)] sm:p-6">
                  {/* Preview Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCEEEB] pb-4">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#087E83]">
                        Simulasi Langsung Smart Optimizer
                      </p>
                      <h2 className="mt-0.5 text-base font-extrabold text-[#183B56]">
                        Strategi Paling Hemat (2 Toko Dekat Kos)
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-bold text-[#15803D]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Sesuai Budget
                    </span>
                  </div>

                  {/* Interactive Controls */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-[#526D82]">
                        Budget:
                      </span>
                      {([120000, 150000] as const).map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPreviewBudget(val)}
                          className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                            previewBudget === val
                              ? 'bg-[#087E83] text-white'
                              : 'bg-white text-[#183B56] hover:bg-[#E6F4F4]'
                          }`}
                        >
                          {val === 120000 ? 'Rp120 rb' : 'Rp150 rb'}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={previewIncludeTransport}
                      onClick={() => setPreviewIncludeTransport((v) => !v)}
                      className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        previewIncludeTransport
                          ? 'border-[#087E83] bg-[#E6F4F4] text-[#087E83]'
                          : 'border-[#DCEEEB] bg-white text-[#526D82]'
                      }`}
                    >
                      Ongkos Jalan: {previewIncludeTransport ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>

                  {/* Live Totals & Progress Bar */}
                  <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-2xl bg-[#0F273A] p-4 text-white">
                    <div>
                      <p className="text-[10px] text-slate-300">Total Belanja</p>
                      <p className="mt-0.5 text-base font-extrabold tabular-nums sm:text-lg">
                        {formatRupiah(previewTotal)}
                      </p>
                    </div>
                    <div className="border-l border-white/15 pl-3">
                      <p className="text-[10px] text-slate-300">Ongkos Jalan</p>
                      <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#9BE2DC] sm:text-lg">
                        {formatRupiah(previewTransport)}
                      </p>
                    </div>
                    <div className="border-l border-white/15 pl-3">
                      <p className="text-[10px] text-slate-300">Sisa Aman</p>
                      <p className="mt-0.5 text-base font-extrabold tabular-nums text-[#FBBF24] sm:text-lg">
                        {formatRupiah(previewRemaining)}
                      </p>
                    </div>
                    <div className="col-span-3 pt-2">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#22C58B] to-[#FBBF24] transition-all"
                          style={{ width: `${previewPercent}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] font-medium text-slate-300 tabular-nums">
                        {previewPercent}% dari budget {formatRupiah(previewBudget)} terpakai
                      </p>
                    </div>
                  </div>

                  {/* Itemized Stock & Unit Price Preview */}
                  <ul className="mt-4 divide-y divide-[#DCEEEB] text-xs">
                    {HERO_PREVIEW_ITEMS.map((item) => (
                      <li
                        key={item.name}
                        className="flex items-center justify-between gap-2 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#183B56]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#526D82]">
                            {item.store} ·{' '}
                            <span className="tabular-nums text-[#087E83] font-semibold">
                              {item.unit}
                            </span>
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="rounded-md bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                            {item.stock}
                          </span>
                          <span className="font-extrabold tabular-nums text-[#183B56]">
                            {formatRupiah(item.price)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onStartDemo()}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] px-4 py-3 text-xs font-extrabold text-white transition-colors hover:bg-[#06666A]"
                  >
                    Buka Simulasi Lengkap di Aplikasi
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Asymmetric Feature Showcase (#fitur) - White */}
        <section id="fitur" className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#087E83]">
                  Alur Terarah &amp; Fitur Nyata
                </p>
                <h2 className="text-2xl font-extrabold text-[#183B56] sm:text-3xl">
                  Dibangun agar belanja tidak bolak-balik dan tetap masuk budget
                </h2>
              </div>
              <p className="max-w-md text-sm text-[#526D82]">
                Setiap tahap saling terhubung dari penentuan batas anggaran
                hingga pencatatan riwayat transaksi otomatis.
              </p>
            </div>

            {/* Flagship Row: 5-Step Flow + Stock Filter Spotlight */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#DCEEEB] bg-[#F4FAF9] p-6 sm:p-7 lg:col-span-7">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#087E83] px-2.5 py-1 text-[11px] font-bold text-white">
                    <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                    Alur 5 Langkah Bertahap
                  </span>
                  <h3 className="text-xl font-extrabold text-[#183B56]">
                    Urutan kerja yang logis dari rencana sampai selesai belanja
                  </h3>
                  <p className="text-sm leading-relaxed text-[#526D82]">
                    Pengguna baru dipandu tahap demi tahap agar tidak bingung
                    harus mulai dari mana, dengan opsi buka semua tahap untuk
                    eksplorasi cepat.
                  </p>
                </div>

                <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                  {[
                    { n: '1', label: 'Atur Budget' },
                    { n: '2', label: 'Smart Optimizer' },
                    { n: '3', label: 'Banding Harga' },
                    { n: '4', label: 'Daftar Belanja' },
                    { n: '5', label: 'Riwayat Belanja' },
                  ].map((s) => (
                    <li
                      key={s.n}
                      className="flex items-center gap-2 rounded-xl border border-[#DCEEEB] bg-white px-3 py-2.5 sm:flex-col sm:items-start sm:gap-1.5"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E6F4F4] text-xs font-extrabold text-[#087E83]">
                        {s.n}
                      </span>
                      <span className="text-xs font-bold text-[#183B56]">
                        {s.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#C6E6E0] bg-[#EEF9F7] p-6 sm:p-7 lg:col-span-5">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#087E83]">
                    <Package className="h-3.5 w-3.5" aria-hidden="true" />
                    Filter Stok Lintas Toko
                  </span>
                  <h3 className="text-xl font-extrabold text-[#183B56]">
                    Centang barang, toko otomatis mengerucut
                  </h3>
                  <p className="text-sm leading-relaxed text-[#526D82]">
                    Semakin banyak barang yang dicentang, daftar toko makin
                    spesifik ke toko yang benar-benar menyediakan stok lengkap
                    sehingga Anda tidak pulang dengan tangan kosong.
                  </p>
                </div>

                <div className="space-y-2 rounded-2xl border border-[#DCEEEB] bg-white p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#183B56]">
                      3 barang dicentang
                    </span>
                    <span className="rounded-full bg-[#E6F4F4] px-2.5 py-0.5 text-[11px] font-extrabold text-[#087E83]">
                      2/5 toko cocok
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-[#F4FAF9] px-3 py-2">
                    <span className="font-bold text-[#183B56]">
                      Alfamart Soekarno Hatta
                    </span>
                    <span className="font-bold text-[#15803D]">
                      Stok 5/5 lengkap
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-[#F4FAF9] px-3 py-2">
                    <span className="font-bold text-[#183B56]">
                      Superindo Raya Dieng
                    </span>
                    <span className="font-bold text-[#15803D]">
                      Stok 5/5 lengkap
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Supporting Capabilities Strip (Varied compact horizontal cards) */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Scale,
                  title: 'Harga per Satuan',
                  text: 'Otomatis ubah kemasan gr ke /kg dan ml ke /L agar perbandingan ukuran berbeda tetap adil.',
                },
                {
                  icon: ClipboardList,
                  title: 'Prioritas & Over-Budget',
                  text: 'Peringatan jelas saat melampaui batas dengan solusi langsung ke Strategi Prioritas.',
                },
                {
                  icon: MapPin,
                  title: 'Toko Sekitar & Ulasan',
                  text: 'Lihat jarak, ongkos transportasi, rating, dan ulasan pembeli lain di setiap toko.',
                },
                {
                  icon: MessageSquare,
                  title: 'Asisten AI & Laporan Hemat',
                  text: 'Tanya saran cepat lewat chatbot AI dan pantau akumulasi hemat di grafik mingguan.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#DCEEEB] bg-white p-5 space-y-2.5"
                  >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-sm font-extrabold text-[#183B56]">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#526D82]">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: Interactive Persona Solutions (#solusi) - Dark Navy */}
        <section id="solusi" className="bg-[#0B2133] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl space-y-3 text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FBBF24]">
                Disesuaikan dengan Profil Anda
              </p>
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Solusi untuk setiap gaya belanja harian
              </h2>
              <p className="text-sm text-slate-300 sm:text-base">
                Pilih profil di bawah untuk melihat bagaimana PASARIN membantu
                mengatur anggaran dan strategi belanja Anda.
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
                        ? 'border-[#FBBF24] bg-white/12 text-white'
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
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B2133]/80 px-4 py-3 text-xs font-semibold text-white sm:text-sm"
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
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#087E83] py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
                >
                  Coba dengan Profil {activeSolution.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Dual-Role Demo Access (#demo) - White */}
        <section id="demo" className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#087E83]">
                Siap Diuji untuk Dua Role
              </p>
              <h2 className="text-2xl font-extrabold text-[#183B56] sm:text-3xl">
                Pilih akun demo Pengguna atau Portal Mitra Toko
              </h2>
              <p className="text-sm text-[#526D82] sm:text-base">
                Semua fitur bisa langsung dicoba menggunakan akun demo yang
                tersedia, atau buat akun baru dari halaman Masuk di pojok kanan.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Buyer Demo Card */}
              <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#DCEEEB] bg-[#F4FAF9] p-6 sm:p-7">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4F4] px-3 py-1 text-xs font-extrabold text-[#087E83]">
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Akun Pengguna (Pembeli)
                  </span>
                  <h3 className="text-xl font-extrabold text-[#183B56]">
                    Rencanakan budget, bandingkan stok, dan optimalkan belanja
                  </h3>
                  <div className="space-y-1.5 rounded-2xl bg-[#0F273A] p-4 text-xs text-slate-200">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Email Demo</span>
                      <span className="font-mono font-bold text-white">
                        raka.pratama@student.ac.id
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Kata Sandi</span>
                      <span className="font-mono font-bold text-[#FBBF24]">
                        pasarin2026
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onStartDemo()}
                    className="min-h-[46px] rounded-xl bg-[#087E83] py-3 text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
                  >
                    Masuk Demo Pengguna
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('register')}
                    className="min-h-[46px] rounded-xl border border-[#183B56] bg-white py-3 text-sm font-bold text-[#183B56] transition-colors hover:bg-[#183B56] hover:text-white"
                  >
                    Daftar Baru (Step 1)
                  </button>
                </div>
              </div>

              {/* Mitra Demo Card */}
              <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#183B56]/15 bg-[#0F273A] p-6 text-white sm:p-7">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-[#FBBF24]">
                    <Store className="h-3.5 w-3.5" aria-hidden="true" />
                    Portal Mitra (Pemilik Toko)
                  </span>
                  <h3 className="text-xl font-extrabold">
                    Kelola katalog produk, pembaruan harga, dan profil toko
                  </h3>
                  <div className="space-y-1.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-200">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Email Demo</span>
                      <span className="font-mono font-bold text-white">
                        tokosuksesjaya@gmail.com
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-400">Kata Sandi</span>
                      <span className="font-mono font-bold text-[#FBBF24]">
                        mitra123
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => navigate('/mitra')}
                    className="min-h-[46px] rounded-xl bg-[#F59E0B] py-3 text-sm font-extrabold text-[#0B2133] transition-colors hover:bg-[#D97706] hover:text-white"
                  >
                    Buka Portal Mitra
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="min-h-[46px] rounded-xl border border-white/25 bg-white/5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/15"
                  >
                    Login di Satu Halaman
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Split FAQ Accordion (#faq) - Mint Canvas */}
        <section id="faq" className="bg-[#F4FAF9] py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-3 lg:col-span-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#087E83]">
                Tanya Jawab
              </p>
              <h2 className="text-2xl font-extrabold text-[#183B56] sm:text-3xl">
                Hal yang sering ditanyakan sebelum mulai
              </h2>
              <p className="text-sm leading-relaxed text-[#526D82]">
                Masih ingin mencoba langsung? Masuk ke mode demo tanpa perlu
                registrasi untuk melihat alurnya.
              </p>
              <button
                type="button"
                onClick={() => onStartDemo()}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#087E83] bg-white px-4 py-2 text-xs font-bold text-[#087E83] transition-colors hover:bg-[#E6F4F4]"
              >
                Coba Demo Sekarang
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 lg:col-span-8">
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
                      className="flex min-h-[54px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#183B56] transition-colors hover:bg-[#F4FAF9]/60 sm:text-base"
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
        <section className="border-b border-white/10 bg-[#0B2133] py-16 text-white">
          <div className="mx-auto max-w-3xl space-y-5 px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Mulai belanja lebih terencana dan hemat hari ini.
            </h2>
            <p className="text-sm text-slate-300 sm:text-base">
              Coba langsung dengan akun demo atau masuk menggunakan akun
              Pengguna maupun Mitra Toko Anda.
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
      <footer className="bg-[#0B2133] py-12 text-slate-300">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 border-b border-white/10 pb-8 md:grid-cols-3">
            <div className="space-y-3">
              <Logo inverted />
              <p className="text-xs leading-relaxed text-slate-400">
                PASARIN fokus pada perencanaan budget belanja, perbandingan
                harga dan stok antar-toko beserta ongkos jalan, serta optimasi
                strategi belanja. Bukan aplikasi pinjaman atau kredit.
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
                    Akun Demo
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
                Akses Aplikasi
              </p>
              <ul className="space-y-2">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="hover:text-white"
                  >
                    Masuk Pengguna / Mitra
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
            PASARIN v1.0 Web App - Budgeting &amp; Belanja Bijak
          </p>
        </div>
      </footer>
    </div>
  );
}
