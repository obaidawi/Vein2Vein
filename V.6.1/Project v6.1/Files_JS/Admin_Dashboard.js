import {
  auth,
  getUserData,
  getAllUsers,
  getAllBloodRequests
} from "./firebaseService.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { showMessage } from "./message.js";

const stats = document.getElementById("stats");
const requestsList = document.getElementById("requestsList");

onAuthStateChanged(auth, async (user) => {
  if (!user || !user.emailVerified) {
    window.location.href = "Sign_In.html";
    return;
  }

  try {
    const currentUserData = await getUserData(user.uid);

    if (!currentUserData || currentUserData.role !== "admin") {
      showMessage("Access denied: Admin only");

      setTimeout(() => {
        window.location.href = "home.html";
      }, 1500);

      return;
    }

    const users = await getAllUsers();
    const requests = await getAllBloodRequests();

    const totalUsers = users.length;
    const totalDonors = users.filter((u) => u.userType === "donor").length;
    const totalRequests = requests.length;
    const pendingRequests = requests.filter((r) => r.status === "pending").length;
    const completedRequests = requests.filter((r) => r.status === "completed").length;

    stats.innerHTML = `
      <div class="stats-row"><span>Total Users:</span><p>${totalUsers}</p></div>
      <div class="stats-row"><span>Total Donors:</span><p>${totalDonors}</p></div>
      <div class="stats-row"><span>Total Requests:</span><p>${totalRequests}</p></div>
      <div class="stats-row"><span>Pending Requests:</span><p>${pendingRequests}</p></div>
      <div class="stats-row"><span>Completed Requests:</span><p>${completedRequests}</p></div>
    `;

    if (requests.length === 0) {
      requestsList.innerHTML = "<p>No blood requests yet</p>";
      return;
    }

    requestsList.innerHTML = "";

    requests.forEach((request) => {
      const card = document.createElement("div");
      card.className = "request-card";

      card.innerHTML = `
        <h3>${request.bloodType}</h3>

        <p><strong>📍 City:</strong> ${request.city}</p>
        <p><strong>🏥 Center:</strong> ${request.center || "Not selected"}</p>
        <p><strong>👤 Name:</strong> ${request.userName || "Unknown"}</p>
        <p><strong>📞 Phone:</strong> ${request.phone || "Not added"}</p>
        <p><strong>📧 Email:</strong> ${request.email || "Not added"}</p>
        <p><strong>📋 Status:</strong> ${request.status}</p>
      `;

      requestsList.appendChild(card);
    });

  } catch (error) {
    console.log(error);
    showMessage("Error: " + error.message);
  }
});