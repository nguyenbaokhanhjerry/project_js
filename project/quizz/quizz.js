(function checkAuth() {
  const user = localStorage.getItem("currentUser");
  if (!user) {
    window.location.href = "../login/login.html";
  }
})();

function getUserId() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  return user ? user.id : "guest";
}

function initLogout() {
  const logoutBtn = document.querySelector(".logout");
  if (!logoutBtn) return;
  logoutBtn.addEventListener("click", function () {
    Swal.fire({
      title: "Do you want to log out?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Logout",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("currentUser");
        Swal.fire({
          icon: "success",
          title: "Logged out successfully",
          timer: 1200,
          showConfirmButton: false,
        });
        setTimeout(function () {
          window.location.href = "../login/login.html";
        }, 1200);
      }
    });
  });
}

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedAnswers = [];
let quizHistory = [];
let activeCategory = "all";
let historyPage = 1;
const historyLimit = 5;

function getCategories() {
  return JSON.parse(localStorage.getItem(getUserId() + "_categories")) || [];
}

function getWords() {
  return JSON.parse(localStorage.getItem(getUserId() + "_words")) || [];
}

function saveHistory() {
  localStorage.setItem(
    getUserId() + "_quizHistory",
    JSON.stringify(quizHistory),
  );
}

function buildSelectBox() {
  const select = document.getElementById("categoryFilter");
  if (!select) return;

  const cats = getCategories();
  select.innerHTML = `<option value="all">All Categories</option>`;
  cats.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.name;
    opt.textContent = c.name;
    select.appendChild(opt);
  });

  select.value = activeCategory;

  select.addEventListener("change", function () {
    activeCategory = this.value;
    questions = buildQuestions(activeCategory);
  });
}

function buildQuestions(categoryName = "all") {
  const allWords = getWords();
  const filtered =
    categoryName === "all"
      ? allWords
      : allWords.filter(
          (w) => w.category.toLowerCase() === categoryName.toLowerCase(),
        );

  if (filtered.length < 2) return [];

  return filtered.map((w, idx) => {
    const distractors = filtered
      .filter((_, i) => i !== idx)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((d) => d.meaning);

    const options = [...distractors, w.meaning].sort(() => Math.random() - 0.5);
    const correct = options.indexOf(w.meaning);

    return {
      question: `What is the meaning of "${w.word}"?`,
      options,
      correct,
      category: categoryName,
    };
  });
}

function renderHistory() {
  const list = document.getElementById("historyList");
  const paginationContainer = document.getElementById("historyPagination");
  if (!list) return;

  if (quizHistory.length === 0) {
    list.innerHTML = `<div class="history-item"><div>—</div><div>—</div><div>—</div></div>`;
    if (paginationContainer) paginationContainer.innerHTML = "";
    return;
  }

  const reversed = quizHistory.slice().reverse();
  const totalItems = reversed.length;
  const start = (historyPage - 1) * historyLimit;
  const paginated = reversed.slice(start, start + historyLimit);

  list.innerHTML = paginated
    .map(
      (h) => `
      <div class="history-item">
        <div>${h.date}</div>
        <div>${h.category}</div>
        <div>${h.score}/${h.total}</div>
      </div>
    `,
    )
    .join("");

  renderHistoryPagination(totalItems);
}

function renderHistoryPagination(totalItems) {
  const container = document.getElementById("historyPagination");
  if (!container) return;

  const totalPages = Math.ceil(totalItems / historyLimit);

  if (totalPages <= 1) {
    container.innerHTML = "";
    return;
  }

  const delta = 1;
  const range = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= historyPage - delta && i <= historyPage + delta)
    ) {
      range.push(i);
    }
  }

  const withDots = [];
  let prev = null;
  for (const i of range) {
    if (prev !== null) {
      if (i - prev === 2) withDots.push(prev + 1);
      else if (i - prev > 2) withDots.push("...");
    }
    withDots.push(i);
    prev = i;
  }

  let buttons = `<button class="page-btn" onclick="changeHistoryPage(${historyPage - 1})" ${historyPage === 1 ? "disabled" : ""}>&#8592;</button>`;

  for (const item of withDots) {
    if (item === "...") {
      buttons += `<span class="page-info">…</span>`;
    } else {
      buttons += `<button class="page-btn ${item === historyPage ? "active" : ""}" onclick="changeHistoryPage(${item})">${item}</button>`;
    }
  }

  buttons += `<button class="page-btn" onclick="changeHistoryPage(${historyPage + 1})" ${historyPage === totalPages ? "disabled" : ""}>&#8594;</button>`;

  container.innerHTML = `<div class="pagination-wrap">${buttons}</div>`;
}

function changeHistoryPage(page) {
  historyPage = page;
  renderHistory();
}

function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  selectedAnswers = [];

  const container = document.getElementById("mainContainer");

  container.innerHTML = `
    <div class="quiz-container">
      <div class="progress-area">
        <div class="progress-label">
          <span>Progress</span>
          <span id="progressText">0/0</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" id="progressFill"></div>
        </div>
      </div>

      <div class="question-card">
        <div class="question-text" id="questionText"></div>
        <div class="options" id="options"></div>
      </div>

      <div class="quiz-controls">
        <button class="btn-quiz btn-prev" onclick="prevQuestion()">Previous</button>
        <button class="btn-quiz btn-next" onclick="nextQuestion()">Next</button>
      </div>

      <div class="section-title" style="margin-top:3rem;">Quiz History</div>
      <div class="history-box">
        <div class="history-header">
          <div>DATE</div>
          <div>CATEGORY</div>
          <div>SCORE</div>
        </div>
        <div id="historyList"></div>
        <div id="historyPagination"></div>
      </div>
    </div>
  `;

  historyPage = 1;
  renderHistory();

  if (questions.length === 0) {
    document.getElementById("questionText").innerHTML = `
      <strong style="color:#64748b;font-size:1.1rem;">
        No words available for this category.<br>Please add words first.
      </strong>
    `;
    document.getElementById("options").innerHTML = "";
    return;
  }

  showQuestion();
}

function showQuestion() {
  const q = questions[currentQuestionIndex];
  document.getElementById("questionText").innerHTML =
    `<strong>${q.question}</strong>`;

  const prev = selectedAnswers[currentQuestionIndex];

  document.getElementById("options").innerHTML = q.options
    .map((opt, i) => {
      let cls = "option";
      if (prev !== undefined) {
        if (i === q.correct) cls += " correct";
        else if (i === prev && i !== q.correct) cls += " incorrect";
      }
      return `<div class="${cls}" onclick="selectAnswer(${i})">${opt}</div>`;
    })
    .join("");

  if (prev !== undefined) {
    document.querySelectorAll(".option").forEach((el) => {
      el.style.pointerEvents = "none";
    });
  }

  const progress = Math.round(
    ((currentQuestionIndex + 1) / questions.length) * 100,
  );
  document.getElementById("progressFill").style.width = `${progress}%`;
  document.getElementById("progressText").textContent =
    `${currentQuestionIndex + 1}/${questions.length}`;
}

function selectAnswer(selectedIndex) {
  if (selectedAnswers[currentQuestionIndex] !== undefined) return;

  selectedAnswers[currentQuestionIndex] = selectedIndex;
  const q = questions[currentQuestionIndex];

  document.querySelectorAll(".option").forEach((opt, i) => {
    opt.style.pointerEvents = "none";
    if (i === q.correct) opt.classList.add("correct");
    if (i === selectedIndex && i !== q.correct) opt.classList.add("incorrect");
  });

  if (selectedIndex === q.correct) score++;
}

function nextQuestion() {
  if (currentQuestionIndex < questions.length - 1) {
    currentQuestionIndex++;
    showQuestion();
  } else {
    finishQuiz();
  }
}

function prevQuestion() {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    showQuestion();
  }
}

function finishQuiz() {
  const now = new Date();
  const dateStr = now.toLocaleDateString("vi-VN");

  const record = {
    date: dateStr,
    category: activeCategory === "all" ? "All" : activeCategory,
    score,
    total: questions.length,
  };

  quizHistory.push(record);
  saveHistory();

  Swal.fire({
    icon:
      score === questions.length
        ? "success"
        : score >= questions.length / 2
          ? "info"
          : "error",
    title: "Quiz Finished!",
    html: `Your score: <strong>${score}/${questions.length}</strong>`,
    confirmButtonText: "OK",
  }).then(() => {
    historyPage = 1;
    renderHistory();
  });
}

window.onload = function () {
  quizHistory =
    JSON.parse(localStorage.getItem(getUserId() + "_quizHistory")) || [];
  initLogout();
  buildSelectBox();
  questions = buildQuestions("all");
  renderHistory();
};
