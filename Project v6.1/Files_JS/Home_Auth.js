import {
  auth,
  getUserData,
  logoutUser,
  createBloodRequest,
  becomeDonor,
  updateUserData,
  getCentersByCity
} from "./firebaseService.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { showMessage } from "./message.js";

const logoutBtn = document.getElementById("logoutBtn");
const submitBtn = document.getElementById("submit");
const donorSubmitBtn = document.getElementById("donorSubmit");
const profileBtn = document.getElementById("profileBtn");
const adminLink = document.getElementById("adminLink");

const citySelect = document.getElementById("city");
const centerSelect = document.getElementById("center");

let currentUser = null;
let currentUserData = null;

onAuthStateChanged(auth, async (user) => {
  if (user && user.emailVerified) {
    currentUser = user;
    currentUserData = await getUserData(user.uid);
localStorage.setItem("currentUserData", JSON.stringify({
  firstName: currentUserData.firstName || "",
  secondName: currentUserData.secondName || "",
  userType: currentUserData.userType || "user",
  bloodType: currentUserData.bloodType || "",
  city: currentUserData.city || "",
  role: currentUserData.role || "user"
}));
    if (currentUserData && currentUserData.role === "admin") {
      adminLink.style.display = "list-item";
    }
  } else {
    window.location.href = "Sign_In.html";
  }
});

profileBtn.addEventListener("click", () => {
  window.location.href = "profile.html";
});

logoutBtn.addEventListener("click", async () => {
  localStorage.removeItem("currentUserData");

  await logoutUser();

  window.location.href = "Sign_In.html";
});

citySelect.addEventListener("change", async () => {
  const city = citySelect.value;

  centerSelect.innerHTML =
    '<option value="" disabled selected hidden>Choose Center</option>';

  if (!city) return;

  try {
    const centers = await getCentersByCity(city);

    if (centers.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No centers available";
      centerSelect.appendChild(option);
      return;
    }

    centers.forEach((center) => {
      const option = document.createElement("option");
      option.value = center.name;
      option.textContent = center.name;
      centerSelect.appendChild(option);
    });

  } catch (error) {
    console.log(error);
    showMessage("خطأ في تحميل المراكز");
  }
});

submitBtn.addEventListener("click", async () => {
  const bloodType = document.getElementById("bloodType").value;
  const city = document.getElementById("city").value;
  const center = document.getElementById("center").value;

  if (!bloodType || !city || !center) {
    showMessage("Please choose blood type, city and center");
    return;
  }

  if (!currentUser || !currentUserData) {
    showMessage("User data not loaded yet");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    await createBloodRequest({
      userId: currentUser.uid,
      userName: currentUserData.firstName + " " + currentUserData.secondName,
      email: currentUser.email,
      phone: currentUserData.phone,
      bloodType,
      city,
      center
    });

    await updateUserData(currentUser.uid, {
      bloodType,
      city
    });

    showMessage("تم إرسال طلب الدم بنجاح ✅");

    document.getElementById("bloodType").value = "";
    document.getElementById("city").value = "";

    centerSelect.innerHTML =
      '<option value="" disabled selected hidden>Choose Center</option>';

    closePopup("popup");

  } catch (error) {
    console.log(error);
    showMessage("خطأ: " + error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
  }
});

donorSubmitBtn.addEventListener("click", async () => {
  const bloodType = document.getElementById("donorBloodType").value;
  const city = document.getElementById("donorCity").value;

  if (!bloodType || !city) {
    showMessage("Please choose blood type and city");
    return;
  }

  if (!currentUser || !currentUserData) {
    showMessage("User data not loaded yet");
    return;
  }

  donorSubmitBtn.disabled = true;
  donorSubmitBtn.textContent = "Submitting...";

  try {
    await becomeDonor({
      userId: currentUser.uid,
      userName: currentUserData.firstName + " " + currentUserData.secondName,
      email: currentUser.email,
      phone: currentUserData.phone,
      bloodType,
      city
    });

    await updateUserData(currentUser.uid, {
      userType: "donor",
      bloodType,
      city
    });

    showMessage("تم تسجيلك كمتبرع بنجاح ✅");

    document.getElementById("donorBloodType").value = "";
    document.getElementById("donorCity").value = "";

    closePopup("donorPopup");

  } catch (error) {
    console.log(error);
    showMessage("خطأ: " + error.message);
  } finally {
    donorSubmitBtn.disabled = false;
    donorSubmitBtn.textContent = "Submit";
  }
});