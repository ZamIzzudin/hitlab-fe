// ============================================================
//  DAFTAR TUGAS - front-end Hitlab (pertemuan terakhir)
//
//  Pola lama tetap dipakai: pegang elemennya, pasang event,
//  ubah data, render ulang. Yang baru hanya satu: rak kita
//  kini cuma cerminan -- setiap perubahan dikirim dulu ke API
//  lewat fetch, baru daftar dimuat ulang. Sebab itu data
//  selamat melewati refresh, bahkan berganti perangkat.
// ============================================================

const form = document.getElementById("form-tugas");
const input = document.getElementById("input-tugas");
const daftar = document.getElementById("daftar-tugas");
const status = document.getElementById("status");
const tombolTambah = document.getElementById("tombol-tambah");
const tombolMuat = document.getElementById("tombol-muat");

// cerminan data dari server
let tugas = [];

function setStatus(teks, kelas) {
  status.textContent = teks;
  status.className = "status" + (kelas ? " " + kelas : "");
}

// Satu pintu fetch untuk semua permintaan: menjalankan pola
// ambil-bongkar-tampilkan, lengkap dengan penjaga karcis.
async function kirim(metode, jalur, isi) {
  const response = await fetch(API_URL + jalur, {
    method: metode,
    headers: { "Content-Type": "application/json" },
    body: isi === undefined ? undefined : JSON.stringify(isi),
  });

  if (!response.ok) {
    // karcis buruk: coba baca pesan error dari balasan JSON
    let pesan = "Karcis balasan: " + response.status;
    try {
      const data = await response.json();
      if (data && data.error) {
        pesan = data.error;
      }
    } catch (err) {
      // balasan bukan JSON: pakai pesan default
    }
    throw new Error(pesan);
  }

  if (response.status === 204) {
    return null; // DELETE sukses: balasannya memang kosong
  }
  return response.json();
}

// READ: ambil seluruh daftar dari server, lalu render
async function muatTugas() {
  setStatus("Mengambil data...", "loading");
  tombolMuat.disabled = true;
  try {
    tugas = await kirim("GET", "/tugas");
    renderTugas();
    setStatus(tugas.length + " tugas dimuat", "ok");
  } catch (err) {
    setStatus("Gagal mengambil data: " + err.message, "error");
  } finally {
    tombolMuat.disabled = false;
  }
}

function renderTugas() {
  daftar.innerHTML = "";

  if (tugas.length === 0) {
    const kosong = document.createElement("li");
    kosong.className = "empty";
    kosong.textContent = "Belum ada tugas. Tulis satu!";
    daftar.append(kosong);
    return;
  }

  for (const t of tugas) {
    const li = document.createElement("li");
    li.className = "tugas" + (t.selesai ? " done" : "");
    li.dataset.id = t.id;
    li.dataset.selesai = t.selesai;

    const kiri = document.createElement("div");
    kiri.className = "kiri";

    const teks = document.createElement("span");
    teks.className = "teks";
    teks.textContent = t.teks;

    const waktu = document.createElement("small");
    waktu.className = "waktu";
    waktu.textContent = new Date(t.dibuat_pada).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

    kiri.append(teks, waktu);

    const tombolSelesai = document.createElement("button");
    tombolSelesai.type = "button";
    tombolSelesai.className = "tombol-selesai";
    tombolSelesai.textContent = t.selesai ? "Batal" : "Selesai";

    const tombolHapus = document.createElement("button");
    tombolHapus.type = "button";
    tombolHapus.className = "tombol-hapus";
    tombolHapus.textContent = "Hapus";

    li.append(kiri, tombolSelesai, tombolHapus);
    daftar.append(li);
  }
}

// CREATE: tambah tugas lewat form
form.addEventListener("submit", async function (event) {
  event.preventDefault();
  const teksBaru = input.value.trim();
  if (teksBaru === "") {
    return; // teks kosong ditolak
  }

  tombolTambah.disabled = true;
  try {
    await kirim("POST", "/tugas", { teks: teksBaru });
    input.value = "";
    await muatTugas();
  } catch (err) {
    setStatus("Gagal menambah: " + err.message, "error");
  } finally {
    tombolTambah.disabled = false;
  }
});

// UPDATE dan DELETE lewat satu listener di daftar (event delegation)
daftar.addEventListener("click", async function (event) {
  const tombol = event.target.closest("button");
  if (!tombol) {
    return;
  }

  const li = tombol.closest("li");
  if (!li || !li.dataset.id) {
    return; // baris "empty" tidak punya tombol
  }

  const id = Number(li.dataset.id);
  const selesaiSekarang = li.dataset.selesai === "true";
  const semuaTombol = li.querySelectorAll("button");
  semuaTombol.forEach(function (b) {
    b.disabled = true;
  });

  try {
    if (tombol.classList.contains("tombol-selesai")) {
      await kirim("PUT", "/tugas/" + id, { selesai: !selesaiSekarang });
    } else if (tombol.classList.contains("tombol-hapus")) {
      await kirim("DELETE", "/tugas/" + id);
    }
    await muatTugas();
  } catch (err) {
    setStatus("Gagal mengubah: " + err.message, "error");
    semuaTombol.forEach(function (b) {
      b.disabled = false;
    });
  }
});

tombolMuat.addEventListener("click", muatTugas);

// nyalakan aplikasi
muatTugas();
