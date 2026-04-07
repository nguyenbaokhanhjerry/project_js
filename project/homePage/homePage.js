const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
  window.location.href = "../login/login.html";
}

const logoutBtn = document.querySelector(".logout");

if (logoutBtn) {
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
