import { useState, useMemo, useEffect } from "react";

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
  },
  Progress: {
    bg: "bg-amber-500/20",
    text: "text-amber-400",
    dot: "bg-amber-400",
  },
  Pending: {
    bg: "bg-red-500/20",
    text: "text-red-400",
    dot: "bg-red-400",
  },
};

// Load data dari localStorage
const loadJobs = () => {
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

export default function UserDashboard({ onAdminClick }) {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    setJobs(loadJobs());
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
    let filtered = jobs;

    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (j) =>
          j.lokasi.toLowerCase().includes(q) ||
          j.pekerjaan.some((p) => p.toLowerCase().includes(q)) ||
          j.sparepart.toLowerCase().includes(q),
      );
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((j) => j.status === filterStatus);
    }

    return filtered;
  }, [jobs, search, filterStatus]);

  const fmtDate = (d) => {
    if (!d) return "-";
    const [y, m, day] = d.split("-");
    return `${day}/${m}/${y}`;
  };

  return (
    <div
      className="min-h-screen text-white p-4 md:p-8"
      style={{
        backgroundColor: "#060b14",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-2">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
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
                Planner Teknisi
              </h1>
            </div>
            <p className="text-slate-500 text-sm ml-12">
              Monitoring pekerjaan & sparepart harian
            </p>
          </div>
          <button
            onClick={onAdminClick}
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
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            Admin
          </button>
        </div>

        {/* Stats */}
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

        {/* Table */}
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
            <div className="flex gap-2">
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
                  className="pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none w-48 sm:w-64"
                  style={{
                    backgroundColor: "#0a1220",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "white",
                  }}
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: "#0a1220",
                  border: "1px solid rgba(255,255,255,0.08)",
                  color: "white",
                }}
              >
                <option value="all">Semua Status</option>
                <option value="Selesai">Selesai</option>
                <option value="Progress">Progress</option>
                <option value="Pending">Pending</option>
              </select>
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
                        className="transition"
                        style={{
                          borderBottom: "1px solid rgba(255,255,255,0.04)",
                        }}
                      >
                        <td className="p-3 text-slate-300 whitespace-nowrap font-medium">
                          {fmtDate(job.tanggal)}
                        </td>
                        <td className="p-3 text-slate-300 whitespace-nowrap font-medium">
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="text-center text-slate-700 text-xs pb-2">
          Dashboard Monitoring Pekerjaan • {jobs.length} total pekerjaan
        </div>
      </div>
    </div>
  );
}
