import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { 
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  sendPasswordResetEmail,
  deleteUser
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

import { getDatabase, ref, set, get, update, push } 
from "https://www.gstatic.com/firebasejs/12.11.0/firebase-database.js";


const firebaseConfig = {
  apiKey: "AIzaSyB6dp8iQg11DzctxPstrQAerYFmfH_sqrQ",
  authDomain: "blood-project-72670.firebaseapp.com",
  databaseURL: "https://blood-project-72670-default-rtdb.firebaseio.com",
  projectId: "blood-project-72670",
  storageBucket: "blood-project-72670.appspot.com",
  messagingSenderId: "13055502960",
  appId: "1:13055502960:web:c3b102585c48d1d91fe2b5"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);


// register
export async function registerUser(firstName, secondName, email, password, phone) { 
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  await set(ref(db, "users/" + user.uid), {
  firstName,
  secondName,
  email,
  phone
});

  await sendEmailVerification(user);

  return user;
}


// login
export async function loginUser(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  if (!user.emailVerified) {
    const error = new Error("Email not verified");
    error.code = "EMAIL_NOT_VERIFIED";
    throw error;
  }

  return user;
}


// logout
export async function logoutUser() {
  await signOut(auth);
}


// get user data
export async function getUserData(uid) {
  const snapshot = await get(ref(db, "users/" + uid));

  if (snapshot.exists()) {
    return snapshot.val();
  } else {
    return null;
  }
}


// update user
export async function updateUserData(uid, data) {
  await update(ref(db, "users/" + uid), data);
}


// forgot password
export async function resetPassword(email) {
  if (!email) {
    throw new Error("EMAIL_REQUIRED");
  }

  await sendPasswordResetEmail(auth, email);
}

export async function createBloodRequest(requestData) {
  const requestRef = ref(db, "bloodRequests");

  const snapshot = await get(requestRef);

  if (snapshot.exists()) {
    const requests = snapshot.val();

    const pendingCount = Object.values(requests).filter(
      (request) =>
        request.userId === requestData.userId &&
        request.status === "pending"
    ).length;

    if (pendingCount >= 3) {
      throw new Error("You already have 3 pending requests");
    }
  }

  await push(requestRef, {
    userId: requestData.userId,
    userName: requestData.userName,
    email: requestData.email,
    phone: requestData.phone,
    bloodType: requestData.bloodType,
    city: requestData.city,
    center: requestData.center,
    status: "pending",
    createdAt: Date.now()
  });
}

export async function becomeDonor(donorData) {
    await set(ref(db, "donors/" + donorData.userId), {
    userId: donorData.userId,
    userName: donorData.userName,
    email: donorData.email,
    phone: donorData.phone,
    bloodType: donorData.bloodType,
    city: donorData.city,
    isAvailable: true,
    createdAt: Date.now()
  });

  await update(ref(db, "users/" + donorData.userId), {
    userType: "donor",
    bloodType: donorData.bloodType,
    city: donorData.city,
    isAvailable: true
  });
}



export async function getAllBloodRequests() {
  const snapshot = await get(ref(db, "bloodRequests"));

  if (!snapshot.exists()) {
    return [];
  }

  const requests = snapshot.val();

  return Object.keys(requests).map((id) => ({
    id,
    ...requests[id]
  }));
}

export async function getMyBloodRequests(userId) {
  const snapshot = await get(ref(db, "bloodRequests"));

  if (!snapshot.exists()) {
    return [];
  }

  const requests = snapshot.val();

  return Object.keys(requests)
    .map((id) => ({
      id,
      ...requests[id]
    }))
    .filter((request) => request.userId === userId);
}

export async function updateBloodRequestStatus(requestId, status) {
  await update(ref(db, "bloodRequests/" + requestId), {
    status: status
  });
}

export async function getAllUsers() {
  const snapshot = await get(ref(db, "users"));

  if (!snapshot.exists()) {
    return [];
  }

  const users = snapshot.val();

  return Object.keys(users).map((id) => ({
    id,
    ...users[id]
  }));
}
export async function deleteAccount(user) {
  await deleteUser(user);
}

export async function getMostNeededCenterByStock(bloodType, city) {
  const snapshot = await get(ref(db, "centers"));

  if (!snapshot.exists()) {
    return null;
  }

  const stockKey = bloodType;
  const centers = snapshot.val();

  let neededCenter = null;
  let lowestStock = Infinity;

  Object.values(centers).forEach((center) => {
    if (center.city === city && center.stock && center.stock[stockKey] !== undefined) {
      const stockAmount = Number(center.stock[stockKey]);

      if (stockAmount < lowestStock) {
        lowestStock = stockAmount;
        neededCenter = center;
      }
    }
  });

  if (!neededCenter) {
    return null;
  }

  return {
    name: neededCenter.name,
    city: neededCenter.city,
    stock: lowestStock
  };
}

export async function getCentersByCity(city) {
  const snapshot = await get(ref(db, "centers"));

  if (!snapshot.exists()) {
    return [];
  }

  const centers = snapshot.val();

  return Object.keys(centers)
    .map((id) => ({
      id,
      ...centers[id]
    }))
    .filter((center) => center.city === city);
}
export { auth, db };