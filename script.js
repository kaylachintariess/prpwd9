const STORAGE_KEY = "perpustakaan_buku_data";

// Data awal contoh jika localStorage masih kosong
const initialBooks = [
  {
    id: "1",
    judul: "Basis Data Lanjut",
    penulis: "Rina Kusuma",
    edisi: "Edisi ke-1",
    stok: 8
  },
  {
    id: "2",
    judul: "Algoritma dan Struktur Data",
    penulis: "Andi Wijaya",
    edisi: "Edisi Revisi 2024",
    stok: 5
  }
];

let books = loadBooks();

// Elemen DOM
const bookForm = document.getElementById("book-form");
const formTitle = document.getElementById("form-title");
const bookIdInput = document.getElementById("book-id");
const judulInput = document.getElementById("judul");
const penulisInput = document.getElementById("penulis");
const edisiInput = document.getElementById("edisi");
const stokInput = document.getElementById("stok");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const bookList = document.getElementById("book-list");
const totalBooksSpan = document.getElementById("total-books");
const searchInput = document.getElementById("search-input");

// Ambil data dari localStorage
function loadBooks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialBooks));
    return [...initialBooks];
  }
  return JSON.parse(saved);
}

// Simpan data ke localStorage
function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

// READ: Menampilkan daftar buku ke tabel
function renderBooks(keyword = "") {
  const query = keyword.trim().toLowerCase();

  const filteredBooks = books.filter((book) =>
    book.judul.toLowerCase().includes(query) ||
    book.penulis.toLowerCase().includes(query) ||
    book.edisi.toLowerCase().includes(query)
  );

  totalBooksSpan.textContent = filteredBooks.length;
  bookList.innerHTML = "";

  if (filteredBooks.length === 0) {
    bookList.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">Tidak ada data buku yang ditemukan.</td>
      </tr>
    `;
    return;
  }

  filteredBooks.forEach((book, index) => {
    const stokBadgeClass = book.stok > 0 ? "badge-ok" : "badge-habis";
    const stokText = book.stok > 0 ? `${book.stok} tersedia` : "Habis (0)";

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td><strong>${escapeHtml(book.judul)}</strong></td>
      <td>${escapeHtml(book.penulis)}</td>
      <td>${escapeHtml(book.edisi)}</td>
      <td><span class="badge ${stokBadgeClass}">${stokText}</span></td>
      <td>
        <div class="action-group">
          <button type="button" class="btn btn-edit" onclick="editBook('${book.id}')">Edit Stok/Edisi</button>
          <button type="button" class="btn btn-delete" onclick="deleteBook('${book.id}')">Hapus</button>
        </div>
      </td>
    `;
    bookList.appendChild(row);
  });
}

// CREATE & UPDATE: Submit form
bookForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const id = bookIdInput.value;
  const judul = judulInput.value.trim();
  const penulis = penulisInput.value.trim();
  const edisi = edisiInput.value.trim();
  const stok = parseInt(stokInput.value, 10);

  if (!judul || !penulis || !edisi || isNaN(stok) || stok < 0) {
    alert("Mohon isi seluruh data dengan benar (stok tidak boleh negatif).");
    return;
  }

  if (id) {
    // UPDATE: Memperbarui stok atau edisi (serta field lain jika diubah)
    books = books.map((book) =>
      book.id === id ? { ...book, judul, penulis, edisi, stok } : book
    );
    alert("Data buku (stok/edisi) berhasil diperbarui!");
  } else {
    // CREATE: Menambahkan buku baru
    const newBook = {
      id: Date.now().toString(),
      judul,
      penulis,
      edisi,
      stok
    };
    books.unshift(newBook);
    alert("Buku baru berhasil ditambahkan!");
  }

  saveBooks();
  resetForm();
  renderBooks(searchInput.value);
});

// Mengisi form saat tombol Edit diklik
function editBook(id) {
  const target = books.find((book) => book.id === id);
  if (!target) return;

  bookIdInput.value = target.id;
  judulInput.value = target.judul;
  penulisInput.value = target.penulis;
  edisiInput.value = target.edisi;
  stokInput.value = target.stok;

  formTitle.textContent = "Update Stok / Edisi Buku";
  submitBtn.textContent = "Update Buku";
  cancelBtn.classList.remove("hidden");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// DELETE: Menghapus buku
function deleteBook(id) {
  const target = books.find((book) => book.id === id);
  if (!target) return;

  const yakin = confirm(`Yakin ingin menghapus buku "${target.judul}"?`);
  if (!yakin) return;

  books = books.filter((book) => book.id !== id);
  saveBooks();
  renderBooks(searchInput.value);
}

// Reset form kembali ke mode tambah
function resetForm() {
  bookForm.reset();
  bookIdInput.value = "";
  formTitle.textContent = "Tambah Buku Baru";
  submitBtn.textContent = "Simpan Buku";
  cancelBtn.classList.add("hidden");
}

cancelBtn.addEventListener("click", resetForm);

// Pencarian real-time (bagian dari Read/filter data)
searchInput.addEventListener("input", function (e) {
  renderBooks(e.target.value);
});

// Mencegah karakter HTML berbahaya saat dirender
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Render awal saat halaman dibuka
renderBooks();