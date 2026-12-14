/* ============================================================
   SINDHARI CLASSES — Shared Layout
   Injects header, mobile nav, universal search overlay, footer.
   Keeps every page in sync from one source of truth.
   ============================================================ */

const NAV_LINKS = [
  {href:"index.html", label:"Home"},
  {href:"notes.html", label:"Notes"},
  {href:"books.html", label:"Books"},
  {href:"quiz.html", label:"Quiz"},
  {href:"mock-test.html", label:"Mock Tests"},
  {href:"pyq.html", label:"PYQ"},
  {href:"current-affairs.html", label:"Current Affairs"},
  {href:"videos.html", label:"Videos"},
  {href:"articles.html", label:"Articles"},
  {href:"downloads.html", label:"Downloads"},
  {href:"dashboard.html", label:"Dashboard"},
];

function currentPage(){
  const p = location.pathname.split("/").pop();
  return p === "" ? "index.html" : p;
}

function renderHeader(){
  const cur = currentPage();
  const navHtml = NAV_LINKS.map(l =>
    `<a href="${l.href}" class="${l.href===cur ? 'active':''}">${l.label}</a>`
  ).join("");

  document.body.insertAdjacentHTML("afterbegin", `
  <header class="site-header">
    <div class="container">
      <a href="index.html" class="brand">
        <span class="brand-mark">SC</span>
        <span>
          <span class="brand-name">SINDHARI CLASSES</span>
          <span class="brand-tag">School + Competitive Exams</span>
        </span>
      </a>
      <nav class="main-nav" id="mainNav">${navHtml}</nav>
      <div class="header-actions">
        <button class="search-trigger" id="searchTrigger" aria-label="Search everything">
          🔍 <span>Search notes, books, quiz…</span>
        </button>
        <button class="nav-toggle" id="navToggle" aria-label="Menu">☰</button>
      </div>
    </div>
  </header>

  <div class="search-overlay" id="searchOverlay">
    <div class="search-panel">
      <div class="search-input-row">
        <span>🔍</span>
        <input type="text" id="searchInput" placeholder="Search across notes, books, quiz, videos, PYQ…" autocomplete="off">
        <button class="search-close" id="searchClose">✕</button>
      </div>
      <div id="searchResults">
        <div class="search-hint">Type at least 2 letters — e.g. "Physics", "SSC", "Polity"</div>
      </div>
    </div>
  </div>
  `);
}

function renderFooter(){
  document.body.insertAdjacentHTML("beforeend", `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <h4>Sindhari Classes</h4>
          <p style="color:#B7C4DC; font-size:.88rem; max-width:32ch;">
            One roll number, every resource — notes, books, quizzes, PYQs and current affairs, all interconnected for School and Competitive exam aspirants.
          </p>
        </div>
        <div>
          <h4>Study</h4>
          <a href="notes.html">Notes</a>
          <a href="books.html">Books Library</a>
          <a href="quiz.html">Quiz</a>
          <a href="mock-test.html">Mock Tests</a>
          <a href="pyq.html">Previous Papers</a>
        </div>
        <div>
          <h4>Explore</h4>
          <a href="current-affairs.html">Current Affairs</a>
          <a href="videos.html">Video Lectures</a>
          <a href="articles.html">Articles</a>
          <a href="downloads.html">Downloads</a>
        </div>
        <div>
          <h4>Account</h4>
          <a href="dashboard.html">Dashboard</a>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Sindhari Classes. Built for aspirants, by educators.</span>
        <span>Session 2026–27</span>
      </div>
    </div>
  </footer>
  `);
}

/* ---------------- Universal Search ---------------- */
function initSearch(){
  const trigger = document.getElementById("searchTrigger");
  const overlay = document.getElementById("searchOverlay");
  const closeBtn = document.getElementById("searchClose");
  const input = document.getElementById("searchInput");
  const resultsBox = document.getElementById("searchResults");

  const open = () => { overlay.classList.add("open"); setTimeout(()=>input.focus(), 50); };
  const close = () => { overlay.classList.remove("open"); input.value=""; renderHint(); };

  trigger.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if(e.target === overlay) close(); });
  document.addEventListener("keydown", (e) => {
    if((e.ctrlKey || e.metaKey) && e.key === "k"){ e.preventDefault(); open(); }
    if(e.key === "Escape") close();
  });

  function renderHint(){
    resultsBox.innerHTML = `<div class="search-hint">Type at least 2 letters — e.g. "Physics", "SSC", "Polity"</div>`;
  }

  const SOURCE_META = {
    notes: {label:"Notes", href:"notes.html", meta:i=>`${i.subject||''} · ${i.exam||''}`},
    books: {label:"Books", href:"books.html", meta:i=>`${i.author||''}`},
    quizzes: {label:"Quiz", href:"quiz.html", meta:i=>`${i.subject||''}`},
    "mock-tests": {label:"Mock Tests", href:"mock-test.html", meta:i=>`${i.exam||''}`},
    pyq: {label:"Previous Papers", href:"pyq.html", meta:i=>`${i.exam||''} · ${i.year||''}`},
    "current-affairs": {label:"Current Affairs", href:"current-affairs.html", meta:i=>`${i.tag||''}`},
    videos: {label:"Videos", href:"videos.html", meta:i=>`${i.subject||''} · ${i.duration||''}`},
    articles: {label:"Articles", href:"articles.html", meta:i=>`${i.author||''}`},
    downloads: {label:"Downloads", href:"downloads.html", meta:i=>`${i.type||''} · ${i.size||''}`},
  };

  let searchDebounce = null;
  input.addEventListener("input", () => {
    const q = input.value.trim();
    if(q.length < 2){ renderHint(); return; }
    resultsBox.innerHTML = `<div class="search-hint">Searching…</div>`;
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(async () => {
      const results = await DB.search(q);
      const keys = Object.keys(results);
      if(!keys.length){
        resultsBox.innerHTML = `<div class="search-hint">No results for "${q}". Try a different keyword.</div>`;
        return;
      }
      let html = "";
      keys.forEach(key => {
        const src = SOURCE_META[key];
        if(!src) return;
        html += `<div class="search-group-title">${src.label} (${results[key].length})</div>`;
        results[key].forEach(i => {
          html += `<a class="search-result-item" href="${src.href}">
            <span class="r-title">${i.title}</span>
            <span class="r-meta">${src.meta(i)}</span>
          </a>`;
        });
      });
      resultsBox.innerHTML = html;
    }, 250);
  });
}

function initMobileNav(){
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  toggle.addEventListener("click", () => nav.classList.toggle("mobile-open"));
}

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  initSearch();
  initMobileNav();
});
