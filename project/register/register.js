(function checkAlreadyLoggedIn() {
  const user = localStorage.getItem("currentUser");
  if (user) {
    window.location.href = "../homePage/homePage.html";
  }
})();

const inputs = document.querySelectorAll("input");
const formBtn = document.querySelector(".card button");
const loginBtn = document.querySelector(".login");
const registerBtn = document.querySelector(".register");

for (let i = 0; i < inputs.length; i++) {
  const small = document.createElement("small");
  small.style.color = "red";
  inputs[i].after(small);
}

function validate() {
  const firstName = inputs[0].value.trim();
  const lastName = inputs[1].value.trim();
  const email = inputs[2].value.trim();
  const password = inputs[3].value;
  const confirmPassword = inputs[4].value;
  const errors = document.querySelectorAll("small");
  for (let i = 0; i < errors.length; i++) {
    errors[i].innerText = "";
  }
  let check = true;
  if (firstName === "") {
    errors[0].innerText = "Cannot be left blank";
    check = false;
  }
  if (lastName === "") {
    errors[1].innerText = "Cannot be left blank";
    check = false;
  }
  if (email === "") {
    errors[2].innerText = "Cannot be left blank";
    check = false;
  } else if (!email.includes("@") || !email.includes(".")) {
    errors[2].innerText = "Email is incorrect";
    check = false;
  }
  const users = JSON.parse(localStorage.getItem("users")) || [];
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) {
      errors[2].innerText = "Email already exists";
      check = false;
      break;
    }
  }
  if (password.length < 8) {
    errors[3].innerText = "The password must be longer than 8 characters.";
    check = false;
  }
  if (confirmPassword !== password) {
    errors[4].innerText = "Passwords do not match";
    check = false;
  }
  return check;
}

function seedSampleData(userId) {
  const catKey = userId + "_categories";
  const wordKey = userId + "_words";

  if (localStorage.getItem(catKey)) return;

  const sampleCategories = [
    {
      id: 1,
      name: "Animals",
      description: "Vocabulary about animals and wildlife",
    },
    { id: 2, name: "Food", description: "Common food and beverage terms" },
    { id: 3, name: "Travel", description: "Words used when travelling abroad" },
    { id: 4, name: "Technology", description: "Tech and digital terms" },
    {
      id: 5,
      name: "Business",
      description: "Professional and workplace vocabulary",
    },
  ];

  const sampleWords = [
    {
      word: "Dog",
      meaning: "Chó",
      category: "Animals",
    },
    {
      word: "Sushi",
      meaning: "Sushi",
      category: "Food",
    },
    {
      word: "Passport",
      meaning: "Hộ chiếu",
      category: "Travel",
    },
    {
      word: "Algorithm",
      meaning: "Thuật toán",
      category: "Technology",
    },
    {
      word: "Invoice",
      meaning: "Hóa đơn",
      category: "Business",
    },
  ];

  localStorage.setItem(catKey, JSON.stringify(sampleCategories));
  localStorage.setItem(wordKey, JSON.stringify(sampleWords));
}

function register() {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = {
    id: Date.now().toString(),
    firstName: inputs[0].value.trim(),
    lastName: inputs[1].value.trim(),
    email: inputs[2].value.trim(),
    password: inputs[3].value,
  };
  users.push(user);
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", JSON.stringify(user));
  seedSampleData(user.id);
}

formBtn.onclick = function () {
  if (validate()) {
    register();
    Swal.fire({
      icon: "success",
      title: "Registered successfully",
      timer: 1500,
      showConfirmButton: false,
    });
    setTimeout(function () {
      window.location.href = "../homePage/homePage.html";
    }, 1500);
  }
};

loginBtn.onclick = function () {
  window.location.href = "../login/login.html";
};

registerBtn.onclick = function () {
  window.location.href = "../register/register.html";
};
