/* ======================================================
   BIBLIOTECA VIRTUAL — lógica da aplicação
   Dados guardados em memória (sem backend).
   ====================================================== */

const USERS = {
  "admin": { password: "12345", role: "admin", name: "admin", email: "admin@biblioteca.local", status: "Ativo", registeredDate: "2026-01-01", photo: "👤" },
  "Dalva Paixao": { password: "12345", role: "user", name: "Dalva Paixão", email: "dalva.paixao@email.com", status: "Ativo", registeredDate: "2026-02-14", photo: "👤" }
};

let categories = [
  { id: 1, name: "Romance", description: "Obras de ficção centradas em relações e emoções humanas." },
  { id: 2, name: "Clássico", description: "Obras consagradas da literatura." },
  { id: 3, name: "Educação", description: "Livros técnicos e didáticos." }
];

let authors = [
  { id: 1, name: "Luís de Camões", nationality: "Português", bio: "Poeta clássico, autor de Os Lusíadas." },
  { id: 2, name: "Mia Couto", nationality: "Moçambicano", bio: "Escritor moçambicano premiado internacionalmente." },
  { id: 3, name: "Paulina Chiziane", nationality: "Moçambicana", bio: "Primeira mulher moçambicana a publicar um romance." }
];

let books = [
  { id: 1, title: "Os Lusíadas", author: "Luís de Camões", category: "Clássico", publisher: "Imprensa Nacional", isbn: "978-972-0-00001", year: "1572", language: "Português", pages: "316", synopsis: "Poema épico que narra a história de Portugal através das viagens marítimas.", status: "Disponível", buyLink: "", createdDate: "2026-01-05", views: 24 },
  { id: 2, title: "Terra Sonâmbula", author: "Mia Couto", category: "Romance", publisher: "Caminho", isbn: "978-972-0-00002", year: "1992", language: "Português", pages: "224", synopsis: "Um velho e um menino atravessam um país devastado pela guerra à procura de sentido.", status: "Disponível", buyLink: "", createdDate: "2026-01-10", views: 31 },
  { id: 3, title: "Niketche", author: "Paulina Chiziane", category: "Romance", publisher: "Caminho", isbn: "978-972-0-00003", year: "2002", language: "Português", pages: "324", synopsis: "Uma reflexão sobre poligamia e a condição da mulher em Moçambique.", status: "Disponível", buyLink: "", createdDate: "2026-01-15", views: 18 },
  { id: 4, title: "Introdução à Programação", author: "J. Silva", category: "Educação", publisher: "Editora Técnica", isbn: "978-972-0-00004", year: "2020", language: "Português", pages: "180", synopsis: "Conceitos fundamentais de programação para iniciantes.", status: "Disponível", buyLink: "", createdDate: "2026-02-01", views: 9 }
];

let ratings = [
  { bookId: 2, user: "Dalva Paixão", stars: 5, comment: "Uma obra-prima da literatura moçambicana.", date: "2026-05-03", approved: true }
];

let favorites = { "Dalva Paixão": [3] };
let history = { "Dalva Paixão": [ { bookId: 2, date: "2026-05-02" } ] };
let readBooks = { "Dalva Paixão": [ { bookId: 2, date: "2026-05-03" } ] };

let librarySettings = { name: "Biblioteca Virtual", logo: "📚", contact: "contacto@biblioteca.local", social: "@bibliotecavirtual" };

let nextBookId = 5, nextCategoryId = 4, nextAuthorId = 4;
let currentUser = null;
let activeDetailBookId = null;
let selectedStars = 0;

/* ===================== HELPERS ===================== */
function show(id){
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}
function showPanel(scope, target){
  scope.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.target === target));
  scope.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === target));
}
function initials(title){
  return title.trim().split(" ").slice(0,2).map(w => w[0]).join("").toUpperCase();
}
function bookById(id){ return books.find(b => b.id === id); }
function avgRating(bookId){
  const list = ratings.filter(r => r.bookId === bookId);
  if (!list.length) return null;
  return (list.reduce((s,r) => s + r.stars, 0) / list.length).toFixed(1);
}

/* ===================== LOGIN ===================== */
document.getElementById("login-form").addEventListener("submit", function(e){
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const errorEl = document.getElementById("login-error");
  const account = USERS[username];

  if (!account || account.password !== password){
    errorEl.textContent = "Utilizador ou senha incorretos.";
    return;
  }
  if (account.status === "Bloqueado"){
    errorEl.textContent = "Esta conta está bloqueada. Contacte o administrador.";
    return;
  }

  errorEl.textContent = "";
  currentUser = { username, ...account };
  document.getElementById("login-form").reset();

  if (account.role === "admin"){
    document.getElementById("admin-name-label").textContent = username;
    renderAdmin();
    show("admin-screen");
  } else {
    document.getElementById("user-name-label").textContent = account.name;
    renderUser();
    show("user-screen");
  }
});

document.getElementById("admin-logout").addEventListener("click", () => { currentUser = null; show("login-screen"); });
document.getElementById("user-logout").addEventListener("click", () => { currentUser = null; show("login-screen"); });

document.querySelectorAll("#admin-screen .nav-item").forEach(btn => {
  btn.addEventListener("click", () => showPanel(document.getElementById("admin-screen"), btn.dataset.target));
});
document.querySelectorAll("#user-screen .nav-item").forEach(btn => {
  btn.addEventListener("click", () => showPanel(document.getElementById("user-screen"), btn.dataset.target));
});

/* ===================== ADMIN: OVERVIEW ===================== */
function renderAdmin(){
  populateCategorySelect();
  renderAdminOverview();
  renderBooksTable();
  renderCategoriesTable();
  renderAuthorsTable();
  renderUsersTable();
  renderRatingsTable();
  renderReports();
  loadSettingsForm();
}

function renderAdminOverview(){
  document.getElementById("stat-users").textContent = Object.keys(USERS).length;
  document.getElementById("stat-books").textContent = books.length;
  document.getElementById("stat-categories").textContent = categories.length;
  document.getElementById("stat-authors").textContent = authors.length;
  document.getElementById("stat-ratings").textContent = ratings.length;

  fillList("top-viewed-list", [...books].sort((a,b) => b.views - a.views).slice(0,5),
    b => `<li><span>${b.title}</span><span class="muted">${b.views} vistas</span></li>`);

  const favCounts = books.map(b => ({ b, count: Object.values(favorites).flat().filter(id => id === b.id).length }))
    .sort((x,y) => y.count - x.count).slice(0,5);
  fillListRaw("top-favorited-list", favCounts.map(f => `<li><span>${f.b.title}</span><span class="muted">${f.count} favoritos</span></li>`));

  const latest = Object.entries(USERS).sort((a,b) => new Date(b[1].registeredDate) - new Date(a[1].registeredDate)).slice(0,5);
  fillListRaw("latest-users-list", latest.map(([u,info]) => `<li><span>${info.name}</span><span class="muted">${info.registeredDate}</span></li>`));
}

function fillList(elId, items, renderFn){ fillListRaw(elId, items.map(renderFn)); }
function fillListRaw(elId, htmlArr){
  const el = document.getElementById(elId);
  el.innerHTML = htmlArr.length ? htmlArr.join("") : '<li class="empty">Sem dados.</li>';
}

/* ===================== ADMIN: LIVROS ===================== */
function populateCategorySelect(){
  const sel = document.getElementById("book-category-input");
  sel.innerHTML = categories.map(c => `<option value="${c.name}">${c.name}</option>`).join("");
}

function renderBooksTable(filter = ""){
  const body = document.getElementById("books-table-body");
  const f = filter.toLowerCase();
  const list = books.filter(b => !f || b.title.toLowerCase().includes(f) || b.author.toLowerCase().includes(f) || b.isbn.toLowerCase().includes(f));
  body.innerHTML = list.length ? list.map(b => `
      <tr>
        <td>${b.title}</td><td>${b.author}</td><td>${b.category}</td><td>${b.status}</td>
        <td><button class="table-action" data-action="delete-book" data-id="${b.id}">Eliminar</button></td>
      </tr>`).join("") : '<tr class="empty-row"><td colspan="5">Nenhum livro encontrado.</td></tr>';

  body.querySelectorAll('[data-action="delete-book"]').forEach(btn => {
    btn.addEventListener("click", () => { books = books.filter(b => b.id !== Number(btn.dataset.id)); renderAdmin(); });
  });
}

document.getElementById("book-search").addEventListener("input", e => renderBooksTable(e.target.value));

const addBookBtn = document.getElementById("add-book-btn");
const addBookForm = document.getElementById("add-book-form");
addBookBtn.addEventListener("click", () => addBookForm.classList.toggle("hidden"));
document.getElementById("cancel-book-btn").addEventListener("click", () => resetBookForm());

function resetBookForm(){
  ["book-title-input","book-author-input","book-publisher-input","book-isbn-input","book-year-input","book-language-input","book-pages-input","book-buylink-input","book-synopsis-input"]
    .forEach(id => document.getElementById(id).value = "");
  addBookForm.classList.add("hidden");
}

document.getElementById("save-book-btn").addEventListener("click", () => {
  const title = document.getElementById("book-title-input").value.trim();
  const author = document.getElementById("book-author-input").value.trim();
  if (!title || !author) return;

  books.push({
    id: nextBookId++, title, author,
    category: document.getElementById("book-category-input").value,
    publisher: document.getElementById("book-publisher-input").value.trim(),
    isbn: document.getElementById("book-isbn-input").value.trim(),
    year: document.getElementById("book-year-input").value.trim(),
    language: document.getElementById("book-language-input").value.trim() || "Português",
    pages: document.getElementById("book-pages-input").value.trim(),
    synopsis: document.getElementById("book-synopsis-input").value.trim(),
    status: document.getElementById("book-status-input").value,
    buyLink: document.getElementById("book-buylink-input").value.trim(),
    createdDate: new Date().toISOString().slice(0,10),
    views: 0
  });
  resetBookForm();
  renderAdmin();
});

/* ===================== ADMIN: CATEGORIAS ===================== */
function renderCategoriesTable(){
  const body = document.getElementById("categories-table-body");
  body.innerHTML = categories.length ? categories.map(c => `
      <tr><td>${c.name}</td><td>${c.description}</td>
      <td><button class="table-action" data-action="delete-category" data-id="${c.id}">Eliminar</button></td></tr>`).join("")
    : '<tr class="empty-row"><td colspan="3">Nenhuma categoria.</td></tr>';
  body.querySelectorAll('[data-action="delete-category"]').forEach(btn => {
    btn.addEventListener("click", () => { categories = categories.filter(c => c.id !== Number(btn.dataset.id)); renderAdmin(); });
  });
}

const addCategoryForm = document.getElementById("add-category-form");
document.getElementById("add-category-btn").addEventListener("click", () => addCategoryForm.classList.toggle("hidden"));
document.getElementById("cancel-category-btn").addEventListener("click", () => addCategoryForm.classList.add("hidden"));
document.getElementById("save-category-btn").addEventListener("click", () => {
  const name = document.getElementById("category-name-input").value.trim();
  const description = document.getElementById("category-description-input").value.trim();
  if (!name) return;
  categories.push({ id: nextCategoryId++, name, description });
  document.getElementById("category-name-input").value = "";
  document.getElementById("category-description-input").value = "";
  addCategoryForm.classList.add("hidden");
  renderAdmin();
});

/* ===================== ADMIN: AUTORES ===================== */
function renderAuthorsTable(){
  const body = document.getElementById("authors-table-body");
  body.innerHTML = authors.length ? authors.map(a => `
      <tr><td>${a.name}</td><td>${a.nationality}</td>
      <td><button class="table-action" data-action="delete-author" data-id="${a.id}">Eliminar</button></td></tr>`).join("")
    : '<tr class="empty-row"><td colspan="3">Nenhum autor.</td></tr>';
  body.querySelectorAll('[data-action="delete-author"]').forEach(btn => {
    btn.addEventListener("click", () => { authors = authors.filter(a => a.id !== Number(btn.dataset.id)); renderAdmin(); });
  });
}

const addAuthorForm = document.getElementById("add-author-form");
document.getElementById("add-author-btn").addEventListener("click", () => addAuthorForm.classList.toggle("hidden"));
document.getElementById("cancel-author-btn").addEventListener("click", () => addAuthorForm.classList.add("hidden"));
document.getElementById("save-author-btn").addEventListener("click", () => {
  const name = document.getElementById("author-name-input").value.trim();
  const nationality = document.getElementById("author-nationality-input").value.trim();
  const bio = document.getElementById("author-bio-input").value.trim();
  if (!name) return;
  authors.push({ id: nextAuthorId++, name, nationality, bio });
  document.getElementById("author-name-input").value = "";
  document.getElementById("author-nationality-input").value = "";
  document.getElementById("author-bio-input").value = "";
  addAuthorForm.classList.add("hidden");
  renderAdmin();
});

/* ===================== ADMIN: UTILIZADORES ===================== */
function renderUsersTable(filter = ""){
  const body = document.getElementById("users-table-body");
  const f = filter.toLowerCase();
  const entries = Object.entries(USERS).filter(([u,info]) => !f || info.name.toLowerCase().includes(f) || u.toLowerCase().includes(f));

  body.innerHTML = entries.length ? entries.map(([username, info]) => `
    <tr>
      <td>${info.name}</td><td>${info.email}</td><td>${info.status}</td><td>${info.registeredDate}</td>
      <td>
        ${username === "admin" ? "—" : `
          <button class="table-action" data-action="toggle-status" data-username="${username}">${info.status === "Ativo" ? "Bloquear" : "Ativar"}</button>
          <button class="table-action" data-action="delete-user" data-username="${username}">Eliminar</button>
        `}
      </td>
    </tr>`).join("") : '<tr class="empty-row"><td colspan="5">Nenhum utilizador encontrado.</td></tr>';

  body.querySelectorAll('[data-action="toggle-status"]').forEach(btn => {
    btn.addEventListener("click", () => {
      const u = USERS[btn.dataset.username];
      u.status = u.status === "Ativo" ? "Bloqueado" : "Ativo";
      renderAdmin();
    });
  });
  body.querySelectorAll('[data-action="delete-user"]').forEach(btn => {
    btn.addEventListener("click", () => { delete USERS[btn.dataset.username]; renderAdmin(); });
  });
}

document.getElementById("user-search").addEventListener("input", e => renderUsersTable(e.target.value));

const addUserForm = document.getElementById("add-user-form");
document.getElementById("add-user-btn").addEventListener("click", () => addUserForm.classList.toggle("hidden"));

function resetUserForm(){
  ["user-name-input","user-username-input","user-email-input","user-password-input"].forEach(id => document.getElementById(id).value = "");
  document.getElementById("user-role-input").value = "user";
  addUserForm.classList.add("hidden");
}
document.getElementById("cancel-user-btn").addEventListener("click", resetUserForm);

document.getElementById("save-user-btn").addEventListener("click", () => {
  const name = document.getElementById("user-name-input").value.trim();
  const username = document.getElementById("user-username-input").value.trim();
  const email = document.getElementById("user-email-input").value.trim();
  const password = document.getElementById("user-password-input").value.trim();
  const role = document.getElementById("user-role-input").value;
  if (!name || !username || !password) return;
  if (USERS[username]) { alert("Já existe um utilizador com esse nome de utilizador."); return; }

  USERS[username] = { password, role, name, email, status: "Ativo", registeredDate: new Date().toISOString().slice(0,10), photo: "👤" };
  resetUserForm();
  renderAdmin();
});

/* ===================== ADMIN: AVALIAÇÕES ===================== */
function renderRatingsTable(){
  const body = document.getElementById("ratings-table-body");
  body.innerHTML = ratings.length ? ratings.map((r, i) => {
    const book = bookById(r.bookId);
    return `<tr>
      <td>${book ? book.title : "(removido)"}</td><td>${r.user}</td><td>${"★".repeat(r.stars)}</td>
      <td>${r.comment}</td><td>${r.date}</td><td>${r.approved ? "Aprovado" : "Pendente"}</td>
      <td>
        ${!r.approved ? `<button class="table-action" data-action="approve-rating" data-index="${i}">Aprovar</button>` : ""}
        <button class="table-action" data-action="delete-rating" data-index="${i}">Eliminar</button>
      </td>
    </tr>`;
  }).join("") : '<tr class="empty-row"><td colspan="7">Nenhuma avaliação.</td></tr>';

  body.querySelectorAll('[data-action="approve-rating"]').forEach(btn => {
    btn.addEventListener("click", () => { ratings[Number(btn.dataset.index)].approved = true; renderAdmin(); });
  });
  body.querySelectorAll('[data-action="delete-rating"]').forEach(btn => {
    btn.addEventListener("click", () => { ratings.splice(Number(btn.dataset.index), 1); renderAdmin(); });
  });
}

/* ===================== ADMIN: RELATÓRIOS ===================== */
function renderReports(){
  fillList("report-top-viewed", [...books].sort((a,b) => b.views - a.views).slice(0,5),
    b => `<li><span>${b.title}</span><span class="muted">${b.views} vistas</span></li>`);

  const favCounts = books.map(b => ({ b, count: Object.values(favorites).flat().filter(id => id === b.id).length }))
    .sort((x,y) => y.count - x.count).slice(0,5);
  fillListRaw("report-top-favorited", favCounts.map(f => `<li><span>${f.b.title}</span><span class="muted">${f.count}</span></li>`));

  const rated = books.map(b => ({ b, avg: avgRating(b.id), count: ratings.filter(r => r.bookId === b.id).length }))
    .filter(x => x.avg !== null).sort((x,y) => y.avg - x.avg).slice(0,5);
  fillListRaw("report-top-rated", rated.map(x => `<li><span>${x.b.title}</span><span class="muted">${x.avg} ★ (${x.count})</span></li>`));

  const catCounts = categories.map(c => ({ c, count: books.filter(b => b.category === c.name).length }))
    .sort((x,y) => y.count - x.count);
  fillListRaw("report-top-categories", catCounts.map(x => `<li><span>${x.c.name}</span><span class="muted">${x.count} livros</span></li>`));

  document.getElementById("report-total-users").textContent = Object.keys(USERS).length;
}

/* ===================== ADMIN: CONFIGURAÇÕES ===================== */
function loadSettingsForm(){
  document.getElementById("setting-name-input").value = librarySettings.name;
  document.getElementById("setting-contact-input").value = librarySettings.contact;
  document.getElementById("setting-social-input").value = librarySettings.social;
}
document.getElementById("save-settings-btn").addEventListener("click", () => {
  librarySettings.name = document.getElementById("setting-name-input").value.trim();
  librarySettings.contact = document.getElementById("setting-contact-input").value.trim();
  librarySettings.social = document.getElementById("setting-social-input").value.trim();
  const msg = document.getElementById("settings-saved-msg");
  msg.textContent = "Alterações guardadas com sucesso.";
  setTimeout(() => msg.textContent = "", 2500);
});

/* ======================================================
   UTILIZADOR
   ====================================================== */
function renderUser(){
  const name = currentUser.name;
  if (!favorites[name]) favorites[name] = [];
  if (!history[name]) history[name] = [];
  if (!readBooks[name]) readBooks[name] = [];

  populateCatalogFilters();
  renderUserOverview();
  renderUserCatalog();
  renderFavorites();
  renderHistory();
  renderReadBooks();
  loadProfileForm();
}

function populateCatalogFilters(){
  const catSel = document.getElementById("catalog-filter-category");
  const langSel = document.getElementById("catalog-filter-language");
  const cats = [...new Set(books.map(b => b.category))];
  const langs = [...new Set(books.map(b => b.language))];
  catSel.innerHTML = '<option value="">Todas as categorias</option>' + cats.map(c => `<option value="${c}">${c}</option>`).join("");
  langSel.innerHTML = '<option value="">Todos os idiomas</option>' + langs.map(l => `<option value="${l}">${l}</option>`).join("");
}

/* ----- Painel Principal ----- */
function renderUserOverview(){
  const name = currentUser.name;
  document.getElementById("welcome-message").textContent = `Bem-vindo(a), ${name}`;
  document.getElementById("stat-viewed").textContent = (history[name] || []).length;
  document.getElementById("stat-favorites").textContent = (favorites[name] || []).length;

  const recent = [...(history[name] || [])].reverse().slice(0,3).map(h => bookById(h.bookId)).filter(Boolean);
  document.getElementById("recent-viewed-grid").innerHTML = recent.length
    ? recent.map(b => bookCardHTML(b)).join("") : "<p>Ainda não visualizou nenhum livro.</p>";
  attachBookCardEvents(document.getElementById("recent-viewed-grid"));

  const notFav = books.filter(b => !(favorites[name] || []).includes(b.id));
  const recs = notFav.sort(() => 0.5 - Math.random()).slice(0,3);
  document.getElementById("recommendations-grid").innerHTML = recs.length
    ? recs.map(b => bookCardHTML(b)).join("") : "<p>Sem recomendações no momento.</p>";
  attachBookCardEvents(document.getElementById("recommendations-grid"));
}

/* ----- Cartão de livro ----- */
function bookCardHTML(book){
  const name = currentUser.name;
  const isFav = (favorites[name] || []).includes(book.id);
  return `
    <div class="book-card" data-id="${book.id}">
      <div class="book-cover">${initials(book.title)}</div>
      <span class="book-title">${book.title}</span>
      <span class="book-author">${book.author}</span>
      <span class="book-category">${book.category}</span>
      <div class="book-actions">
        <button class="book-btn view-btn">Ver detalhes</button>
        <button class="book-btn fav-btn ${isFav ? "active-state" : ""}">${isFav ? "★ Favorito" : "☆ Favorito"}</button>
      </div>
    </div>`;
}

function attachBookCardEvents(container){
  container.querySelectorAll(".book-card").forEach(card => {
    const id = Number(card.dataset.id);
    const name = currentUser.name;

    card.querySelector(".view-btn").addEventListener("click", () => openBookDetails(id));

    card.querySelector(".fav-btn").addEventListener("click", () => {
      if (favorites[name].includes(id)) favorites[name] = favorites[name].filter(f => f !== id);
      else favorites[name].push(id);
      renderUser();
      if (document.getElementById("user-book-details").classList.contains("active")) openBookDetails(id);
    });
  });
}

/* ----- Catálogo ----- */
function getFilteredCatalog(){
  const search = document.getElementById("catalog-search").value.toLowerCase();
  const cat = document.getElementById("catalog-filter-category").value;
  const lang = document.getElementById("catalog-filter-language").value;
  const sort = document.getElementById("catalog-sort").value;

  let list = books.filter(b =>
    (!search || b.title.toLowerCase().includes(search) || b.author.toLowerCase().includes(search) || b.isbn.toLowerCase().includes(search)) &&
    (!cat || b.category === cat) &&
    (!lang || b.language === lang)
  );

  if (sort === "recent") list = [...list].sort((a,b) => new Date(b.createdDate) - new Date(a.createdDate));
  if (sort === "popular") list = [...list].sort((a,b) => b.views - a.views);
  if (sort === "az") list = [...list].sort((a,b) => a.title.localeCompare(b.title));
  return list;
}

function renderUserCatalog(){
  const grid = document.getElementById("user-catalog-grid");
  const list = getFilteredCatalog();
  grid.innerHTML = list.length ? list.map(b => bookCardHTML(b)).join("") : "<p>Nenhum livro encontrado.</p>";
  attachBookCardEvents(grid);
}
["catalog-search","catalog-filter-category","catalog-filter-language","catalog-sort"].forEach(id => {
  document.getElementById(id).addEventListener("input", renderUserCatalog);
});

/* ----- Detalhes do livro ----- */
function openBookDetails(id){
  const book = bookById(id);
  if (!book) return;
  activeDetailBookId = id;
  selectedStars = 0;

  const name = currentUser.name;
  book.views++;
  if (!history[name].some(h => h.bookId === id)) history[name].push({ bookId: id, date: new Date().toISOString().slice(0,10) });

  const isFav = (favorites[name] || []).includes(id);
  const isRead = (readBooks[name] || []).some(r => r.bookId === id);
  const avg = avgRating(id);
  const bookRatings = ratings.filter(r => r.bookId === id && r.approved);

  document.getElementById("book-details-content").innerHTML = `
    <div class="book-detail-card">
      <div class="book-detail-cover">${initials(book.title)}</div>
      <div>
        <div class="book-detail-title">${book.title}</div>
        <div class="book-detail-author">${book.author}</div>
        <div class="book-meta-grid">
          <div><span>Editora</span>${book.publisher || "—"}</div>
          <div><span>Ano</span>${book.year || "—"}</div>
          <div><span>Categoria</span>${book.category}</div>
          <div><span>ISBN</span>${book.isbn || "—"}</div>
          <div><span>Páginas</span>${book.pages || "—"}</div>
          <div><span>Idioma</span>${book.language}</div>
          <div><span>Estado</span>${book.status}</div>
          <div><span>Avaliação média</span>${avg ? avg + " ★" : "Sem avaliações"}</div>
        </div>
        <p class="book-synopsis">${book.synopsis || "Sem sinopse disponível."}</p>
        <div class="book-actions">
          <button class="book-btn fav-btn ${isFav ? "active-state" : ""}" id="detail-fav-btn">${isFav ? "★ Favorito" : "☆ Favorito"}</button>
          <button class="book-btn ${isRead ? "active-state" : ""}" id="detail-read-btn">${isRead ? "✔ Marcado como lido" : "Marcar como lido"}</button>
          ${book.buyLink ? `<a class="book-btn" href="${book.buyLink}" target="_blank" style="text-decoration:none;text-align:center;">Comprar</a>` : ""}
        </div>

        <div class="rating-form">
          <strong style="font-size:13px;">Avaliar este livro</strong>
          <div class="star-row" id="star-row">
            ${[1,2,3,4,5].map(n => `<button type="button" class="star-btn" data-star="${n}">★</button>`).join("")}
          </div>
          <textarea id="rating-comment-input" rows="2" placeholder="Escreva um comentário..."></textarea>
          <button class="btn-primary btn-small" id="submit-rating-btn">Enviar avaliação</button>
        </div>

        <div class="comments-list" style="margin-top:16px;">
          <strong style="font-size:13px;">Comentários</strong>
          ${bookRatings.length ? bookRatings.map((r,i) => `
            <div class="comment-item">
              <div class="comment-head"><span>${r.user} — ${"★".repeat(r.stars)}</span><span class="muted">${r.date}</span></div>
              <div>${r.comment}</div>
              ${r.user === name ? `<div class="comment-actions">
                <button data-action="delete-comment" data-bookid="${id}" data-user="${r.user}">Eliminar</button>
              </div>` : ""}
            </div>`).join("") : '<p class="muted" style="font-size:12.5px;margin-top:8px;">Ainda sem comentários.</p>'}
        </div>
      </div>
    </div>
  `;

  document.getElementById("detail-fav-btn").addEventListener("click", () => {
    if (favorites[name].includes(id)) favorites[name] = favorites[name].filter(f => f !== id);
    else favorites[name].push(id);
    openBookDetails(id);
  });

  document.getElementById("detail-read-btn").addEventListener("click", () => {
    if (!readBooks[name].some(r => r.bookId === id)){
      readBooks[name].push({ bookId: id, date: new Date().toISOString().slice(0,10) });
      openBookDetails(id);
    }
  });

  document.querySelectorAll("#star-row .star-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedStars = Number(btn.dataset.star);
      document.querySelectorAll("#star-row .star-btn").forEach(b => b.classList.toggle("selected", Number(b.dataset.star) <= selectedStars));
    });
  });

  document.getElementById("submit-rating-btn").addEventListener("click", () => {
    const comment = document.getElementById("rating-comment-input").value.trim();
    if (!selectedStars || !comment) { alert("Escolha uma nota e escreva um comentário."); return; }
    ratings = ratings.filter(r => !(r.bookId === id && r.user === name));
    ratings.push({ bookId: id, user: name, stars: selectedStars, comment, date: new Date().toISOString().slice(0,10), approved: true });
    openBookDetails(id);
  });

  document.querySelectorAll('[data-action="delete-comment"]').forEach(btn => {
    btn.addEventListener("click", () => {
      ratings = ratings.filter(r => !(r.bookId === Number(btn.dataset.bookid) && r.user === btn.dataset.user));
      openBookDetails(id);
    });
  });

  showPanel(document.getElementById("user-screen"), "user-book-details");
  renderUserOverview();
}

document.getElementById("back-to-catalog").addEventListener("click", () => {
  showPanel(document.getElementById("user-screen"), "user-catalog");
  renderUserCatalog();
});

/* ----- Favoritos ----- */
function renderFavorites(){
  const name = currentUser.name;
  const grid = document.getElementById("user-favorites-grid");
  const favBooks = books.filter(b => (favorites[name] || []).includes(b.id));
  grid.innerHTML = favBooks.length ? favBooks.map(b => bookCardHTML(b)).join("") : "<p>Ainda não marcou livros como favoritos.</p>";
  attachBookCardEvents(grid);
}

/* ----- Histórico ----- */
function renderHistory(){
  const name = currentUser.name;
  const body = document.getElementById("history-table-body");
  const list = [...(history[name] || [])].reverse();
  body.innerHTML = list.length ? list.map(h => `<tr><td>${bookById(h.bookId)?.title || "(removido)"}</td><td>${h.date}</td></tr>`).join("")
    : '<tr class="empty-row"><td colspan="2">Sem histórico.</td></tr>';
}

/* ----- Livros Lidos ----- */
function renderReadBooks(){
  const name = currentUser.name;
  const body = document.getElementById("readbooks-table-body");
  const list = [...(readBooks[name] || [])].reverse();
  body.innerHTML = list.length ? list.map(r => `<tr><td>${bookById(r.bookId)?.title || "(removido)"}</td><td>${r.date}</td></tr>`).join("")
    : '<tr class="empty-row"><td colspan="2">Ainda não marcou nenhum livro como lido.</td></tr>';
}

/* ----- Perfil ----- */
function loadProfileForm(){
  const info = USERS[currentUser.username];
  document.getElementById("profile-photo-display").textContent = info.photo || "👤";
  document.getElementById("profile-name-input").value = info.name;
  document.getElementById("profile-email-input").value = info.email;
  document.getElementById("profile-created-input").value = info.registeredDate;
}
document.getElementById("save-profile-btn").addEventListener("click", () => {
  const info = USERS[currentUser.username];
  info.name = document.getElementById("profile-name-input").value.trim() || info.name;
  info.email = document.getElementById("profile-email-input").value.trim();
  const newPassword = document.getElementById("profile-password-input").value.trim();
  if (newPassword) info.password = newPassword;
  document.getElementById("profile-password-input").value = "";
  currentUser.name = info.name;
  document.getElementById("user-name-label").textContent = info.name;
  const msg = document.getElementById("profile-saved-msg");
  msg.textContent = "Perfil atualizado com sucesso.";
  setTimeout(() => msg.textContent = "", 2500);
});
