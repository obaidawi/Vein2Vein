import { registerUser } from "./firebaseService.js";
import { showMessage } from "./message.js";

const form = document.getElementById("signupForm");
const signupBtn = document.getElementById("signupBtn");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const firstName = document.getElementById("firstName").value.trim();
  const secondName = document.getElementById("secondName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const password = document.getElementById("password").value;

  if (!firstName || !secondName || !email || !phone || !password) {
    showMessage("Please fill in all fields");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must be at least 6 characters");
    return;
  }

  signupBtn.disabled = true;
  signupBtn.textContent = "Creating...";

  try {
   await registerUser(firstName, secondName, email, password, phone);

showMessage("تم إنشاء الحساب وإرسال رابط التحقق ✅");
form.reset();

setTimeout(() => {
  window.location.href = "Sign_In.html";
}, 1500);

  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
  showMessage("الإيميل مستخدم مسبقًا");
} else if (error.code === "auth/weak-password") {
  showMessage("كلمة المرور ضعيفة");
} else if (error.code === "auth/invalid-email") {
  showMessage("الإيميل غير صحيح");
} else {
  showMessage("خطأ: " + error.message);
}

  } finally {
    signupBtn.disabled = false;
    signupBtn.textContent = "Submit";
  }
});