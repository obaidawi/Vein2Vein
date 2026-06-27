import {
  auth,
  getUserData,
  getMostNeededCenterByStock
} from "./firebaseService.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

const trackingBlood = document.getElementById("trackingBlood");
const trackingCity = document.getElementById("trackingCity");
const trackingResult = document.getElementById("trackingResult");

onAuthStateChanged(auth, async (user) => {

  if (!user || !user.emailVerified) {
    window.location.href = "Sign_In.html";
    return;
  }

  const data = await getUserData(user.uid);

  trackingBlood.textContent = data.bloodType || "Not selected";
  trackingCity.textContent = data.city || "Not selected";

  const result = await getMostNeededCenterByStock(
    data.bloodType,
    data.city
  );

  console.log("TRACKING RESULT:", result);

  if (!result) {
    trackingResult.innerHTML =
      "<p>No center data available for your area</p>";
    return;
  }

 trackingResult.innerHTML = `
  <div class="row">
    <span>Recommended Center:</span>
    <p>${result.name}</p>
  </div>
`;
});