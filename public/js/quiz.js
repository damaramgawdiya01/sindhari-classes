/* ============================================================
   SINDHARI CLASSES — Quiz Engine
   Works for both quiz.html and mock-test.html
   ============================================================ */

function initQuizEngine(config){
  const { meta, questions, negative } = config;
  let current = 0;
  let answers = new Array(questions.length).fill(null);
  let locked = new Array(questions.length).fill(false);
  let timeLeft = meta.duration;
  let timerId = null;

  const els = {
    timer: document.getElementById("quizTimer"),
    progressBar: document.getElementById("quizProgressBar"),
    qNum: document.getElementById("quizQNum"),
    qText: document.getElementById("quizQText"),
    options: document.getElementById("quizOptions"),
    explain: document.getElementById("quizExplain"),
    prevBtn: document.getElementById("quizPrev"),
    nextBtn: document.getElementById("quizNext"),
    submitBtn: document.getElementById("quizSubmit"),
    quizCard: document.getElementById("quizCard"),
    resultCard: document.getElementById("quizResult"),
    quizTopbar: document.getElementById("quizTopbar"),
  };

  function fmtTime(s){
    const m = Math.floor(s/60).toString().padStart(2,"0");
    const sec = (s%60).toString().padStart(2,"0");
    return `${m}:${sec}`;
  }

  function startTimer(){
    els.timer.textContent = "⏱ " + fmtTime(timeLeft);
    timerId = setInterval(() => {
      timeLeft--;
      els.timer.textContent = "⏱ " + fmtTime(timeLeft);
      if(timeLeft <= 0){ clearInterval(timerId); finishQuiz(); }
    }, 1000);
  }

  function renderQuestion(){
    const q = questions[current];
    els.qNum.textContent = `Question ${current+1} of ${questions.length}`;
    els.qText.textContent = q.q;
    els.progressBar.style.width = `${((current+1)/questions.length)*100}%`;
    els.options.innerHTML = q.opts.map((opt,i) => {
      let cls = "quiz-option";
      if(locked[current]){
        if(i === q.correct) cls += " correct";
        else if(i === answers[current] && i !== q.correct) cls += " incorrect";
      } else if(answers[current] === i){
        cls += " selected";
      }
      return `<button class="${cls}" data-i="${i}" ${locked[current] ? "disabled":""}>
        <span class="opt-letter">${String.fromCharCode(65+i)}</span> ${opt}
      </button>`;
    }).join("");

    els.explain.style.display = locked[current] ? "block" : "none";
    els.explain.innerHTML = locked[current] ? `<strong>Explanation:</strong> ${q.exp}` : "";

    els.prevBtn.disabled = current === 0;
    els.nextBtn.style.display = current === questions.length-1 ? "none" : "inline-flex";
    els.submitBtn.style.display = current === questions.length-1 ? "inline-flex" : "none";

    [...els.options.querySelectorAll(".quiz-option")].forEach(btn => {
      btn.addEventListener("click", () => {
        if(locked[current]) return;
        answers[current] = parseInt(btn.dataset.i);
        locked[current] = true;
        renderQuestion();
      });
    });
  }

  els.prevBtn.addEventListener("click", () => { if(current>0){ current--; renderQuestion(); } });
  els.nextBtn.addEventListener("click", () => { if(current<questions.length-1){ current++; renderQuestion(); } });
  els.submitBtn.addEventListener("click", finishQuiz);

  function finishQuiz(){
    clearInterval(timerId);
    let correct = 0, wrong = 0, unattempted = 0;
    questions.forEach((q,i) => {
      if(answers[i] === null) unattempted++;
      else if(answers[i] === q.correct) correct++;
      else wrong++;
    });
    const score = Math.max(0, correct - (wrong * (negative||0)));
    const pct = Math.round((correct/questions.length)*100);

    els.quizCard.style.display = "none";
    els.quizTopbar.style.display = "none";
    els.resultCard.style.display = "block";
    els.resultCard.innerHTML = `
      <div class="score-ring" style="--pct:${pct}">
        <div class="score-inner"><b>${pct}%</b><span>SCORE</span></div>
      </div>
      <h2>${meta.title} — Complete!</h2>
      <p style="color:var(--ink-soft);">You scored <strong>${score.toFixed(2)} / ${questions.length}</strong> marks</p>
      <div class="grid grid-3" style="max-width:520px; margin:24px auto;">
        <div class="card" style="text-align:center; padding:14px;"><b style="font-family:var(--font-display); font-size:1.4rem; color:var(--success);">${correct}</b><div style="font-size:.78rem; color:var(--ink-soft);">Correct</div></div>
        <div class="card" style="text-align:center; padding:14px;"><b style="font-family:var(--font-display); font-size:1.4rem; color:var(--danger);">${wrong}</b><div style="font-size:.78rem; color:var(--ink-soft);">Wrong</div></div>
        <div class="card" style="text-align:center; padding:14px;"><b style="font-family:var(--font-display); font-size:1.4rem; color:var(--ink-soft);">${unattempted}</b><div style="font-size:.78rem; color:var(--ink-soft);">Skipped</div></div>
      </div>
      <div class="hero-ctas" style="justify-content:center;">
        <button class="btn btn-primary" onclick="location.reload()">Retake Quiz</button>
        <a href="dashboard.html" class="btn btn-outline">View Dashboard</a>
      </div>
    `;
  }

  renderQuestion();
  startTimer();
}
