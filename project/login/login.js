const inputs = document.querySelectorAll("input");
const formBtn = document.querySelector(".submit-btn");
const loginBtn = document.querySelector(".login-btn");
const registerBtn = document.querySelector(".register-btn");

for (let i = 0; i < inputs.length; i++) {
  const small = document.createElement("small");
  small.style.color = "red";
  inputs[i].after(small);
}

function validate() {
  const email = inputs[0].value.trim();
  const password = inputs[1].value.trim();

  const errors = document.querySelectorAll("small");

  for (let i = 0; i < errors.length; i++) {
    errors[i].innerText = "";
  }

  let check = true;

  if (email === "") {
    errors[0].innerText = "Cannot be left blank";
    check = false;
  }

  if (password === "") {
    errors[1].innerText = "Cannot be left blank";
    check = false;
  }

  return check;
}

function login() {
  const email = inputs[0].value.trim();
  const password = inputs[1].value.trim();

  const users = JSON.parse(localStorage.getItem("users")) || [];

  let found = null;

  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email && users[i].password === password) {
      found = users[i];
      break;
    }
  }

  if (!found) {
    const errors = document.querySelectorAll("small");
    errors[1].innerText = "Incorrect email or incorrect password";
    return;
  }

  localStorage.setItem("currentUser", JSON.stringify(found));

  Swal.fire({
    icon: "success",
    title: "Log in successfully",
    timer: 1200,
    showConfirmButton: false,
  }).then(() => {
    window.location.href = "../homePage/homePage.html";
  });
}

formBtn.onclick = function () {
  if (validate()) {
    login();
  }
};

loginBtn.onclick = function () {
  window.location.href = "../login/login.html";
};

registerBtn.onclick = function () {
  window.location.href = "../register/register.html";
};
