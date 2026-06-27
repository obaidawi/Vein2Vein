import {
  auth,
  getUserData,
  updateUserData,
  deleteAccount
} from "./firebaseService.js";

import {
  onAuthStateChanged,
  updateEmail,
  updatePassword
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

import { showMessage } from "./message.js";

const newPhone = document.getElementById("newPhone");
const newEmail = document.getElementById("newEmail");
const newPassword = document.getElementById("newPassword");

const savePhoneBtn = document.getElementById("savePhoneBtn");
const saveEmailBtn = document.getElementById("saveEmailBtn");
const savePasswordBtn = document.getElementById("savePasswordBtn");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

let currentUser = null;

onAuthStateChanged(auth, async (user) => {
  if (user && user.emailVerified) {
    currentUser = user;

    const data = await getUserData(user.uid);

    if (data) {
      newPhone.value = data.phone || "";
      newEmail.value = user.email || "";
    }

  } else {
    window.location.href = "Sign_In.html";
  }
});

savePhoneBtn.addEventListener("click", async () => {
  const phone = newPhone.value.trim();

  if (!phone) {
    showMessage("Please enter phone number");
    return;
  }

  try {
    await updateUserData(currentUser.uid, {
      phone
    });

    showMessage("Phone Number Updated Successfully");
    closePopup("popup1");

  } catch (error) {
    console.log(error);
    showMessage("Error: " + error.message);
  }
});

saveEmailBtn.addEventListener("click", async () => {
  const email = newEmail.value.trim();

  if (!email) {
    showMessage("Please enter email");
    return;
  }

  try {
    await updateEmail(currentUser, email);

    await updateUserData(currentUser.uid, {
      email
    });

    showMessage("Email Address Updated Successfully");
    closePopup("popup2");

  } catch (error) {
    console.log(error);

    if (error.code === "auth/requires-recent-login") {
      showMessage("Please login again before changing email");
    } else {
      showMessage("Error: " + error.message);
    }
  }
});

savePasswordBtn.addEventListener("click", async () => {
  const password = newPassword.value.trim();

  if (!password || password.length < 6) {
    showMessage("Password must be at least 6 characters");
    return;
  }

  try {
    await updatePassword(currentUser, password);

    showMessage("Password Updated Successfully");
    newPassword.value = "";
    closePopup("popup3");

  } catch (error) {
    console.log(error);

    if (error.code === "auth/requires-recent-login") {
      showMessage("Please login again before changing password");
    } else {
      showMessage("Error:" + error.message);
    }
  }
});

confirmDeleteBtn.addEventListener("click", async () => {
  try {
    await deleteAccount(currentUser);

    showMessage("Account Deleted");

    setTimeout(() => {
      window.location.href = "Sign_In.html";
    }, 1500);

  } catch (error) {
    console.log(error);

    if (error.code === "auth/requires-recent-login") {
      showMessage("Please login again before deleting account");
    } else {
      showMessage("Error: " + error.message);
    }
  }
});