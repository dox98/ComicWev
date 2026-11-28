(function () {
  "use strict";

  /* ===== DATA KOMIK =====
     Entri bertanda sample:true hanyalah contoh agar struktur situs terlihat.
     Ganti dengan komik Anda lewat halaman Kelola, atau kirim gambarnya ke Claude untuk ditanam permanen. */
  var comics = [
    { id: "garuda-malam", title: "Garuda Malam", author: "Nama Anda", genres: ["Aksi", "Superhero"], status: "Berlanjut", year: 2026, hue: 222, sample: true,
      synopsis: "Seorang kurir motor di Jakarta menemukan sayap besi peninggalan ayahnya dan mulai menjaga kota dari atas gedung-gedung.",
      chapters: [{ title: "Bab 1: Sayap di Gudang", date: "2026-10-02", n: 8 }, { title: "Bab 2: Lampu Merah", date: "2026-10-16", n: 8 }, { title: "Bab 3: Ketinggian", date: "2026-11-01", n: 10 }] },
    { id: "kota-hujan", title: "Kota di Bawah Hujan", author: "Nama Anda", genres: ["Misteri", "Drama"], status: "Berlanjut", year: 2026, hue: 190, sample: true,
      synopsis: "Di kota yang hujan terus selama sebelas tahun, seorang arsiparis mencari alasan mengapa langit tidak pernah berhenti.",
      chapters: [{ title: "Bab 1: Arsip Basah", date: "2026-09-12", n: 9 }, { title: "Bab 2: Payung Tanpa Pemilik", date: "2026-10-28", n: 9 }] },
    { id: "dapur-jam-dua", title: "Dapur Jam Dua", author: "Nama Anda", genres: ["Komedi", "Slice of Life"], status: "Tamat", year: 2025, hue: 24, sample: true,
      synopsis: "Warung nasi goreng tengah malam dengan pelanggan yang aneh-aneh dan satu koki yang tidak pernah tidur.",
      chapters: [{ title: "Bab 1: Pesanan Pertama", date: "2025-03-05", n: 6 }, { title: "Bab 2: Level Pedas 10", date: "2025-03-19", n: 6 }, { title: "Bab 3: Tamu Terakhir", date: "2025-04-02", n: 7 }] },
    { id: "sekolah-bintang", title: "Sekolah Bintang Mati", author: "Nama Anda", genres: ["Fantasi", "Petualangan"], status: "Berlanjut", year: 2026, hue: 275, sample: true,
      synopsis: "Murid baru diterima di sekolah yang melatih penjaga bintang-bintang yang mulai padam satu per satu.",
      chapters: [{ title: "Bab 1: Hari Pertama", date: "2026-08-08", n: 12 }] },
    { id: "pasar-hantu", title: "Pasar Hantu Tengah Kota", author: "Nama Anda", genres: ["Horor", "Komedi"], status: "Tamat", year: 2024, hue: 345, sample: true,
      synopsis: "Pedagang pasar yang bisa melihat hantu harus menagih utang dari pelanggan yang sudah meninggal.",
      chapters: [{ title: "Bab 1: Utang Lama", date: "2024-06-01", n: 7 }, { title: "Bab 2: Diskon Arwah", date: "2024-06-15", n: 7 }] },
    { id: "robot-kebun", title: "Robot Kebun Nenek", author: "Nama Anda", genres: ["Fiksi Ilmiah", "Slice of Life"], status: "Berlanjut", year: 2026, hue: 140, sample: true,
      synopsis: "Nenek di desa mewarisi robot pertanian rusak dan menolak mengembalikannya ke pabrik.",
      chapters: [{ title: "Bab 1: Baut Longgar", date: "2026-07-20", n: 8 }, { title: "Bab 2: Musim Panen", date: "2026-09-05", n: 8 }] },
    { id: "tinta-terakhir", title: "Tinta Terakhir", author: "Nama Anda", genres: ["Drama", "Misteri"], status: "Berlanjut", year: 2026, hue: 8, sample: true,
      synopsis: "Seorang komikus kehilangan satu per satu karakternya, dan mereka muncul di dunia nyata.",
      chapters: [{ title: "Bab 1: Halaman Kosong", date: "2026-11-08", n: 9 }] },
    { id: "kapten-sampan", title: "Kapten Sampan", author: "Nama Anda", genres: ["Petualangan", "Komedi"], status: "Tamat", year: 2025, hue: 48, sample: true,
      synopsis: "Awak kapal yang berlayar di sungai Kalimantan mengejar peta harta yang ternyata resep sambal.",
      chapters: [{ title: "Bab 1: Berangkat", date: "2025-01-10", n: 6 }, { title: "Bab 2: Muara", date: "2025-02-10", n: 6 }] }
  ];

  var PAGE_SIZE = 8;
  var state = { genre: "Semua", sort: "baru", page: 1, query: "", mode: "scroll" };
  var view = document.getElementById("view");

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "komik"; }
  function byId(id) { return comics.filter(function (c) { return c.id === id; })[0]; }
  function lastDate(c) { return c.chapters.length ? c.chapters[c.chapters.length - 1].date : String(c.year) + "-01-01"; }
  function fmtDate(d) {
    try { return new Date(d + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; }
  }
  function svgUri(svg) { return "data:image/svg+xml;utf8," + encodeURIComponent(svg); }

  /* ===== gambar contoh ===== */
  function wrapWords(t, max) {
    var out = [], line = "";
    t.split(" ").forEach(function (w) {
      if ((line + " " + w).trim().length > max) { if (line) out.push(line); line = w; } else { line = (line + " " + w).trim(); }
    });
    if (line) out.push(line);
    return out.slice(0, 4);
  }
  function coverSrc(c) {
    if (c.cover) return c.cover;
    var h = c.hue, lines = wrapWords(c.title.toUpperCase(), 11);
    var t = lines.map(function (l, i) {
      return '<text x="150" y="' + (150 + i * 46) + '" text-anchor="middle" font-family="Impact,Anton,sans-serif" font-size="42" fill="#fff" stroke="#14161f" stroke-width="7" paint-order="stroke" stroke-linejoin="round">' + esc(l) + "</text>";
    }).join("");
    return svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 420"><defs><pattern id="d" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.6" fill="hsl(' + h + ',70%,30%)"/></pattern><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ',80%,58%)"/><stop offset="1" stop-color="hsl(' + ((h + 40) % 360) + ',75%,38%)"/></linearGradient></defs><rect width="300" height="420" fill="url(#g)"/><rect width="300" height="420" fill="url(#d)" opacity=".5"/><polygon points="0,420 300,300 300,420" fill="#14161f" opacity=".85"/>' + t + '<text x="150" y="398" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="#ffd23f">CONTOH SAMPUL</text></svg>');
  }
  function pageSrc(c, ch, i) {
    if (ch.pages && ch.pages[i]) return ch.pages[i];
    var h = c.hue, l = i % 3, p = [];
    var layouts = [
      [[30, 30, 740, 400], [30, 460, 360, 300], [410, 460, 360, 300], [30, 790, 740, 240]],
      [[30, 30, 360, 480], [410, 30, 360, 480], [30, 540, 740, 270], [30, 840, 740, 190]],
      [[30, 30, 740, 250], [30, 310, 240, 380], [290, 310, 240, 380], [550, 310, 220, 380], [30, 720, 740, 310]]
    ];
    layouts[l].forEach(function (r, k) {
      var hh = (h + k * 28) % 360;
      p.push('<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="hsl(' + hh + ',65%,82%)" stroke="#14161f" stroke-width="6"/><rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="url(#d)" opacity=".35"/><text x="' + (r[0] + 16) + '" y="' + (r[1] + 34) + '" font-family="Arial,sans-serif" font-size="22" font-weight="700" fill="#14161f">Panel ' + (k + 1) + "</text>");
    });
    return svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100"><defs><pattern id="d" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2" fill="hsl(' + h + ',60%,35%)"/></pattern></defs><rect width="800" height="1100" fill="#fff"/>' + p.join("") + '<text x="400" y="1075" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#5b6072">Halaman contoh ' + (i + 1) + " dari " + (ch.n || (ch.pages || []).length) + ". Ganti dengan gambar komik Anda.</text></svg>");
  }
  function pageCount(ch) { return ch.pages ? ch.pages.length : ch.n; }

  /* ===== daftar & filter ===== */
  function allGenres() {
    var s = {};
    comics.forEach(function (c) { c.genres.forEach(function (g) { s[g] = 1; }); });
    return Object.keys(s).sort();
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    var r = comics.filter(function (c) {
      if (state.genre !== "Semua" && c.genres.indexOf(state.genre) < 0) return false;
      if (!q) return true;
      return (c.title + " " + c.author + " " + c.genres.join(" ")).toLowerCase().indexOf(q) >= 0;
    });
    r.sort(function (a, b) {
      if (state.sort === "az") return a.title.localeCompare(b.title);
      if (state.sort === "tahun") return b.year - a.year;
      return lastDate(b) < lastDate(a) ? -1 : 1;
    });
    return r;
  }

  function cardHTML(c) {
    var n = c.chapters.length;
    return '<a class="card" href="#komik-' + esc(c.id) + '"><div class="cv"><img src="' + coverSrc(c) + '" alt="Sampul ' + esc(c.title) + '" loading="lazy">' +
      (c.sample ? '<span class="badge">CONTOH</span>' : "") + '<span class="badge r">' + esc(c.status) + "</span></div><h3>" + esc(c.title) +
      '</h3><div class="meta">' + n + " bab · " + esc(c.genres.join(", ")) + "</div></a>";
  }

  function listHTML(withHero) {
    var all = filtered();
    var pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;
    var slice = all.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
    var chips = ["Semua"].concat(allGenres()).map(function (g) {
      return '<button type="button" class="chip" data-genre="' + esc(g) + '" aria-pressed="' + (state.genre === g) + '">' + esc(g) + "</button>";
    }).join("");
    var h = "";
    if (withHero && all.length) {
      var c = all[0], ch = c.chapters[c.chapters.length - 1];
      h += '<section class="hero" aria-label="Rilis terbaru"><a href="#komik-' + esc(c.id) + '"><img src="' + coverSrc(c) + '" alt="Sampul ' + esc(c.title) + '"></a><div class="info"><span class="eyebrow">Rilis terbaru' + (ch ? " · " + esc(fmtDate(ch.date)) : "") + "</span><h1>" + esc(c.title) + '</h1><p class="syn">' + esc(c.synopsis) + '</p><div style="display:flex;gap:10px;flex-wrap:wrap">' +
        (ch ? '<a class="btn" href="#baca-' + esc(c.id) + "-" + c.chapters.length + '">Baca ' + esc(ch.title.split(":")[0]) + "</a>" : "") + '<a class="btn alt" href="#komik-' + esc(c.id) + '">Detail</a></div></div></section>';
    }
    h += '<div class="sechead"><h2>' + (withHero ? "Komik terbaru" : "Semua komik") + "</h2><small>" + all.length + " judul</small></div>";
    h += '<div class="filters" role="group" aria-label="Filter genre">' + chips + '<select id="sort" aria-label="Urutkan"><option value="baru"' + (state.sort === "baru" ? " selected" : "") + '>Rilis terbaru</option><option value="az"' + (state.sort === "az" ? " selected" : "") + '>Judul A-Z</option><option value="tahun"' + (state.sort === "tahun" ? " selected" : "") + ">Tahun terbit</option></select></div>";
    h += slice.length ? '<div class="grid">' + slice.map(cardHTML).join("") + "</div>" : '<p class="empty">Tidak ada komik yang cocok. Coba kata kunci atau genre lain.</p>';
    if (pages > 1) {
      h += '<div class="pager" role="navigation" aria-label="Halaman daftar"><button data-pg="' + (state.page - 1) + '"' + (state.page === 1 ? " disabled" : "") + ">Sebelumnya</button>";
      for (var i = 1; i <= pages; i++) h += '<button data-pg="' + i + '"' + (i === state.page ? ' aria-current="true"' : "") + ">" + i + "</button>";
      h += '<button data-pg="' + (state.page + 1) + '"' + (state.page === pages ? " disabled" : "") + ">Berikutnya</button></div>";
    }
    return h;
  }

  function noticeHTML() {
    var hasSample = comics.some(function (c) { return c.sample; });
    if (!hasSample) return "";
    return '<div class="notice"><span><strong>Data contoh.</strong> Semua judul bertanda CONTOH hanya mengisi struktur situs.</span><button type="button" id="clearsample">Hapus semua contoh</button></div>';
  }

  /* ===== halaman ===== */
  function renderHome(all) {
    view.innerHTML = noticeHTML() + listHTML(!all);
    bindList();
  }
  function bindList() {
    view.querySelectorAll("[data-genre]").forEach(function (b) {
      b.addEventListener("click", function () { state.genre = b.getAttribute("data-genre"); state.page = 1; route(); });
    });
    var s = document.getElementById("sort");
    if (s) s.addEventListener("change", function () { state.sort = s.value; state.page = 1; route(); });
    view.querySelectorAll("[data-pg]").forEach(function (b) {
      b.addEventListener("click", function () { state.page = +b.getAttribute("data-pg"); route(); window.scrollTo(0, 0); });
    });
    var cs = document.getElementById("clearsample");
    if (cs) cs.addEventListener("click", function () { comics = comics.filter(function (c) { return !c.sample; }); route(); });
  }

  function renderDetail(c) {
    var chs = c.chapters.map(function (ch, i) {
      return '<li><a href="#baca-' + esc(c.id) + "-" + (i + 1) + '"><span>' + esc(ch.title) + "</span><span>" + pageCount(ch) + " hal · " + esc(fmtDate(ch.date)) + "</span></a></li>";
    }).slice().reverse().join("");
    view.innerHTML = '<a class="back" href="#beranda">← Kembali</a><div class="detail"><div class="cover"><img src="' + coverSrc(c) + '" alt="Sampul ' + esc(c.title) + '"></div><div class="body"><span class="eyebrow">' + esc(c.genres.join(" · ")) + "</span><h1>" + esc(c.title) +
      '</h1><dl class="facts" style="margin:0"><div><dt>Pengarang</dt><dd>' + esc(c.author) + "</dd></div><div><dt>Status</dt><dd>" + esc(c.status) + "</dd></div><div><dt>Tahun</dt><dd>" + c.year + "</dd></div><div><dt>Bab</dt><dd>" + c.chapters.length + "</dd></div></dl><p class=\"syn\">" + esc(c.synopsis) + "</p>" +
      (c.chapters.length ? '<div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#baca-' + esc(c.id) + '-1">Mulai dari Bab 1</a><a class="btn alt" href="#baca-' + esc(c.id) + "-" + c.chapters.length + '">Bab terbaru</a></div>' : "") +
      '<div class="sechead" style="margin:8px 0 0"><h2>Daftar bab</h2></div>' + (chs ? '<ol class="chlist">' + chs + "</ol>" : '<p class="empty">Belum ada bab.</p>') + "</div></div>";
  }

  function renderReader(c, n) {
    var ch = c.chapters[n - 1];
    var total = pageCount(ch), cur = 0;
    var imgs = "";
    for (var i = 0; i < total; i++) imgs += '<img src="' + pageSrc(c, ch, i) + '" alt="' + esc(ch.title) + ", halaman " + (i + 1) + '" loading="' + (i < 2 ? "eager" : "lazy") + '">';
    view.innerHTML = '<a class="back" href="#komik-' + esc(c.id) + '">← ' + esc(c.title) + '</a><div class="rbar"><div class="t">' + esc(ch.title) + '</div><div class="ctl"><button id="prevch"' + (n <= 1 ? " disabled" : "") + '>Bab sebelumnya</button><button id="mode">' + (state.mode === "scroll" ? "Mode per halaman" : "Mode gulir") + '</button><button id="nextch"' + (n >= c.chapters.length ? " disabled" : "") + '>Bab berikutnya</button></div></div>' +
      '<div class="pages' + (state.mode === "single" ? " single" : "") + '" id="pages">' + imgs + '</div><div class="pageno" id="pageno"></div>' +
      '<div class="ctl rbar" id="single" ' + (state.mode === "single" ? "" : "hidden") + ' style="justify-content:center"><button id="pp">← Halaman sebelumnya</button><button id="np">Halaman berikutnya →</button></div>';
    var els = view.querySelectorAll("#pages img");
    function show() {
      els.forEach(function (im, i) { im.classList.toggle("on", i === cur); });
      document.getElementById("pageno").textContent = state.mode === "single" ? "Halaman " + (cur + 1) + " dari " + total : total + " halaman";
      document.getElementById("pp").disabled = cur === 0;
      document.getElementById("np").disabled = cur === total - 1;
    }
    show();
    document.getElementById("pp").addEventListener("click", function () { if (cur > 0) { cur--; show(); window.scrollTo(0, 0); } });
    document.getElementById("np").addEventListener("click", function () { if (cur < total - 1) { cur++; show(); window.scrollTo(0, 0); } });
    document.getElementById("mode").addEventListener("click", function () { state.mode = state.mode === "scroll" ? "single" : "scroll"; renderReader(c, n); });
    document.getElementById("prevch").addEventListener("click", function () { location.hash = "baca-" + c.id + "-" + (n - 1); });
    document.getElementById("nextch").addEventListener("click", function () { location.hash = "baca-" + c.id + "-" + (n + 1); });
    window.__readerKey = function (e) {
      if (state.mode !== "single") return;
      if (e.key === "ArrowRight") document.getElementById("np").click();
      if (e.key === "ArrowLeft") document.getElementById("pp").click();
    };
  }

  function renderAdmin() {
    var mine = comics.map(function (c) { return '<li><span>' + esc(c.title) + (c.sample ? " (contoh)" : "") + '</span><button type="button" data-del="' + esc(c.id) + '">Hapus</button></li>'; }).join("");
    view.innerHTML = '<div class="sechead" style="margin-top:0"><h1>Kelola komik</h1></div><div class="admin"><form class="panel" id="addform"><h2>Tambah komik</h2>' +
      '<label>Judul<input type="text" id="f-title" required></label><label>Pengarang<input type="text" id="f-author" required></label>' +
      '<label>Genre (pisahkan dengan koma)<input type="text" id="f-genre" placeholder="Aksi, Drama"></label>' +
      '<label>Status<select id="f-status"><option>Berlanjut</option><option>Tamat</option><option>Hiatus</option></select></label>' +
      '<label>Sinopsis<textarea id="f-syn"></textarea></label><label>Sampul (gambar)<input type="file" id="f-cover" accept="image/*"></label>' +
      '<label>Judul bab pertama<input type="text" id="f-ch" value="Bab 1"></label><label>Halaman bab pertama (pilih banyak gambar, urut nama file)<input type="file" id="f-pages" accept="image/*" multiple></label>' +
      '<button class="btn" type="submit">Simpan komik</button><p class="hint">Data yang ditambahkan di sini hanya tersimpan selama halaman ini terbuka. Agar permanen untuk semua pembaca, kirim gambar komik Anda ke Claude dan minta ditanam ke situs.</p></form>' +
      '<div class="panel"><h2>Daftar saat ini</h2>' + (mine ? '<ul class="mylist">' + mine + "</ul>" : '<p class="hint">Belum ada komik.</p>') + "</div></div>";
    view.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () { var id = b.getAttribute("data-del"); comics = comics.filter(function (c) { return c.id !== id; }); renderAdmin(); });
    });
    document.getElementById("addform").addEventListener("submit", function (e) {
      e.preventDefault();
      var title = document.getElementById("f-title").value.trim();
      var id = slug(title), k = 2; while (byId(id)) { id = slug(title) + "-" + k++; }
      var cov = document.getElementById("f-cover").files[0];
      var files = Array.prototype.slice.call(document.getElementById("f-pages").files).sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); });
      var c = {
        id: id, title: title, author: document.getElementById("f-author").value.trim(),
        genres: document.getElementById("f-genre").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean),
        status: document.getElementById("f-status").value, year: new Date().getFullYear(), hue: Math.floor(Math.random() * 360),
        synopsis: document.getElementById("f-syn").value.trim() || "Belum ada sinopsis.", cover: cov ? URL.createObjectURL(cov) : null, chapters: []
      };
      if (!c.genres.length) c.genres = ["Lainnya"];
      if (files.length) c.chapters.push({ title: document.getElementById("f-ch").value.trim() || "Bab 1", date: new Date().toISOString().slice(0, 10), pages: files.map(function (f) { return URL.createObjectURL(f); }) });
      comics.push(c);
      location.hash = "komik-" + id;
    });
  }

  /* ===== router ===== */
  function setNav(name) {
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  function route() {
    var h = (location.hash || "#beranda").slice(1);
    window.__readerKey = null;
    var m;
    if ((m = h.match(/^komik-(.+)$/)) && byId(m[1])) { setNav(""); renderDetail(byId(m[1])); }
    else if ((m = h.match(/^baca-(.+)-(\d+)$/)) && byId(m[1]) && byId(m[1]).chapters[+m[2] - 1]) { setNav(""); renderReader(byId(m[1]), +m[2]); }
    else if (h === "kelola") { setNav("kelola"); renderAdmin(); }
    else if (h === "semua") { setNav("semua"); renderHome(true); }
    else { setNav("beranda"); renderHome(false); }
  }
  window.addEventListener("hashchange", function () { route(); window.scrollTo(0, 0); });
  document.addEventListener("keydown", function (e) { if (window.__readerKey) window.__readerKey(e); });

  var q = document.getElementById("q");
  q.addEventListener("input", function () {
    state.query = q.value; state.page = 1;
    var h = location.hash.slice(1);
    if (h !== "semua" && h !== "beranda" && h !== "") { location.hash = "semua"; } else { route(); q.focus(); }
  });
  document.getElementById("searchform").addEventListener("submit", function (e) { e.preventDefault(); });

  document.getElementById("themebtn").addEventListener("click", function () {
    var r = document.documentElement, dark = r.getAttribute("data-theme") === "dark" || (!r.getAttribute("data-theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    r.setAttribute("data-theme", dark ? "light" : "dark");
  });

  route();
})();
0