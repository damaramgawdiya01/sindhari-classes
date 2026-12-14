/* ============================================================
   SINDHARI CLASSES — Admin Panel Logic
   All changes go through the backend API and MySQL, so they
   are visible to every visitor immediately (no more per-browser
   localStorage — this is now a real shared database).
   ============================================================ */

function switchAdminTab(tab){
  document.querySelectorAll(".admin-panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".admin-side a").forEach(a => a.classList.remove("active"));
  document.getElementById("panel-"+tab).classList.add("active");
  document.getElementById("navlink-"+tab).classList.add("active");
  if(tab === "overview") renderOverview();
  if(tab === "notes") renderTable("notes");
  if(tab === "books") renderTable("books");
  if(tab === "quizzes") renderTable("quizzes");
  if(tab === "categories") renderCategories();
  if(tab === "users") renderUsers();
}

async function renderOverview(){
  const panel = document.getElementById("panel-overview");
  panel.innerHTML = `<h2>Overview</h2><p style="color:var(--ink-soft); margin-top:-8px;">Loading live stats from the database…</p>`;
  const c = await DB.counts();
  panel.innerHTML = `
    <h2>Overview</h2>
    <p style="color:var(--ink-soft); margin-top:-8px;">Live snapshot straight from MySQL — visible to every visitor on the site.</p>
    <div class="admin-stat-cards">
      <div class="card"><span class="tag">Content</span><b>${c.notes ?? 0}</b><p>Notes Published</p></div>
      <div class="card"><span class="tag">Content</span><b>${c.books ?? 0}</b><p>Books in Library</p></div>
      <div class="card"><span class="tag">Content</span><b>${c.quizzes ?? 0}</b><p>Quizzes Live</p></div>
      <div class="card"><span class="tag">Content</span><b>${c["mock-tests"] ?? 0}</b><p>Mock Tests</p></div>
    </div>
    <div class="card">
      <h3>Quick Actions</h3>
      <div class="hero-ctas">
        <button class="btn btn-primary btn-sm" onclick="switchAdminTab('notes')">+ Add Note</button>
        <button class="btn btn-primary btn-sm" onclick="switchAdminTab('books')">+ Add Book</button>
        <button class="btn btn-primary btn-sm" onclick="switchAdminTab('quizzes')">+ Create Quiz</button>
      </div>
    </div>
  `;
}

const TABLE_CONFIG = {
  notes: {
    cols: ["title","subject","exam","type","author"],
    formFields: [
      {name:"title", label:"Note Title", type:"text", required:true},
      {name:"subject", label:"Subject", type:"text", required:true},
      {name:"exam", label:"Exam / Class", type:"text", required:true},
      {name:"type", label:"Format", type:"select", options:["HTML","PDF"]},
      {name:"author", label:"Author", type:"text", value:"Sindhari Faculty"},
      {name:"description", label:"Short Description", type:"textarea", required:true},
    ]
  },
  books: {
    cols: ["title","author","subject","exam","lang"],
    formFields: [
      {name:"title", label:"Book Title", type:"text", required:true},
      {name:"author", label:"Author / Publication", type:"text", required:true},
      {name:"subject", label:"Subject", type:"text", required:true},
      {name:"exam", label:"Exam / Class", type:"text", required:true},
      {name:"language", label:"Language", type:"text", value:"English"},
      {name:"pages", label:"Pages", type:"text", value:"200"},
      {name:"description", label:"Short Description", type:"textarea", required:true},
    ]
  },
  quizzes: {
    cols: ["title","subject","exam","duration","negative"],
    formFields: [
      {name:"title", label:"Quiz Title", type:"text", required:true},
      {name:"subject", label:"Subject", type:"text", required:true},
      {name:"exam", label:"Exam / Class", type:"text", required:true},
      {name:"duration", label:"Duration (seconds)", type:"text", value:"600"},
      {name:"negativeMarking", label:"Negative Marking (0 to 1)", type:"text", value:"0.25"},
    ]
  }
};

async function renderTable(type){
  const cfg = TABLE_CONFIG[type];
  const panel = document.getElementById("panel-"+type);
  panel.innerHTML = `<h2>Manage ${type.charAt(0).toUpperCase()+type.slice(1)}</h2><p style="color:var(--ink-soft);">Loading…</p>`;
  const items = await DB.get(type);
  panel.innerHTML = `
    <div class="admin-toolbar">
      <h2 style="margin:0;">Manage ${type.charAt(0).toUpperCase()+type.slice(1)}</h2>
      <button class="btn btn-primary btn-sm" onclick="showAddForm('${type}')">+ Add ${type.slice(0,-1)}</button>
    </div>
    <div id="formHolder-${type}"></div>
    <table class="admin-table">
      <thead><tr>${cfg.cols.map(c=>`<th>${c}</th>`).join("")}<th>Source</th><th>Actions</th></tr></thead>
      <tbody>
        ${items.map(item => `
          <tr>
            ${cfg.cols.map(c => `<td>${item[c] ?? ""}</td>`).join("")}
            <td>${item.custom ? '<span class="badge-new">Admin</span>' : 'Seed'}</td>
            <td>
              ${type==='quizzes' ? `<button class="icon-btn" onclick="showAddQuestionForm('${item.id}','${item.title.replace(/'/g,"\\'")}')">+ Question</button>` : ''}
              ${item.custom ? `<button class="icon-btn danger" onclick="deleteItem('${type}','${item.id}')">Delete</button>` : `<span style="color:var(--ink-soft); font-size:.8rem;">Locked</span>`}
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function showAddForm(type){
  const cfg = TABLE_CONFIG[type];
  const holder = document.getElementById("formHolder-"+type);
  holder.innerHTML = `
    <div class="admin-form">
      <h3>Add New ${type.slice(0,-1)}</h3>
      <form id="form-${type}">
        ${cfg.formFields.map(f => `
          <div class="form-row">
            <label>${f.label}${f.required ? " *":""}</label>
            ${f.type === "select"
              ? `<select name="${f.name}">${f.options.map(o=>`<option value="${o}">${o}</option>`).join("")}</select>`
              : f.type === "textarea"
                ? `<textarea name="${f.name}" rows="3" ${f.required?"required":""}></textarea>`
                : `<input type="text" name="${f.name}" value="${f.value||''}" ${f.required?"required":""}>`
            }
          </div>
        `).join("")}
        <button type="submit" class="btn btn-primary btn-sm">Save</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('formHolder-${type}').innerHTML=''">Cancel</button>
      </form>
    </div>
  `;
  document.getElementById(`form-${type}`).addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = e.target.querySelector("button[type=submit]");
    submitBtn.disabled = true; submitBtn.textContent = "Saving…";
    const data = {};
    new FormData(e.target).forEach((v,k) => data[k] = v);
    try{
      await DB.add(type, data);
      holder.innerHTML = "";
      renderTable(type);
      renderOverview();
    }catch(err){
      if(err.message === "UNAUTHORIZED"){
        alert("Your admin session expired. Please log in again.");
        localStorage.removeItem("sindhari_admin_token");
        location.reload();
        return;
      }
      alert("Could not save — check that the backend/database is running.");
      submitBtn.disabled = false; submitBtn.textContent = "Save";
    }
  });
}

function showAddQuestionForm(quizId, quizTitle){
  const holder = document.getElementById("formHolder-quizzes");
  holder.innerHTML = `
    <div class="admin-form">
      <h3>Add Question to "${quizTitle}"</h3>
      <form id="form-question">
        <div class="form-row"><label>Question *</label><textarea name="question" rows="2" required></textarea></div>
        <div class="form-row"><label>Option A *</label><input type="text" name="optA" required></div>
        <div class="form-row"><label>Option B *</label><input type="text" name="optB" required></div>
        <div class="form-row"><label>Option C *</label><input type="text" name="optC" required></div>
        <div class="form-row"><label>Option D *</label><input type="text" name="optD" required></div>
        <div class="form-row"><label>Correct Option *</label>
          <select name="correct"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select>
        </div>
        <div class="form-row"><label>Explanation</label><textarea name="exp" rows="2"></textarea></div>
        <button type="submit" class="btn btn-primary btn-sm">Save Question</button>
        <button type="button" class="btn btn-ghost btn-sm" onclick="document.getElementById('formHolder-quizzes').innerHTML=''">Cancel</button>
      </form>
    </div>
  `;
  document.getElementById("form-question").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const question = {
      question: fd.get("question"),
      opts: [fd.get("optA"), fd.get("optB"), fd.get("optC"), fd.get("optD")],
      correct: parseInt(fd.get("correct")),
      exp: fd.get("exp") || "",
    };
    try{
      await DB.addQuizQuestion(quizId, question);
      alert("Question added!");
      holder.innerHTML = "";
    }catch(err){
      if(err.message === "UNAUTHORIZED"){
        alert("Your admin session expired. Please log in again.");
        localStorage.removeItem("sindhari_admin_token");
        location.reload();
        return;
      }
      alert("Could not save question — check backend/database.");
    }
  });
}

async function deleteItem(type, id){
  if(confirm("Delete this item? This cannot be undone.")){
    try{
      await DB.remove(type, id);
      renderTable(type);
    }catch(err){
      if(err.message === "UNAUTHORIZED"){
        alert("Your admin session expired. Please log in again.");
        localStorage.removeItem("sindhari_admin_token");
        location.reload();
        return;
      }
      alert("Could not delete — check backend/database.");
    }
  }
}

async function renderCategories(){
  const panel = document.getElementById("panel-categories");
  panel.innerHTML = `<h2>Categories &amp; Subjects</h2><p style="color:var(--ink-soft);">Loading…</p>`;
  const [notes, books, quizzes] = await Promise.all([DB.get("notes"), DB.get("books"), DB.get("quizzes")]);
  const subjects = [...new Set([...notes, ...books, ...quizzes].map(i=>i.subject).filter(Boolean))].sort();
  panel.innerHTML = `
    <h2>Categories &amp; Subjects</h2>
    <p style="color:var(--ink-soft); margin-top:-8px;">Auto-generated from your live content — add a note/book/quiz with a new subject and it appears here.</p>
    <div class="grid grid-4">
      ${subjects.map(s => `<div class="card" style="padding:16px;"><span class="tag">Subject</span><h3 style="font-size:1rem;">${s}</h3></div>`).join("")}
    </div>
  `;
}

function renderUsers(){
  document.getElementById("panel-users").innerHTML = `
    <h2>Users</h2>
    <p style="color:var(--ink-soft); margin-top:-8px;">No login system yet — add authentication to manage real students here.</p>
  `;
}
