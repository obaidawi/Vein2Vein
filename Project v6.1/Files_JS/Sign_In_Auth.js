import { loginUser } from "./firebaseService.js";
import { showMessage } from "./message.js";

const form = document.getElementById("loginForm");
const loginBtn = document.getElementById("loginBtn");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showMessage("Please fill in all fields");
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = "Logging in...";

  try {
    await loginUser(email, password);

    showMessage("تم تسجيل الدخول بنجاح ✅");
    setTimeout(() => {
    window.location.href = "home.html";
},  1500);

 } catch (error) {
  console.log(error);

  if (error.code === "EMAIL_NOT_VERIFIED") {
    showMessage("لازم تفعّل الإيميل أول");
  } else if (error.code === "auth/invalid-credential") {
    showMessage("الإيميل أو كلمة المرور غير صحيحة");
  } else {
    showMessage("خطأ: " + error.message);
  }

  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Login";
  }
});


