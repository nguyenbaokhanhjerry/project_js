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

const tbody = document.querySelector("tbody");
const searchInput = document.querySelector(".search-wrap input");
const addBtn = document.querySelector(".add-btn");

let words = [];
let currentFilter = "all";
let currentPage = 1;
const limit = 5;
let lastFiltered = [];

function getCategories() {
  return JSON.parse(localStorage.getItem(getUserId() + "_categories")) || [];
}

function save() {
  localStorage.setItem(getUserId() + "_words", JSON.stringify(words));
}

function renderFilterBar() {
  const cats = getCategories();
  const select = document.getElementById("category-filter");
  if (!select) return;
  select.innerHTML = `<option value="all">All Categories</option>`;
  cats.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.name;
    opt.textContent = c.name;
    if (c.name === currentFilter) opt.selected = true;
    select.appendChild(opt);
  });
  select.value = currentFilter;
}

function applyFilters() {
  const keyword = searchInput.value.toLowerCase();
  let filtered = words;

  if (currentFilter !== "all") {
    filtered = filtered.filter(
      (w) => w.category.toLowerCase() === currentFilter.toLowerCase(),
    );
  }

  if (keyword) {
    filtered = filtered.filter(
      (w) =>
        w.word.toLowerCase().includes(keyword) ||
        w.meaning.toLowerCase().includes(keyword) ||
        w.category.toLowerCase().includes(keyword),
    );
  }

  currentPage = 1;
  lastFiltered = filtered;
  render(filtered);
}

function render(data) {
  tbody.innerHTML = "";

  if (data.length === 0) {
    tbody.innerHTML = "<tr><td colspan='4'>No data</td></tr>";
    renderPagination(0);
    return;
  }

  const start = (currentPage - 1) * limit;
  const paginated = data.slice(start, start + limit);

  paginated.forEach((item) => {
    const realIndex = words.indexOf(item);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="word">${item.word}</td>
      <td class="meaning">${item.meaning}</td>
      <td><span class="category">${item.category}</span></td>
      <td>
        <button class="btn-edit" onclick="editWord(${realIndex})">Edit</button>
        <button class="btn-delete" onclick="deleteWord(${realIndex})">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  renderPagination(data.length);
}

function renderPagination(totalItems) {
  let container = document.getElementById("pagination");
  if (!container) {
    container = document.createElement("div");
    container.id = "pagination";
    tbody.closest("table").insertAdjacentElement("afterend", container);
  }

  const totalPages = Math.ceil(totalItems / limit);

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
      (i >= currentPage - delta && i <= currentPage + delta)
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

  let buttons = `<button class="page-btn" onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? "disabled" : ""}>&#8592;</button>`;

  for (const item of withDots) {
    if (item === "...") {
      buttons += `<span class="page-info">…</span>`;
    } else {
      buttons += `<button class="page-btn ${item === currentPage ? "active" : ""}" onclick="changePage(${item})">${item}</button>`;
    }
  }

  buttons += `<button class="page-btn" onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? "disabled" : ""}>&#8594;</button>`;

  container.innerHTML = `<div class="pagination-wrap">${buttons}</div>`;
}

function changePage(page) {
  currentPage = page;
  render(lastFiltered);
}

function buildCategorySelect(selected = "") {
  const cats = getCategories();
  if (cats.length === 0) {
    return `<input id="swal-category" class="swal2-input" placeholder="Category" value="${selected}">`;
  }
  const options = cats
    .map(
      (c) =>
        `<option value="${c.name}" ${c.name === selected ? "selected" : ""}>${c.name}</option>`,
    )
    .join("");
  return `<select id="swal-category" class="swal2-input" style="width:265px;height:42px;font-size:1rem;padding:0 12px">
    <option value="" disabled ${!selected ? "selected" : ""}>Select category</option>
    ${options}
  </select>`;
}

function showFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.style.borderColor = "#ef4444";
  let small = input.nextElementSibling;
  if (!small || small.tagName !== "SMALL") {
    small = document.createElement("small");
    small.style.cssText =
      "color:#ef4444;display:block;margin-top:4px;font-size:12px;text-align:left;padding-left:4px;";
    input.after(small);
  }
  small.innerText = message;
}

function clearFieldErrors() {
  ["swal-word", "swal-meaning", "swal-category"].forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.style.borderColor = "";
    const small = input.nextElementSibling;
    if (small && small.tagName === "SMALL") small.innerText = "";
  });
}

function validateFields() {
  clearFieldErrors();
  const word = document.getElementById("swal-word")?.value.trim();
  const meaning = document.getElementById("swal-meaning")?.value.trim();
  const category = document.getElementById("swal-category")?.value.trim();
  let valid = true;

  if (!word) {
    showFieldError("swal-word", "Cannot be left blank");
    valid = false;
  }
  if (!meaning) {
    showFieldError("swal-meaning", "Cannot be left blank");
    valid = false;
  }
  if (!category) {
    showFieldError("swal-category", "Please select a category");
    valid = false;
  }
  return valid;
}

function addWord() {
  Swal.fire({
    title: "Add Word",
    html: `
      <input id="swal-word" class="swal2-input" placeholder="Word">
      <input id="swal-meaning" class="swal2-input" placeholder="Meaning">
      ${buildCategorySelect()}
    `,
    confirmButtonText: "Add",
    showDenyButton: true,
    denyButtonText: "Cancel",
    denyButtonColor: "#6b7280",
    reverseButtons: true,
    preConfirm: () => {
      if (!validateFields()) return false;

      const word = document.getElementById("swal-word").value.trim();
      const meaning = document.getElementById("swal-meaning").value.trim();
      const category = document.getElementById("swal-category").value.trim();

      const isDuplicate = words.some(
        (w) => w.word.toLowerCase() === word.toLowerCase(),
      );
      if (isDuplicate) {
        showFieldError("swal-word", "This word already exists");
        return false;
      }

      return { word, meaning, category };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      words.unshift(result.value);
      save();
      searchInput.value = "";
      currentFilter = "all";
      const categorySelect = document.getElementById("category-filter");
      if (categorySelect) categorySelect.value = "all";
      currentPage = 1;
      lastFiltered = words;
      render(words);
      Swal.fire({
        icon: "success",
        title: "Word Added!",
        html: `<strong>${result.value.word}</strong> has been added successfully.`,
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}

function deleteWord(index) {
  Swal.fire({
    title: "Are you sure?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
    cancelButtonText: "Cancel",
    reverseButtons: true,
  }).then((result) => {
    if (result.isConfirmed) {
      words.splice(index, 1);
      save();
      applyFilters();
    }
  });
}

function editWord(index) {
  const w = words[index];
  Swal.fire({
    title: "Edit Word",
    html: `
      <input id="swal-word" class="swal2-input" value="${w.word}">
      <input id="swal-meaning" class="swal2-input" value="${w.meaning}">
      ${buildCategorySelect(w.category)}
    `,
    confirmButtonText: "Save",
    showDenyButton: true,
    denyButtonText: "Cancel",
    denyButtonColor: "#6b7280",
    reverseButtons: true,
    preConfirm: () => {
      if (!validateFields()) return false;

      const word = document.getElementById("swal-word").value.trim();
      const meaning = document.getElementById("swal-meaning").value.trim();
      const category = document.getElementById("swal-category").value.trim();

      const isDuplicate = words.some(
        (w, i) => w.word.toLowerCase() === word.toLowerCase() && i !== index,
      );
      if (isDuplicate) {
        showFieldError("swal-word", "This word already exists");
        return false;
      }

      return { word, meaning, category };
    },
  }).then((result) => {
    if (result.isConfirmed) {
      words[index] = result.value;
      save();
      applyFilters();
    }
  });
}

searchInput.oninput = applyFilters;
addBtn.onclick = addWord;

window.onload = function () {
  words = JSON.parse(localStorage.getItem(getUserId() + "_words")) || [];
  lastFiltered = words;
  initLogout();
  renderFilterBar();

  const categorySelect = document.getElementById("category-filter");
  if (categorySelect) {
    categorySelect.addEventListener("change", function () {
      currentFilter = this.value;
      applyFilters();
    });
  }

  render(words);
};
