import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Bell, LogOut, Store, Pencil, MapPin, Phone, Tag, ShieldCheck, X, MessageSquareHeart } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { STORE_HERO_IMG } from '../data';
import { Field, inputCls } from './Register';
import { FeedbackModal } from '../../components/FeedbackModal';

export function MitraProfile() {
  const nav = useNavigate();
  const { state, logout, updateProfile, setNotificationsEnabled } = useMitra();
  const { profile } = state;
  const [editing, setEditing] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [form, setForm] = useState({
    storeName: profile.storeName,
    storeType: profile.storeType,
    address: profile.address,
    contact: profile.contact,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const openEdit = () => {
    setForm({ storeName: profile.storeName, storeType: profile.storeType, address: profile.address, contact: profile.contact });
    setEditing(true);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.storeName.trim()) er.storeName = 'Nama toko wajib diisi.';
    if (!form.storeType.trim()) er.storeType = 'Kategori wajib diisi.';
    if (!form.address.trim()) er.address = 'Alamat wajib diisi.';
    if (!form.contact.trim()) er.contact = 'Kontak wajib diisi.';
    setErrors(er);
    if (Object.keys(er).length) return;
    updateProfile(form);
    setEditing(false);
  };

  return (
    <div className="min-h-screen bg-[#F4FAF9]">
      <MitraTopBar title="Profil Toko" subtitle="Kelola informasi toko dan pengaturan akun mitra." />

      <div className="mx-auto max-w-[1080px] space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
          <div className="relative h-40 sm:h-52">
            <img src={STORE_HERO_IMG} alt="Toko" className="h-full w-full object-cover" />
            <div className="brand-gradient absolute inset-0 opacity-85 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2028]/60 to-transparent" />
            <div className="absolute bottom-[-28px] left-5 sm:left-6">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-white shadow-[0_8px_24px_rgba(24,59,86,0.16)]">
                <Store className="h-9 w-9 text-[#087E83]" aria-hidden="true" />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-4 px-5 pb-5 pt-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#183B56]">{profile.storeName}</h1>
                {profile.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-bold text-[#15803D]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Terverifikasi
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-[#526D82]">{profile.storeType}</p>
            </div>
            <button
              type="button"
              onClick={openEdit}
              className="inline-flex h-11 items-center gap-2 self-start rounded-xl bg-[#087E83] px-5 text-sm font-extrabold text-white transition-colors hover:bg-[#06666A]"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" /> Ubah Profil Toko
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
              <div className="border-b border-[#EEF6F4] px-5 py-4">
                <h2 className="text-base font-extrabold text-[#183B56]">Informasi Toko</h2>
              </div>
              <div className="divide-y divide-[#EEF6F4]">
                <InfoRow icon={<Tag className="h-4 w-4" />} label="Kategori" value={profile.storeType} />
                <InfoRow icon={<MapPin className="h-4 w-4" />} label="Alamat" value={profile.address} />
                <InfoRow icon={<Phone className="h-4 w-4" />} label="Kontak" value={profile.contact} />
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="divide-y divide-[#EEF6F4] overflow-hidden rounded-2xl border border-[#DCEEEB] bg-white shadow-[0_2px_8px_rgba(24,59,86,0.04)]">
              <MenuRow icon={<Pencil className="h-4 w-4" />} label="Ubah Profil Toko" onClick={openEdit} />
              <MenuRow icon={<Bell className="h-4 w-4" />} label="Pengaturan Notifikasi" onClick={() => setNotifOpen(true)} />
              <MenuRow icon={<MessageSquareHeart className="h-4 w-4" />} label="Bantuan & Masukan" onClick={() => setFeedbackOpen(true)} />
              <button
                type="button"
                onClick={() => nav('/')}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F4FAF9]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
                  <Store className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex-1 text-sm font-semibold text-[#183B56]">Ke Mode Pembeli</span>
                <ChevronRight className="h-4 w-4 text-[#8AA0AE]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-red-50/60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex-1 text-sm font-semibold text-red-600">Keluar</span>
                <ChevronRight className="h-4 w-4 text-red-300" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#183B56]/40 p-0 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#183B56]">Ubah Profil Toko</h3>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#526D82] hover:bg-[#F4FAF9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={save} className="space-y-4">
              <Field label="Nama Toko" required error={errors.storeName}>
                <input
                  value={form.storeName}
                  onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))}
                  className={inputCls(!!errors.storeName) + ' pl-4'}
                />
              </Field>
              <Field label="Kategori" required error={errors.storeType}>
                <input
                  value={form.storeType}
                  onChange={(e) => setForm((p) => ({ ...p, storeType: e.target.value }))}
                  className={inputCls(!!errors.storeType) + ' pl-4'}
                />
              </Field>
              <Field label="Alamat" required error={errors.address}>
                <textarea
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  rows={3}
                  className={inputCls(!!errors.address) + ' min-h-[84px] resize-none pl-4 py-3'}
                />
              </Field>
              <Field label="Kontak (Email/HP)" required error={errors.contact}>
                <input
                  value={form.contact}
                  onChange={(e) => setForm((p) => ({ ...p, contact: e.target.value }))}
                  className={inputCls(!!errors.contact) + ' pl-4'}
                />
              </Field>
              <button
                type="submit"
                className="h-[50px] w-full rounded-xl bg-[#087E83] text-[15px] font-extrabold text-white transition-colors hover:bg-[#06666A]"
              >
                Simpan Perubahan
              </button>
            </form>
          </div>
        </div>
      )}

      {notifOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#183B56]/40 p-0 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="w-full max-w-[480px] rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#183B56]">Pengaturan Notifikasi</h3>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#526D82] hover:bg-[#F4FAF9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#DCEEEB] bg-[#F4FAF9] p-4">
              <div>
                <p className="text-sm font-bold text-[#183B56]">Notifikasi Aktivitas</p>
                <p className="mt-0.5 text-xs text-[#526D82]">Terima info pesanan, ulasan, dan performa toko.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.notificationsEnabled}
                aria-label="Notifikasi aktivitas"
                onClick={() => setNotificationsEnabled(!state.notificationsEnabled)}
                className={
                  'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' +
                  (state.notificationsEnabled ? 'bg-[#087E83]' : 'bg-[#C5E5DF]')
                }
              >
                <span
                  className={
                    'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' +
                    (state.notificationsEnabled ? 'translate-x-6' : 'translate-x-1')
                  }
                />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setNotifOpen(false)}
              className="mt-5 h-12 w-full rounded-xl bg-[#087E83] text-sm font-bold text-white transition-colors hover:bg-[#06666A]"
            >
              Selesai
            </button>
          </div>
        </div>
      )}

      {confirmLogout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B56]/40 p-6 backdrop-blur-sm">
          <div className="w-full max-w-[380px] rounded-2xl border border-[#DCEEEB] bg-white p-5 shadow-xl">
            <h3 className="text-base font-extrabold text-[#183B56]">Keluar dari Akun?</h3>
            <p className="mt-2 text-sm text-[#526D82]">Anda perlu masuk kembali untuk mengelola toko.</p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="h-11 flex-1 rounded-xl border border-[#DCEEEB] text-sm font-bold text-[#183B56] transition-colors hover:border-[#087E83] hover:text-[#087E83]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  nav('/mitra/masuk');
                }}
                className="h-11 flex-1 rounded-xl bg-red-500 text-sm font-bold text-white transition-colors hover:bg-red-600"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      <FeedbackModal
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        defaultEmail={profile.contact.includes('@') ? profile.contact : ''}
        source="mitra"
      />
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 px-5 py-4">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-[#526D82]">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-[#183B56]">{value}</p>
      </div>
    </div>
  );
}

function MenuRow({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F4FAF9]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F4] text-[#087E83]">
        {icon}
      </span>
      <span className="flex-1 text-sm font-semibold text-[#183B56]">{label}</span>
      <ChevronRight className="h-4 w-4 text-[#8AA0AE]" aria-hidden="true" />
    </button>
  );
}
