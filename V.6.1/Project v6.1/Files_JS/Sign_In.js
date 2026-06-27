const password = document.getElementById("password");
const toggle = document.getElementById("togglePassword");

if (password && toggle) {
  toggle.addEventListener("click", function () {
    if (password.type === "password") {
      password.type = "text";
      toggle.classList.remove("fa-eye-slash");
      toggle.classList.add("fa-eye");
    } else {
      password.type = "password";
      toggle.classList.remove("fa-eye");
      toggle.classList.add("fa-eye-slash");
    }
  });
}

function openPopup(id) {
  document.getElementById(id).style.display = "block";
}

function closePopup(id) {
  document.getElementById(id).style.display = "none";
}

function toggleMenu() {
  const menu = document.getElementById("menu");

  if (!menu) return;

  menu.style.display = menu.style.display === "block" ? "none" : "block";
}

window.openPopup = openPopup;
window.closePopup = closePopup;
window.toggleMenu = toggleMenu;