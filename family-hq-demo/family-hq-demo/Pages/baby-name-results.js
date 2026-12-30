// =====================================
// FIREBASE IMPORTS
// =====================================

import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// =====================================
// FIREBASE CONFIGURATION
// =====================================

// Copy the same firebaseConfig values
// from your working baby-names.js file.

const firebaseConfig = {
  apiKey: "PASTE_YOUR_API_KEY",
  authDomain: "PASTE_YOUR_AUTH_DOMAIN",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_STORAGE_BUCKET",
  messagingSenderId: "PASTE_YOUR_MESSAGING_SENDER_ID",
  appId: "PASTE_YOUR_APP_ID"
};


// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);


// =====================================
// NAME LISTS
// =====================================

const boysNames = [
  "Declan",
  "Sterling",
  "Harrison",
  "Emerson",
  "Theodore",
  "Ender",
  "Wylder",
  "Bennet",
  "Everett"
];

const girlsNames = [
  "Thea",
  "Octavia",
  "Oaklyn",
  "Sheanna",
  "Annabelle",
  "Annalynn",
  "Ellaria",
  "Rosalie",
  "Eloise",
  "Lena",
  "Cecelia",
  "Nova",
  "Celeste",
  "Evaleene",
  "Arabella",
  "Brecklynn",
  "Aspyn",
  "Kensington",
  "Estelle",
  "Eliana",
  "Cosette",
  "Ophelia",
  "Thalia"
];


// =====================================
// PAGE ELEMENTS
// =====================================

const loginSection =
  document.getElementById("loginSection");

const dashboardSection =
  document.getElementById("dashboardSection");

const loginForm =
  document.getElementById("parentLoginForm");

const loginButton =
  document.getElementById("loginButton");

const loginStatus =
  document.getElementById("loginStatus");

const dashboardStatus =
  document.getElementById("dashboardStatus");

const signedInAs =
  document.getElementById("signedInAs");

const boysResults =
  document.getElementById("boysResults");

const girlsResults =
  document.getElementById("girlsResults");

const totalVotes =
  document.getElementById("totalVotes");

const topBoy =
  document.getElementById("topBoy");

const topGirl =
  document.getElementById("topGirl");

const refreshButton =
  document.getElementById("refreshResults");

const logoutButton =
  document.getElementById("logoutButton");


// =====================================
// LOGIN
// =====================================

loginForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  const email =
    document.getElementById("parentEmail").value.trim();

  const password =
    document.getElementById("parentPassword").value;

  loginButton.disabled = true;

  loginStatus.textContent =
    "🗝️ Unlocking the secret journal...";

  try {

    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    document.getElementById("parentPassword").value = "";

    loginStatus.textContent = "";

  } catch (error) {

    console.error("Login error:", error.code);

    loginStatus.textContent =
      "Unable to sign in. Please check your account details.";

  } finally {

    loginButton.disabled = false;

  }

});


// =====================================
// AUTHENTICATION STATE
// =====================================

onAuthStateChanged(auth, async (user) => {

  if (!user || user.isAnonymous) {

    dashboardSection.hidden = true;

    loginSection.hidden = false;

    dashboardStatus.textContent = "";

    return;
  }

  signedInAs.textContent =
    `Signed in as ${user.email || "Parent"}`;

  loginSection.hidden = true;

  dashboardSection.hidden = false;

  await loadResults();

});


// =====================================
// LOAD RESULTS
// =====================================

async function loadResults() {

  refreshButton.disabled = true;

  dashboardStatus.textContent =
    "🌱 Gathering votes from the garden...";

  try {

    const snapshot = await getDocs(
      collection(db, "babyNameVotes")
    );

    const boyCounts = {};
    const girlCounts = {};

    boysNames.forEach(name => {
      boyCounts[name] = 0;
    });

    girlsNames.forEach(name => {
      girlCounts[name] = 0;
    });

    let count = 0;

    snapshot.forEach((documentSnapshot) => {

      const vote = documentSnapshot.data();

      if (
        Object.prototype.hasOwnProperty.call(
          boyCounts,
          vote.boyName
        ) &&
        Object.prototype.hasOwnProperty.call(
          girlCounts,
          vote.girlName
        )
      ) {

        boyCounts[vote.boyName]++;
        girlCounts[vote.girlName]++;

        count++;

      }

    });

    totalVotes.textContent = count;

    topBoy.textContent = getLeader(boyCounts);

    topGirl.textContent = getLeader(girlCounts);

    renderResults(
      boysResults,
      boyCounts,
      count,
      "🪻"
    );

    renderResults(
      girlsResults,
      girlCounts,
      count,
      "🌹"
    );

    dashboardStatus.textContent =
      "✨ Your garden results are up to date!";

  } catch (error) {

    console.error("Results error:", error);

    dashboardSection.hidden = true;
    loginSection.hidden = false;

    loginStatus.textContent =
      "This account cannot access the private results. " +
      "Please check the parent permissions in Firebase.";

    dashboardStatus.textContent = "";

  } finally {

    refreshButton.disabled = false;

  }

}


// =====================================
// FIND LEADING NAME
// =====================================

function getLeader(counts) {

  const entries = Object.entries(counts);

  const highest = Math.max(
    ...entries.map(([, count]) => count)
  );

  if (highest === 0) {
    return "No votes yet";
  }

  const leaders = entries
    .filter(([, count]) => count === highest)
    .map(([name]) => name);

  return leaders.join(" & ");

}


// =====================================
// DISPLAY RESULTS
// =====================================

function renderResults(container, counts, total, flower) {

  container.replaceChildren();

  const sortedNames = Object.entries(counts)
    .sort((a, b) => {

      if (b[1] !== a[1]) {
        return b[1] - a[1];
      }

      return a[0].localeCompare(b[0]);

    });

  const highest = Math.max(
    ...sortedNames.map(([, count]) => count)
  );

  sortedNames.forEach(([name, count]) => {

    const percentage =
      total > 0
        ? (count / total) * 100
        : 0;

    const row = document.createElement("div");

    row.className = "result-row";

    if (count > 0 && count === highest) {
      row.classList.add("leading");
    }

    const top = document.createElement("div");

    top.className = "result-top";

    const nameElement = document.createElement("span");

    nameElement.className = "result-name";

    nameElement.textContent =
      `${flower} ${name}`;

    const countElement = document.createElement("span");

    countElement.className = "result-count";

    countElement.textContent =
      `${count} vote${count === 1 ? "" : "s"} ` +
      `(${percentage.toFixed(1)}%)`;

    top.appendChild(nameElement);
    top.appendChild(countElement);

    const bar = document.createElement("div");

    bar.className = "result-bar";

    const fill = document.createElement("div");

    fill.className = "result-fill";

    fill.style.width = `${percentage}%`;

    bar.appendChild(fill);

    row.appendChild(top);
    row.appendChild(bar);

    container.appendChild(row);

  });

}


// =====================================
// REFRESH RESULTS
// =====================================

refreshButton.addEventListener("click", async () => {

  if (!auth.currentUser || auth.currentUser.isAnonymous) {
    return;
  }

  await loadResults();

});


// =====================================
// LOG OUT
// =====================================

logoutButton.addEventListener("click", async () => {

  try {

    await signOut(auth);

    boysResults.replaceChildren();
    girlsResults.replaceChildren();

    totalVotes.textContent = "0";
    topBoy.textContent = "—";
    topGirl.textContent = "—";

    loginStatus.textContent =
      "🔒 The secret journal is locked.";

  } catch (error) {

    console.error("Logout error:", error);

    dashboardStatus.textContent =
      "Unable to sign out. Please try again.";

  }

});