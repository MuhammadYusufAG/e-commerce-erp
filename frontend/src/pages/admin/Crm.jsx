import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context.js';
import RequiredMark from '../../components/RequiredMark.jsx';
import InteractionLog from '../../components/InteractionLog.jsx';
import { whatsappUrl } from '../../utils/store-info.js';

const STATUSES = {
  baru: 'Baru',
  dihubungi: 'Sudah dihubungi',
  tertarik: 'Tertarik',
  'jadi_pelanggan': 'Jadi pelanggan',
  'tidak_tertarik': 'Tidak tertarik',
};
const SOURCES = {
  instagram: 'Instagram', whatsapp: 'WhatsApp', toko: 'Datang ke toko', website: 'Website', lainnya: 'Lainnya',
};
const EMPTY = {
  name: '', phone: '', email: '', source: 'instagram',
};
const input = 'mt-1 block w-full rounded-full border border-[#EDEDED] bg-white px-4 py-2 text-sm font-normal';
const json = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

// Isian data calon, dipakai untuk menambah dan mengedit
function LeadFields({ values, onChange }) {
  const set = (key) => (event) => onChange({ ...values, [key]: event.target.value });

  return (
    <>
      <label className="text-sm font-medium">
        Nama<RequiredMark />
        <input required minLength={3} maxLength={50} value={values.name} onChange={set('name')} className={input} />
      </label>
      <label className="text-sm font-medium">
        Asal
        <select value={values.source} onChange={set('source')} className={input}>
          {Object.entries(SOURCES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="text-sm font-medium">
        Nomor telepon
        <input type="tel" inputMode="tel" maxLength={20} required={!values.email} value={values.phone} onChange={set('phone')} placeholder="Contoh: 0812-3456-7890" className={input} />
      </label>
      <label className="text-sm font-medium">
        Email
        <input type="email" maxLength={100} required={!values.phone} value={values.email} onChange={set('email')} className={input} />
      </label>
      <p className="text-xs text-[#6B6B6B] sm:col-span-2">Isi nomor telepon atau email, salah satu cukup.</p>
    </>
  );
}

function EditLead({ lead, onSave, onClose }) {
  const [values, setValues] = useState({
    name: lead.name, phone: lead.phone ?? '', email: lead.email ?? '', source: lead.source,
  });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    try {
      await onSave(values);
      onClose();
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 border-t border-[#EDEDED] pt-4 sm:grid-cols-2">
      <LeadFields values={values} onChange={setValues} />
      {error && <p role="alert" className="text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={isSaving} className="rounded-full bg-accent px-5 py-2 font-medium text-white disabled:opacity-50">
          {isSaving ? 'Menyimpan...' : 'Simpan data'}
        </button>
        <button type="button" disabled={isSaving} onClick={onClose} className="rounded-full px-4 py-2 hover:bg-[#F3F3F3]">Batal</button>
      </div>
    </form>
  );
}

function LeadCard({ lead, onStatus, onEdit, onRemove, onNoted, isBusy }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <li className="rounded-3xl bg-white p-5 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">
            {lead.name}
            {lead.hasAccount && <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Sudah punya akun</span>}
          </p>
          <p className="break-words text-[#6B6B6B]">{[lead.phone, lead.email].filter(Boolean).join(' · ')}</p>
          <p className="text-xs text-[#6B6B6B]">Dari {SOURCES[lead.source]} · {lead.noteCount} catatan</p>
        </div>
        <label>
          <span className="sr-only">Status {lead.name}</span>
          <select value={lead.status} disabled={isBusy} onChange={(event) => onStatus(lead, event.target.value)} className="rounded-full border border-[#EDEDED] bg-white px-4 py-2">
            {Object.entries(STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className="rounded-full bg-accent px-4 py-2 font-medium text-white">
          {isOpen ? 'Tutup' : 'Catatan'}
        </button>
        {lead.phone && (
          <a href={whatsappUrl(lead.phone, `Halo ${lead.name}, kami dari Toko Fashion.`)} target="_blank" rel="noreferrer" className="rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent">
            WhatsApp
          </a>
        )}
        <button type="button" aria-expanded={isEditing} onClick={() => setIsEditing(!isEditing)} className="rounded-full border border-[#EDEDED] px-4 py-2 font-medium hover:border-accent">Edit</button>
        <button type="button" disabled={isBusy} onClick={() => onRemove(lead)} className="rounded-full px-4 py-2 text-[#6B6B6B] hover:text-red-600 disabled:opacity-50">Hapus</button>
      </div>
      {isEditing && <EditLead lead={lead} onSave={(values) => onEdit(lead, values)} onClose={() => setIsEditing(false)} />}
      {isOpen && <InteractionLog listPath={`/admin/leads/${lead.id}/interactions`} target={{ leadId: lead.id }} onAdded={onNoted} />}
    </li>
  );
}

export default function Crm() {
  const { authApi } = useAuth();
  const [leads, setLeads] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [addError, setAddError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const load = useCallback(() => authApi('/admin/leads')
    .then((data) => setLeads(data.leads))
    .catch((err) => setError(err.message)), [authApi]);

  useEffect(() => {
    load();
  }, [load]);

  // request melempar error supaya form bisa menampilkannya di tempatnya; send untuk tombol di kartu
  const request = async (path, options) => {
    await authApi(path, options);
    await load();
  };

  const send = async (path, options) => {
    setIsBusy(true);
    setError('');
    try {
      await request(path, options);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const add = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setAddError('');
    try {
      await request('/admin/leads', json('POST', form));
      setForm(EMPTY);
    } catch (err) {
      setAddError(err.message);
    } finally {
      setIsBusy(false);
    }
  };

  const remove = (lead) => {
    if (!window.confirm(`Hapus ${lead.name} beserta catatannya?`)) return;
    send(`/admin/leads/${lead.id}`, { method: 'DELETE' });
  };

  const shown = leads?.filter((lead) => !filter || lead.status === filter) ?? [];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold">CRM</h1>
      <p className="text-sm text-[#6B6B6B]">Calon pelanggan dan riwayat menghubungi mereka</p>

      <form onSubmit={add} className="mt-4 grid gap-3 rounded-3xl bg-white p-5 sm:grid-cols-2">
        <LeadFields values={form} onChange={setForm} />
        {addError && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{addError}</p>}
        <button type="submit" disabled={isBusy} className="justify-self-start rounded-full bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
          Tambah calon pelanggan
        </button>
      </form>

      {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {leads && (
        <div role="group" aria-label="Saring status" className="mt-4 flex flex-wrap gap-2">
          {[['', 'Semua'], ...Object.entries(STATUSES)].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className="rounded-full bg-white px-4 py-2 text-sm aria-pressed:bg-accent aria-pressed:text-white">
              {label} ({value ? leads.filter((lead) => lead.status === value).length : leads.length})
            </button>
          ))}
        </div>
      )}
      {!leads && !error && (
        <div role="status" className="mt-4 h-48 rounded-3xl bg-white motion-safe:animate-pulse">
          <span className="sr-only">Memuat calon pelanggan...</span>
        </div>
      )}
      {leads && shown.length === 0 && <p className="mt-10 text-center text-sm text-[#6B6B6B]">Belum ada data.</p>}

      <ul className="mt-4 space-y-3">
        {shown.map((lead) => (
          <LeadCard
            key={lead.id}
            lead={lead}
            isBusy={isBusy}
            onStatus={(item, status) => send(`/admin/leads/${item.id}`, json('PATCH', { status }))}
            onEdit={(item, values) => request(`/admin/leads/${item.id}`, json('PATCH', values))}
            onRemove={remove}
            onNoted={load}
          />
        ))}
      </ul>
    </div>
  );
}
