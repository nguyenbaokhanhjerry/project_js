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

let currentWords = [];
let currentIndex = 0;
let learnedWords = new Set();
let isFlipped = false;
let listPage = 1;
const listLimit = 5;

function getCategories() {
  return JSON.parse(localStorage.getItem(getUserId() + "_categories")) || [];
}

function getWords() {
  return JSON.parse(localStorage.getItem(getUserId() + "_words")) || [];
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

  select.addEventListener("change", function () {
    loadFlashcards();
  });
}

function loadFlashcards() {
  const sel = document.getElementById("categoryFilter");
  const selected = sel ? sel.value : "all";
  const allWords = getWords();

  const filtered =
    selected === "all"
      ? allWords
      : allWords.filter(
          (w) => w.category.toLowerCase() === selected.toLowerCase(),
        );

  currentWords = filtered.map((w, i) => ({
    id: i,
    word: w.word,
    meaning: w.meaning,
  }));

  learnedWords.clear();
  currentIndex = 0;
  isFlipped = false;
  listPage = 1;

  renderWordList();
  showCurrentCard();
}

function showCurrentCard() {
  const front = document.getElementById("front");
  const back = document.getElementById("back");
  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");
  const flashcard = document.getElementById("flashcard");

  if (currentWords.length === 0) {
    front.innerHTML = "No words available";
    back.innerHTML = "";
    progressText.textContent = "0/0";
    progressFill.style.width = "0%";
    return;
  }

  const word = currentWords[currentIndex];
  front.innerHTML = `<strong>${word.word}</strong>`;
  back.innerHTML = `<strong>${word.meaning}</strong>`;

  const progress = Math.round(((currentIndex + 1) / currentWords.length) * 100);
  progressFill.style.width = `${progress}%`;
  progressText.textContent = `${currentIndex + 1}/${currentWords.length}`;

  isFlipped = false;
  flashcard.classList.remove("flipped");
}

function flipCard() {
  if (currentWords.length === 0) return;
  isFlipped = !isFlipped;
  document.getElementById("flashcard").classList.toggle("flipped", isFlipped);
}

function nextCard() {
  if (currentWords.length === 0) return;
  currentIndex = (currentIndex + 1) % currentWords.length;
  showCurrentCard();
}

function prevCard() {
  if (currentWords.length === 0) return;
  currentIndex = (currentIndex - 1 + currentWords.length) % currentWords.length;
  showCurrentCard();
}

function markAsLearned() {
  if (currentWords.length === 0) return;
  learnedWords.add(currentWords[currentIndex].id);
  renderWordList();
  nextCard();
}

function renderWordList() {
  const tbody = document.getElementById("wordListBody");
  tbody.innerHTML = "";

  if (currentWords.length === 0) {
    tbody.innerHTML = "<tr><td colspan='3'>No words</td></tr>";
    renderListPagination(0);
    return;
  }

  const start = (listPage - 1) * listLimit;
  const paginated = currentWords.slice(start, start + listLimit);

  paginated.forEach((word) => {
    const isLearned = learnedWords.has(word.id);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${word.word}</td>
      <td>${word.meaning}</td>
      <td>
        <span class="${isLearned ? "status-learned" : "status-not-learned"}">
          ${isLearned ? "Learned" : "Not Learned"}
        </span>
      </td>
    `;
    tbody.appendChild(row);
  });

  renderListPagination(currentWords.length);
}

function renderListPagination(totalItems) {
  const container = document.getElementById("listPagination");
  if (!container) return;

  const totalPages = Math.ceil(totalItems / listLimit);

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
      (i >= listPage - delta && i <= listPage + delta)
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

  let buttons = `<button class="page-btn" onclick="changeListPage(${listPage - 1})" ${listPage === 1 ? "disabled" : ""}>&#8592;</button>`;

  for (const item of withDots) {
    if (item === "...") {
      buttons += `<span class="page-info">…</span>`;
    } else {
      buttons += `<button class="page-btn ${item === listPage ? "active" : ""}" onclick="changeListPage(${item})">${item}</button>`;
    }
  }

  buttons += `<button class="page-btn" onclick="changeListPage(${listPage + 1})" ${listPage === totalPages ? "disabled" : ""}>&#8594;</button>`;

  container.innerHTML = `<div class="pagination-wrap">${buttons}</div>`;
}

function changeListPage(page) {
  listPage = page;
  renderWordList();
}

window.onload = function () {
  initLogout();
  buildSelectBox();
  loadFlashcards();
};
