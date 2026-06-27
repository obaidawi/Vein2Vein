import { auth, getUserData, updateUserData } from "./firebaseService.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { showMessage } from "./message.js";

const firstNameInput = document.getElementById("firstName");
const secondNameInput = document.getElementById("secondName");
const phoneInput = document.getElementById("phone");
const bloodTypeInput = document.getElementById("bloodType");
const cityInput = document.getElementById("city");
const saveBtn = document.getElementById("saveProfileBtn");

let currentUser = null;

onAuthStateChanged(auth, async (user) => {
  if (user && user.emailVerified) {
    currentUser = user;

    const data = await getUserData(user.uid);

    if (data) {
      firstNameInput.value = data.firstName || "";
      secondNameInput.value = data.secondName || "";
      phoneInput.value = data.phone || "";
      bloodTypeInput.value = data.bloodType || "";
      cityInput.value = data.city || "";
    }

  } else {
    window.location.href = "Sign_In.html";
  }
});

saveBtn.addEventListener("click", async () => {
  const firstName = firstNameInput.value.trim();
  const secondName = secondNameInput.value.trim();
  const phone = phoneInput.value.trim();
  const bloodType = bloodTypeInput.value;
  const city = cityInput.value;

  if (!firstName || !secondName || !phone) {
    showMessage("Please fill in name and phone");
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving...";

  try {
    await updateUserData(currentUser.uid, {
      firstName,
      secondName,
      phone,
      bloodType,
      city
    });

    showMessage("تم تحديث البيانات بنجاح ✅");

    setTimeout(() => {
      window.location.href = "profile.html";
    }, 1500);

  } catch (error) {
    console.log(error);
    showMessage("خطأ: " + error.message);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save Changes";
  }
});