import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Bell, LogOut, Store, Pencil, MapPin, Phone, Tag, ShieldCheck, X } from 'lucide-react';
import { MitraTopBar } from '../components/shell';
import { useMitra } from '../MitraContext';
import { STORE_HERO_IMG } from '../data';
import { Field, inputCls } from './Register';

export function MitraProfile() {
  const nav = useNavigate();
  const { state, logout, updateProfile, setNotificationsEnabled } = useMitra();
  const { profile } = state;
  const [editing, setEditing] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [form, setForm] = useState({
    storeName: profile.storeName,
    storeType: profile.storeType,
    address: profile.address,
    contact: profile.contact,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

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
    <div className="min-h-screen bg-[#DDF3EF]">
      <MitraTopBar title="Profil Toko" subtitle="Kelola informasi toko dan pengaturan akun mitra." />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="bg-white rounded-2xl border border-[#EBE3D5] overflow-hidden">
          <div className="relative h-40 sm:h-52 bg-[#1E2A4A]">
            <img src={STORE_HERO_IMG} alt="Toko" className="w-full h-full object-cover opacity-35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E2A4A]/70 to-transparent" />
            <div className="absolute left-5 sm:left-6 bottom-[-28px]">
              <div className="h-20 w-20 rounded-2xl bg-white shadow-lg flex items-center justify-center border-4 border-white">
                <Store className="w-9 h-9 text-[#F5B82E]" />
              </div>
            </div>
          </div>
          <div className="pt-10 px-5 sm:px-6 pb-5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-extrabold text-[#1E2A4A]">{profile.storeName}</h1>
                {profile.verified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" /> Terverifikasi
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-1">{profile.storeType}</p>
            </div>
            <button type="button" onClick={() => { setForm({ storeName: profile.storeName, storeType: profile.storeType, address: profile.address, contact: profile.contact }); setEditing(true); }} className="h-11 px-5 rounded-xl bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-sm inline-flex items-center gap-2 self-start">
              <Pencil className="w-4 h-4" /> Ubah Profil Toko
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-[#EBE3D5] shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-[#EEF9F7]">
                <h2 className="text-base font-extrabold text-[#1E2A4A]">Informasi Toko</h2>
              </div>
              <div className="divide-y divide-[#EEF9F7]">
                <InfoRow icon={<Tag className="w-4 h-4" />} label="Kategori" value={profile.storeType} />
                <InfoRow icon={<MapPin className="w-4 h-4" />} label="Alamat" value={profile.address} />
                <InfoRow icon={<Phone className="w-4 h-4" />} label="Kontak" value={profile.contact} />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-[#EBE3D5] shadow-sm overflow-hidden divide-y divide-[#EEF9F7]">
              <MenuRow icon={<Pencil className="w-4 h-4" />} label="Ubah Profil Toko" onClick={() => { setForm({ storeName: profile.storeName, storeType: profile.storeType, address: profile.address, contact: profile.contact }); setEditing(true); }} />
              <MenuRow icon={<Bell className="w-4 h-4" />} label="Pengaturan Notifikasi" onClick={() => setNotifOpen(true)} />
              <button type="button" onClick={() => nav('/')} className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-[#DDF3EF]">
                <span className="h-9 w-9 rounded-xl bg-[#FFF8E7] text-[#F5B82E] flex items-center justify-center shrink-0"><Store className="w-4 h-4" /></span>
                <span className="flex-1 text-sm font-semibold text-[#1F2937]">Ke Mode Pembeli</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
              <button type="button" onClick={() => setConfirmLogout(true)} className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-red-50/50">
                <span className="h-9 w-9 rounded-xl bg-red-50 text-red-500 flex items-center justify-center shrink-0"><LogOut className="w-4 h-4" /></span>
                <span className="flex-1 text-sm font-semibold text-red-600">Keluar</span>
                <ChevronRight className="w-4 h-4 text-red-300" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-6">
          <div className="w-full max-w-[560px] bg-white rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[#1E2A4A]">Ubah Profil Toko</h3>
              <button type="button" onClick={() => setEditing(false)} aria-label="Tutup" className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-[#F7F7F5] text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={save} className="space-y-4">
              <Field label="Nama Toko" required error={errors.storeName}>
                <input value={form.storeName} onChange={(e) => setForm((p) => ({ ...p, storeName: e.target.value }))} className={inputCls(!!errors.storeName) + ' pl-4'} />
              </Field>
              <Field label="Kategori" required error={errors.storeType}>
                <input value={form.storeType} onChange={(e) => setForm((p) => ({ ...p, storeType: e.target.value }))} className={inputCls(!!errors.storeType) + ' pl-4'} />
              </Field>
              <Field label="Alamat" required error={errors.address}>
                <textarea value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} rows={3} className={inputCls(!!errors.address) + ' pl-4 py-3 min-h-[84px] resize-none'} />
              </Field>
              <Field label="Kontak (Email/HP)" required error={errors.contact}>
                <input value={form.contact} onChange={(e) => setForm((p) => ({ ...p, contact: e.target.value }))} className={inputCls(!!errors.contact) + ' pl-4'} />
              </Field>
              <button type="submit" className="w-full h-[50px] rounded-xl bg-[#F5B82E] hover:bg-[#E9A23B] text-[#1E2A4A] font-extrabold text-[15px]">Simpan Perubahan</button>
            </form>
          </div>
        </div>
      )}

      {notifOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-6">
          <div className="w-full max-w-[480px] bg-white rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[#1E2A4A]">Pengaturan Notifikasi</h3>
              <button type="button" onClick={() => setNotifOpen(false)} aria-label="Tutup" className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-[#F7F7F5] text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <div className="bg-[#FAF8F4] rounded-2xl border border-[#ECE6DA] p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#1F2937]">Notifikasi Aktivitas</p>
                <p className="text-xs text-slate-500 mt-0.5">Terima info pesanan, ulasan, dan performa toko.</p>
              </div>
              <button type="button" role="switch" aria-checked={state.notificationsEnabled} aria-label="Notifikasi aktivitas" onClick={() => setNotificationsEnabled(!state.notificationsEnabled)}
                className={'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ' + (state.notificationsEnabled ? 'bg-[#F5B82E]' : 'bg-slate-300')}>
                <span className={'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' + (state.notificationsEnabled ? 'translate-x-6' : 'translate-x-1')} />
              </button>
            </div>
            <button type="button" onClick={() => setNotifOpen(false)} className="mt-5 w-full h-12 rounded-xl bg-[#1E2A4A] text-white font-bold text-sm">Selesai</button>
          </div>
        </div>
      )}

      {confirmLogout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <div className="w-full max-w-[360px] bg-white rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-extrabold text-[#1E2A4A]">Keluar dari Akun?</h3>
            <p className="text-sm text-slate-600 mt-2">Anda perlu masuk kembali untuk mengelola toko.</p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setConfirmLogout(false)} className="flex-1 h-11 rounded-xl border border-[#D6D2CA] text-[#1E2A4A] font-bold text-sm">Batal</button>
              <button type="button" onClick={() => { logout(); nav('/mitra/masuk'); }} className="flex-1 h-11 rounded-xl bg-red-500 text-white font-bold text-sm">Keluar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="px-5 py-4 flex items-start gap-3">
      <span className="mt-0.5 text-[#F5B82E] shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] text-slate-400 font-medium">{label}</p>
        <p className="text-sm text-[#1F2937] mt-0.5 leading-relaxed">{value}</p>
      </div>
    </div>
  );
}

function MenuRow({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="w-full px-4 py-3.5 flex items-center gap-3 text-left hover:bg-[#DDF3EF]">
      <span className="h-9 w-9 rounded-xl bg-[#FFF8E7] text-[#F5B82E] flex items-center justify-center shrink-0">{icon}</span>
      <span className="flex-1 text-sm font-semibold text-[#1F2937]">{label}</span>
      <ChevronRight className="w-4 h-4 text-slate-400" />
    </button>
  );
}
