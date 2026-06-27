import {
  auth,
  getMyBloodRequests,
  updateBloodRequestStatus
} from "./firebaseService.js";

import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { showMessage } from "./message.js";

const pendingRequests = document.getElementById("pendingRequests");
const completedRequests = document.getElementById("completedRequests");

onAuthStateChanged(auth, async (user) => {
  if (!user || !user.emailVerified) {
    window.location.href = "Sign_In.html";
    return;
  }

  try {
    const requests = await getMyBloodRequests(user.uid);

    const pending = requests.filter(
      (request) => request.status === "pending"
    );

    const completed = requests.filter(
      (request) => request.status === "completed"
    );

    pendingRequests.innerHTML = "";
    completedRequests.innerHTML = "";

    if (completed.length === 0) {
      completedRequests.innerHTML = "<p>No completed requests</p>";
    }

    function createRequestCard(request, isPending) {
      const card = document.createElement("div");
      card.className = "request-card";

      card.innerHTML = `
        <h3>${request.bloodType}</h3>

        <p><strong>📍 City:</strong> ${request.city}</p>
        <p><strong>🏥 Center:</strong> ${request.center || "Not selected"}</p>
        <p><strong>👤 Name:</strong> ${request.userName}</p>
        <p><strong>📞 Phone:</strong> ${request.phone || "Not added"}</p>
        <p><strong>📋 Status:</strong> ${request.status}</p>

        ${
          isPending
            ? `<button class="complete-btn">Mark as Completed</button>`
            : ""
        }
      `;

      if (isPending) {
        const completeBtn = card.querySelector(".complete-btn");

        completeBtn.addEventListener("click", async () => {
          try {
            await updateBloodRequestStatus(request.id, "completed");
            showMessage("Request Updated Successfully");

            setTimeout(() => {
              location.reload();
            }, 1000);

          } catch (error) {
            console.log(error);
            showMessage("Error: " + error.message);
          }
        });
      }

      return card;
    }

    pending.forEach((request) => {
      pendingRequests.appendChild(createRequestCard(request, true));
    });

    completed.forEach((request) => {
      completedRequests.appendChild(createRequestCard(request, false));
    });

  } catch (error) {
    console.log(error);
    showMessage("Error: " + error.message);
  }
});