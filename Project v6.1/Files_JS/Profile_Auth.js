import { auth, getUserData } from "./firebaseService.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileType = document.getElementById("profileType");
const profileBlood = document.getElementById("profileBlood");
const profileCity = document.getElementById("profileCity");
const profilePhone = document.getElementById("profilePhone");

// Show cached data immediately
const cachedUser = JSON.parse(localStorage.getItem("currentUserData"));

if (cachedUser) {
  profileName.textContent =
    `${cachedUser.firstName} ${cachedUser.secondName}`;

  profileType.textContent =
    cachedUser.userType || "Normal User";

  profileBlood.textContent =
    cachedUser.bloodType || "Not selected";

  profileCity.textContent =
    cachedUser.city || "Not selected";
}

// Load fresh data from Firebase
onAuthStateChanged(auth, async (user) => {
  if (user && user.emailVerified) {

    const data = await getUserData(user.uid);

    profileName.textContent =
      data.firstName + " " + data.secondName;

    profileEmail.textContent =
      user.email;

    profilePhone.textContent =
      data.phone || "Not added";

    profileType.textContent =
      data.userType || "Normal User";

    profileBlood.textContent =
      data.bloodType || "Not selected";

    profileCity.textContent =
      data.city || "Not selected";

    // Refresh cache
    localStorage.setItem(
      "currentUserData",
      JSON.stringify({
        firstName: data.firstName || "",
        secondName: data.secondName || "",
        userType: data.userType || "user",
        bloodType: data.bloodType || "",
        city: data.city || "",
        role: data.role || "user"
      })
    );

  } else {
    window.location.href = "Sign_In.html";
  }
});