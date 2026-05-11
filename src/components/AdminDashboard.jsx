import { useState, useMemo, useEffect } from "react";
import { getJadwal, syncAllJobsToSheet } from "../services/googleSheets";

const PEKERJAAN_OPTIONS = [
  "Treatment Bahan Baku",
  "Treatment Bahan Bahan jadi",
  "Treatment Pencucian",
  "Pengecekan Bahan Baku",
  "Pengecekan Bahan Bahan jadi",
  "Pengecekan Pencucian",
];

const STATUS_CONFIG = {
  Selesai: {
    bg: "bg-emerald-500/20",
    text: "text-emerald-400",
    dot: "bg-emerald-400",
    badge: "border-emerald-500/30",
  },
  Progress: {
    bg: "bg-amber-500/20",
    text: "text-amber-400",
    dot: "bg-amber-400",
    badge: "border-amber-500/30",
  },
  Pending: {
    bg: "bg-red-500/20",
    text: "text-red-400",
    dot: "bg-red-400",
    badge: "border-red-500/30",
  },
};

const EMPTY_FORM = {
  tanggal: "",
  lokasi: "",
  pekerjaan: [],
  sparepart: "",
  pcs: "",
  status: "Selesai",
};

const loadLocalJobs = () => {
  const saved = localStorage.getItem("teknisiJobs");
  if (saved) {
    return JSON.parse(saved);
  }
  return [
    {
      id: 1,
      tanggal: "2026-05-11",
      lokasi: "Jakarta Selatan",
      pekerjaan: ["Service AC", "Cuci AC", "Pengecekan Freon"],
      sparepart: "Kapasitor 25uf",
      pcs: 1,
      status: "Selesai",
    },
    {
      id: 2,
      tanggal: "2026-05-11",
      lokasi: "Depok",
      pekerjaan: ["Instalasi CCTV", "Penarikan Kabel", "Setting DVR"],
      sparepart: "Kabel LAN",
      pcs: 2,
      status: "Progress",
    },
  ];
};

function Modal({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(4px)",
      }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg mx-4 rounded-3xl p-6 shadow-2xl"
        style={{
          backgroundColor: "#0f172a",
          border: "1px solid rgba(99,102,241,0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function ConfirmModal({ show, onClose, onConfirm, jobInfo }) {
  if (!show) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(4px)",
      }}
    >
      <div
        className="relative w-full max-w-sm mx-4 rounded-3xl p-6 shadow-2xl text-center"
        style={{
          backgroundColor: "#0f172a",
          border: "1px solid rgba(239,68,68,0.3)",
        }}
      >
        <div className="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-7 h-7 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-white mb-1">Hapus Data?</h3>
        <p className="text-slate-400 text-sm mb-6">
          Pekerjaan di{" "}
          <span className="text-white font-semibold">{jobInfo?.lokasi}</span>{" "}
          akan dihapus permanen.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl font-semibold text-slate-300 transition"
            style={{
              backgroundColor: "#1e293b",
              border: "1px solid rgba(148,163,184,0.2)",
            }}
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-red-600 hover:bg-red-700 transition"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard({ onLogout, switchToUser }) {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [nextId, setNextId] = useState(3);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadJobsFromSheet = async () => {
    setLoading(true);
    try {
      const data = await getJadwal();
      if (data && data.length > 0) {
        setJobs(data);
        const maxId = Math.max(...data.map((j) => j.id), 0);
        setNextId(maxId + 1);
        localStorage.setItem("teknisiJobs", JSON.stringify(data));
      } else {
        const localData = loadLocalJobs();
        setJobs(localData);
        const maxId = Math.max(...localData.map((j) => j.id), 0);
        setNextId(maxId + 1);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      const localData = loadLocalJobs();
      setJobs(localData);
      const maxId = Math.max(...localData.map((j) => j.id), 0);
      setNextId(maxId + 1);
    } finally {
      setLoading(false);
    }
  };

  const saveJobsToSheet = async (newJobs) => {
    localStorage.setItem("teknisiJobs", JSON.stringify(newJobs));
    setJobs(newJobs);
    try {
      await syncAllJobsToSheet(newJobs);
    } catch (error) {
      console.error("Gagal sync ke Google Sheet:", error);
    }
  };

  useEffect(() => {
    loadJobsFromSheet();
  }, []);

  const stats = useMemo(
    () => ({
      total: jobs.length,
      selesai: jobs.filter((j) => j.status === "Selesai").length,
      progress: jobs.filter((j) => j.status === "Progress").length,
      pending: jobs.filter((j) => j.status === "Pending").length,
    }),
    [jobs],
  );

  const filteredJobs = useMemo(() => {
    if (!search.trim()) return jobs;
    const q = search.toLowerCase();
    return jobs.filter(
      (j) =>
        j.lokasi.toLowerCase().includes(q) ||
        j.pekerjaan.some((p) => p.toLowerCase().includes(q)) ||
        j.sparepart.toLowerCase().includes(q) ||
        j.status.toLowerCase().includes(q),
    );
  }, [jobs, search]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const validate = () => {
    const e = {};
    if (!form.tanggal) e.tanggal = "Tanggal wajib diisi";
    if (!form.lokasi.trim()) e.lokasi = "Lokasi wajib diisi";
    if (form.pekerjaan.length === 0) e.pekerjaan = "Pilih minimal 1 pekerjaan";
    if (!form.sparepart.trim()) e.sparepart = "Sparepart wajib diisi";
    if (!form.pcs || Number(form.pcs) < 1) e.pcs = "Jumlah minimal 1";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    let newJobs;
    if (editId !== null) {
      newJobs = jobs.map((job) =>
        job.id === editId
          ? {
              ...job,
              tanggal: form.tanggal,
              lokasi: form.lokasi,
              pekerjaan: form.pekerjaan,
              sparepart: form.sparepart,
              pcs: Number(form.pcs),
              status: form.status,
            }
          : job,
      );
      showToast("Data berhasil diupdate!");
    } else {
      const newJob = {
        id: nextId,
        tanggal: form.tanggal,
        lokasi: form.lokasi,
        pekerjaan: form.pekerjaan,
        sparepart: form.sparepart,
        pcs: Number(form.pcs),
        status: form.status,
      };
      newJobs = [newJob, ...jobs];
      setNextId((n) => n + 1);
      showToast("Data berhasil disimpan!");
    }

    await saveJobsToSheet(newJobs);
    setForm(EMPTY_FORM);
    setErrors({});
    setShowModal(false);
    setEditId(null);
  };

  const handleEdit = (job) => {
    setForm({
      tanggal: job.tanggal,
      lokasi: job.lokasi,
      pekerjaan: [...job.pekerjaan],
      sparepart: job.sparepart,
      pcs: job.pcs.toString(),
      status: job.status,
    });
    setEditId(job.id);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const newJobs = jobs.filter((j) => j.id !== deleteTarget.id);
    await saveJobsToSheet(newJobs);
    setDeleteTarget(null);
    showToast("Data berhasil dihapus!", "error");
  };

  const togglePekerjaan = (item) => {
    setForm((prev) => ({
      ...prev,
      pekerjaan: prev.pekerjaan.includes(item)
        ? prev.pekerjaan.filter((p) => p !== item)
        : [...prev.pekerjaan, item],
    }));
    if (errors.pekerjaan) setErrors((e) => ({ ...e, pekerjaan: null }));
  };

  const fmtDate = (d) => {
    if (!d) return "-";
    const [y, m, day] = d.split("-");
    return `${day}/${m}/${y}`;
  };

  const handleLogoutClick = () => {
    onLogout();
    showToast("Anda telah logout", "info");
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#060b14" }}
      >
        <div className="text-white text-xl">
          Loading data dari Google Sheet...
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-white p-4 md:p-8"
      style={{
        backgroundColor: "#060b14",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl ${
            toast.type === "error"
              ? "bg-red-600"
              : toast.type === "info"
                ? "bg-blue-600"
                : "bg-emerald-600"
          }`}
        >
          <span className="text-lg">
            {toast.type === "error"
              ? "🗑️"
              : toast.type === "info"
                ? "ℹ️"
                : "✅"}
          </span>
          <span className="font-semibold text-sm">{toast.msg}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-2">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #ef4444, #dc2626)",
                }}
              >
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h1
                className="text-3xl font-extrabold tracking-tight"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Admin Panel
              </h1>
            </div>
            <p className="text-slate-500 text-sm ml-12">
              Kelola pekerjaan & sparepart harian
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={switchToUser}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm transition hover:opacity-80"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              User View
            </button>
            <button
              onClick={handleLogoutClick}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm transition hover:opacity-80"
              style={{
                backgroundColor: "rgba(239,68,68,0.2)",
                border: "1px solid rgba(239,68,68,0.3)",
                color: "#f87171",
              }}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Logout
            </button>
            <button
              onClick={() => {
                setForm(EMPTY_FORM);
                setEditId(null);
                setErrors({});
                setShowModal(true);
              }}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm shadow-lg transition hover:opacity-90 active:scale-95"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                boxShadow: "0 0 24px rgba(99,102,241,0.4)",
              }}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Tambah Jadwal
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            {
              label: "Total Pekerjaan",
              value: stats.total,
              color: "#6366f1",
              icon: "📋",
            },
            {
              label: "Selesai",
              value: stats.selesai,
              color: "#10b981",
              icon: "✅",
            },
            {
              label: "Progress",
              value: stats.progress,
              color: "#f59e0b",
              icon: "⚙️",
            },
            {
              label: "Pending",
              value: stats.pending,
              color: "#ef4444",
              icon: "⏳",
            },
          ].map(({ label, value, color, icon }) => (
            <div
              key={label}
              className="rounded-2xl p-5"
              style={{
                backgroundColor: "#0d1829",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                  {label}
                </span>
                <span className="text-lg">{icon}</span>
              </div>
              <div
                className="text-4xl font-extrabold"
                style={{ color, fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {value}
              </div>
            </div>
          ))}
        </div>

        <div
          className="rounded-3xl overflow-hidden"
          style={{
            backgroundColor: "#0d1829",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 pb-0">
            <h2
              className="text-xl font-bold"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Schedule Pekerjaan
            </h2>
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Cari pekerjaan, lokasi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none w-64"
                style={{
                  backgroundColor: "#0a1220",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "white",
                }}
              />
            </div>
          </div>

          <div className="overflow-auto p-5">
            {filteredJobs.length === 0 ? (
              <div className="text-center py-16 text-slate-600">
                <div className="text-5xl mb-3">🔍</div>
                <p className="font-semibold">Tidak ada data ditemukan</p>
              </div>
            ) : (
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    {[
                      "Tanggal",
                      "Lokasi",
                      "Pekerjaan",
                      "Sparepart",
                      "Jumlah",
                      "Status",
                      "Aksi",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.map((job) => {
                    const s = STATUS_CONFIG[job.status];
                    return (
                      <tr
                        key={job.id}
                        style={{
                          borderBottom: "1px solid rgba(255,255,255,0.04)",
                        }}
                      >
                        <td className="p-3 text-slate-300 whitespace-nowrap font-medium">
                          {fmtDate(job.tanggal)}
                        </td>
                        <td className="p-3 text-slate-300 whitespace-nowrap">
                          {job.lokasi}
                        </td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1.5">
                            {job.pekerjaan.map((p, i) => (
                              <span
                                key={i}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium"
                                style={{
                                  backgroundColor: "rgba(99,102,241,0.15)",
                                  color: "#a5b4fc",
                                  border: "1px solid rgba(99,102,241,0.2)",
                                }}
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-3 text-slate-400">
                          {job.sparepart || "-"}
                        </td>
                        <td className="p-3">
                          <span
                            className="px-3 py-1 rounded-lg text-xs font-bold text-slate-300"
                            style={{
                              backgroundColor: "rgba(255,255,255,0.06)",
                            }}
                          >
                            {job.pcs} pcs
                          </span>
                        </td>
                        <td className="p-3">
                          <span
                            className={`flex items-center gap-1.5 w-fit px-3 py-1 rounded-lg text-xs font-semibold ${s.bg} ${s.text}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${s.dot}`}
                            />
                            {job.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleEdit(job)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-indigo-500/20 text-slate-600 hover:text-indigo-400"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => setDeleteTarget(job)}
                              className="w-8 h-8 rounded-lg flex items-center justify-center transition hover:bg-red-500/20 text-slate-600 hover:text-red-400"
                            >
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="text-center text-slate-700 text-xs pb-2">
          Admin Dashboard • {jobs.length} total pekerjaan
        </div>
      </div>

      <Modal show={showModal} onClose={() => setShowModal(false)}>
        <div className="flex items-center justify-between mb-5">
          <h2
            className="text-xl font-bold"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {editId !== null ? "Edit Pekerjaan" : "Tambah Pekerjaan"}
          </h2>
          <button
            onClick={() => setShowModal(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-slate-800 transition"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
              Tanggal
            </label>
            <input
              type="date"
              value={form.tanggal}
              onChange={(e) => {
                setForm((p) => ({ ...p, tanggal: e.target.value }));
                setErrors((er) => ({ ...er, tanggal: null }));
              }}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition"
              style={{
                backgroundColor: "#0a1220",
                border: `1px solid ${errors.tanggal ? "#ef4444" : "rgba(255,255,255,0.08)"}`,
                color: "white",
              }}
            />
            {errors.tanggal && (
              <p className="text-red-400 text-xs mt-1">{errors.tanggal}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
              Lokasi
            </label>
            <input
              type="text"
              placeholder="Contoh: Jakarta Selatan"
              value={form.lokasi}
              onChange={(e) => {
                setForm((p) => ({ ...p, lokasi: e.target.value }));
                setErrors((er) => ({ ...er, lokasi: null }));
              }}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{
                backgroundColor: "#0a1220",
                border: `1px solid ${errors.lokasi ? "#ef4444" : "rgba(255,255,255,0.08)"}`,
                color: "white",
              }}
            />
            {errors.lokasi && (
              <p className="text-red-400 text-xs mt-1">{errors.lokasi}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
              Pekerjaan{" "}
              <span className="text-slate-600 normal-case font-normal">
                (bisa pilih lebih dari 1)
              </span>
            </label>
            <div className="flex flex-wrap gap-2">
              {PEKERJAAN_OPTIONS.map((item) => {
                const active = form.pekerjaan.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => togglePekerjaan(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${active ? "text-indigo-300" : "text-slate-500"}`}
                    style={{
                      backgroundColor: active
                        ? "rgba(99,102,241,0.2)"
                        : "rgba(255,255,255,0.04)",
                      border: `1px solid ${active ? "rgba(99,102,241,0.5)" : "rgba(255,255,255,0.06)"}`,
                    }}
                  >
                    {active && "✓ "}
                    {item}
                  </button>
                );
              })}
            </div>
            {errors.pekerjaan && (
              <p className="text-red-400 text-xs mt-1">{errors.pekerjaan}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
                Sparepart
              </label>
              <input
                type="text"
                placeholder="Kapasitor 25uf..."
                value={form.sparepart}
                onChange={(e) => {
                  setForm((p) => ({ ...p, sparepart: e.target.value }));
                  setErrors((er) => ({ ...er, sparepart: null }));
                }}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: "#0a1220",
                  border: `1px solid ${errors.sparepart ? "#ef4444" : "rgba(255,255,255,0.08)"}`,
                  color: "white",
                }}
              />
              {errors.sparepart && (
                <p className="text-red-400 text-xs mt-1">{errors.sparepart}</p>
              )}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
                Jumlah (pcs)
              </label>
              <input
                type="number"
                placeholder="1"
                min={1}
                value={form.pcs}
                onChange={(e) => {
                  setForm((p) => ({ ...p, pcs: e.target.value }));
                  setErrors((er) => ({ ...er, pcs: null }));
                }}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: "#0a1220",
                  border: `1px solid ${errors.pcs ? "#ef4444" : "rgba(255,255,255,0.08)"}`,
                  color: "white",
                }}
              />
              {errors.pcs && (
                <p className="text-red-400 text-xs mt-1">{errors.pcs}</p>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
              Status
            </label>
            <div className="flex gap-2">
              {["Selesai", "Progress", "Pending"].map((s) => {
                const cfg = STATUS_CONFIG[s];
                const active = form.status === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, status: s }))}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${active ? `${cfg.bg} ${cfg.text}` : "text-slate-600"}`}
                    style={{
                      backgroundColor: active
                        ? undefined
                        : "rgba(255,255,255,0.04)",
                      border: `1px solid ${active ? "currentColor" : "rgba(255,255,255,0.06)"}`,
                    }}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${active ? cfg.dot : "bg-slate-700"}`}
                    />
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              onClick={() => setShowModal(false)}
              className="flex-1 py-3 rounded-xl font-semibold text-sm text-slate-400 transition hover:text-white"
              style={{
                backgroundColor: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-3 rounded-xl font-semibold text-sm text-white transition hover:opacity-90 active:scale-95"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                boxShadow: "0 0 20px rgba(99,102,241,0.3)",
              }}
            >
              {editId !== null ? "Update Data" : "Simpan Data"}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        show={!!deleteTarget}
        jobInfo={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
