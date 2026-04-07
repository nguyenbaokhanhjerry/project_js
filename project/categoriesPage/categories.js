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

let categories = [];
let currentEditId = null;
let deleteId = null;
let currentPage = 1;
const limit = 5;

function save() {
  localStorage.setItem(getUserId() + "_categories", JSON.stringify(categories));
}

function getPaginatedData(data) {
  const start = (currentPage - 1) * limit;
  const end = start + limit;
  return data.slice(start, end);
}

function renderPagination(totalItems) {
  const totalPages = Math.ceil(totalItems / limit);
  const container = document.getElementById("pagination");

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

  let buttons = `<button class="page-btn" onclick="changePage(${currentPage - 1})" ${
    currentPage === 1 ? "disabled" : ""
  }>&#8592;</button>`;

  for (const item of withDots) {
    if (item === "...") {
      buttons += `<span class="page-info">…</span>`;
    } else {
      buttons += `<button class="page-btn ${
        item === currentPage ? "active" : ""
      }" onclick="changePage(${item})">${item}</button>`;
    }
  }

  buttons += `<button class="page-btn" onclick="changePage(${currentPage + 1})" ${
    currentPage === totalPages ? "disabled" : ""
  }>&#8594;</button>`;

  container.innerHTML = `<div class="pagination-wrap">${buttons}</div>`;
}

function changePage(page) {
  currentPage = page;
  renderTable();
}

function renderTable(filteredCategories = categories) {
  const tbody = document.getElementById("categoryBody");
  tbody.innerHTML = "";

  if (filteredCategories.length === 0) {
    tbody.innerHTML = "<tr><td colspan='3'>No data</td></tr>";
    document.getElementById("pagination").innerHTML = "";
    return;
  }

  const paginated = getPaginatedData(filteredCategories);

  paginated.forEach((cat) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${cat.name}</strong></td>
      <td>${cat.description || ""}</td>
      <td class="actions">
        <a class="edit-link" onclick="editCategory(${cat.id})">Edit</a>
        <a class="delete-link" onclick="showDeleteModal(${cat.id})">Delete</a>
      </td>
    `;
    tbody.appendChild(row);
  });

  renderPagination(filteredCategories.length);
}

function searchCategories() {
  const term = document
    .getElementById("searchInput")
    .value.toLowerCase()
    .trim();
  currentPage = 1;

  const filtered = categories.filter((cat) =>
    cat.name.toLowerCase().includes(term),
  );

  renderTable(filtered);
}

function showAddModal() {
  currentEditId = null;
  document.getElementById("modalTitle").textContent = "Add New Category";
  document.getElementById("catName").value = "";
  document.getElementById("catDesc").value = "";
  removeError();
  document.getElementById("editModal").style.display = "flex";
}

function editCategory(id) {
  const cat = categories.find((c) => c.id === id);
  if (!cat) return;

  currentEditId = id;
  document.getElementById("modalTitle").textContent = "Edit Category";
  document.getElementById("catName").value = cat.name;
  document.getElementById("catDesc").value = cat.description || "";
  removeError();
  document.getElementById("editModal").style.display = "flex";
}

function showError(message) {
  const input = document.getElementById("catName");
  let small = input.nextElementSibling;

  if (!small || small.tagName !== "SMALL") {
    small = document.createElement("small");
    small.style.color = "red";
    input.after(small);
  }

  small.innerText = message;
}

function removeError() {
  const input = document.getElementById("catName");
  const small = input.nextElementSibling;
  if (small && small.tagName === "SMALL") small.remove();
}

function saveCategory() {
  const name = document.getElementById("catName").value.trim();
  const desc = document.getElementById("catDesc").value.trim();
  removeError();

  if (!name) {
    showError("Cannot be left blank");
    return;
  }

  // ✅ CHECK TRÙNG LẶP (đã thêm)
  const isDuplicate = categories.some(
    (c) =>
      c.name.toLowerCase() === name.toLowerCase() && c.id !== currentEditId,
  );

  if (isDuplicate) {
    showError("Category name already exists");
    return;
  }

  if (currentEditId) {
    const cat = categories.find((c) => c.id === currentEditId);
    if (cat) {
      cat.name = name;
      cat.description = desc;
    }
  } else {
    categories.push({ id: Date.now(), name, description: desc });
  }

  save();
  closeModal("editModal");
  renderTable();
}

function showDeleteModal(id) {
  deleteId = id;
  document.getElementById("deleteModal").style.display = "flex";
}

function confirmDelete() {
  if (deleteId !== null) {
    categories = categories.filter((c) => c.id !== deleteId);
    deleteId = null;
  }
  save();
  closeModal("deleteModal");
  renderTable();
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = "none";
}

window.onclick = function (event) {
  if (event.target.classList.contains("modal")) {
    event.target.style.display = "none";
  }
};

window.onload = function () {
  categories =
    JSON.parse(localStorage.getItem(getUserId() + "_categories")) || [];
  initLogout();
  renderTable();
};
