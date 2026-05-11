// src/services/googleSheets.js

// GANTI dengan Web App URL dari Google Apps Script Anda
const API_URL =
  "https://script.google.com/macros/s/AKfycbxpeUf3W_oVO1Q9zVit5n570gXK-IJQZCNCUBC4GU8e/dev";

// Ambil semua jadwal dari Google Sheet
export async function getJadwal() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    if (data.error) throw new Error(data.error);

    // Konversi dari format Google Sheet ke format jobs Anda
    if (Array.isArray(data) && data.length > 0) {
      return data.map((item, index) => ({
        id: item.id || index + 1,
        tanggal: item.tanggal || "",
        lokasi: item.lokasi || "",
        pekerjaan: Array.isArray(item.pekerjaan)
          ? item.pekerjaan
          : item.pekerjaan
            ? item.pekerjaan.split(",")
            : [],
        sparepart: item.sparepart || "",
        pcs: Number(item.pcs) || 0,
        status: item.status || "Pending",
      }));
    }

    return [];
  } catch (error) {
    console.error("Gagal mengambil data dari Google Sheet:", error);
    return [];
  }
}

// Simpan semua jadwal ke Google Sheet (POST satu per satu atau bulk)
export async function syncAllJobsToSheet(jobs) {
  try {
    // Untuk synchronize, kita kirim semua data ke sheet
    // Ini akan replace data lama dengan data baru
    const response = await fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "sync",
        data: jobs.map((job) => ({
          tanggal: job.tanggal,
          lokasi: job.lokasi,
          pekerjaan: job.pekerjaan.join(","),
          sparepart: job.sparepart,
          pcs: job.pcs,
          status: job.status,
        })),
      }),
    });

    return { success: true };
  } catch (error) {
    console.error("Gagal sync ke Google Sheet:", error);
    return { success: false };
  }
}

// Tambah satu jadwal baru
export async function addJobToSheet(job) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add",
        data: {
          tanggal: job.tanggal,
          lokasi: job.lokasi,
          pekerjaan: job.pekerjaan.join(","),
          sparepart: job.sparepart,
          pcs: job.pcs,
          status: job.status,
        },
      }),
    });

    return { success: true };
  } catch (error) {
    console.error("Gagal tambah data:", error);
    return { success: false };
  }
}

// Hapus jadwal (perlu implementasi di Apps Script)
export async function deleteJobFromSheet(jobId) {
  try {
    const response = await fetch(API_URL, {
      method: "DELETE",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: jobId }),
    });
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}
