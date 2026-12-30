import { initializeApp } from
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

  import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    serverTimestamp,
    collection,
    getDocs
  } from
    "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import {
  getAuth,
  signInAnonymously
} from
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
  const firebaseConfig = {
    apiKey: "AIzaSyD8yY3sw_vsw7i7mzGG86eEJi1VZIX3dwc",
    authDomain: "familyhq-53494.firebaseapp.com",
    projectId: "familyhq-53494",
    storageBucket: "familyhq-53494.firebasestorage.app",
    messagingSenderId: "930399314082",
    appId: "1:930399314082:web:5562fd0c80983bd5a6b7fb"
  };
  
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const auth = getAuth(app);
  
// =====================================
// FAMILY HQ - BABY PREDICTION POOL
// =====================================

// April 16, 2027 at midnight in Saskatchewan
const deadline = new Date("2027-04-16T00:00:00-06:00");

const form = document.getElementById("babyPredictionForm");
const countdown = document.getElementById("countdown");
const statusMessage = document.getElementById("predictionStatus");
const revealButton = document.getElementById("revealButton");
const revealMessage = document.getElementById("revealMessage");
const results = document.getElementById("predictionResults");
// BIRTHDAY SURPRISE ELEMENTS

const birthdayGift = document.getElementById("birthdayGift");
const sparkleContainer = document.getElementById("sparkleContainer");
const previewButton = document.getElementById("previewSurprise");

const revealGallery = document.getElementById("revealGallery");
const predictionCounter = document.getElementById("predictionCounter");

const previousPrediction = document.getElementById("previousPrediction");
const nextPrediction = document.getElementById("nextPrediction");

let allPredictions = [];
let currentPredictionIndex = 0;

let prediction = null;
let currentUser = null;

async function connectFirebase() {
  try {
    const result = await signInAnonymously(auth);

    currentUser = result.user;

    const predictionRef = doc(
      db,
      "babyPredictions",
      currentUser.uid
    );

    const savedPrediction = await getDoc(predictionRef);

    if (savedPrediction.exists()) {
      prediction = savedPrediction.data();
      restorePrediction();
    }

    statusMessage.textContent =
      "🔮 Connected! Your predictions can be saved online.";

  } catch (error) {
    console.error(error);

    statusMessage.textContent =
      "Unable to connect to Firebase.";
  }
}
function isLocked() {
  return Date.now() >= deadline.getTime();
}

// =====================================
// COUNTDOWN
// =====================================

function updateCountdown() {
  const difference = deadline.getTime() - Date.now();

  if (difference <= 0) {
    countdown.textContent = "🎉 It's Reveal Day!";
    form.hidden = true;
    revealButton.hidden = false;

    revealMessage.textContent =
      "Happy Birthday! Your predictions are ready to open.";

    return;
  }

  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference / 3600000) % 24);
  const minutes = Math.floor((difference / 60000) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

  countdown.textContent =
    `${days} days, ${hours} hours, ` +
    `${minutes} minutes, ${seconds} seconds`;

  form.hidden = false;
  revealButton.hidden = true;
}

// =====================================
// RESTORE PREVIOUS PREDICTIONS
// =====================================

function restorePrediction() {
  if (!prediction || isLocked()) return;

  const fields = [
    "guestName",
    "birthDate",
    "birthTime",
    "weightPounds",
    "weightOunces",
    "babyLength",
    "eyeColor",
    "hairColor",
    "hairAmount"
  ];

  fields.forEach(id => {
    document.getElementById(id).value =
      prediction[id] ?? "";
  });

  statusMessage.textContent =
    "✏️ Your previous predictions are loaded. " +
    "You can edit and save them again!";
}

// =====================================
// SAVE OR EDIT PREDICTIONS
// =====================================

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (isLocked()) {
    statusMessage.textContent =
      "Predictions are now closed.";
    updateCountdown();
    return;
  }

  const fields = [
    "guestName",
    "birthDate",
    "birthTime",
    "weightPounds",
    "weightOunces",
    "babyLength",
    "eyeColor",
    "hairColor",
    "hairAmount"
  ];

  const entry = {};

  fields.forEach(id => {
    entry[id] = document.getElementById(id).value;
  });

  const pounds = Number(entry.weightPounds);
  const ounces = Number(entry.weightOunces);
  const length = Number(entry.babyLength);

  if (
    !entry.guestName.trim() ||
    !entry.birthDate ||
    !entry.birthTime ||
    !Number.isInteger(pounds) ||
    pounds < 0 || pounds > 20 ||
    !Number.isInteger(ounces) ||
    ounces < 0 || ounces > 15 ||
    !Number.isFinite(length) ||
    length < 10 || length > 30
  ) {
    statusMessage.textContent =
      "Please check your predictions and try again.";
    return;
  }

  if (!currentUser) {
    statusMessage.textContent =
      "Please wait for Firebase to connect.";
    return;
  }
  
  try {
    const predictionRef = doc(
      db,
      "babyPredictions",
      currentUser.uid
    );
  
    await setDoc(predictionRef, {
      ...entry,
      userId: currentUser.uid,
      updatedAt: serverTimestamp()
    });
  
    prediction = entry;
  
    statusMessage.textContent =
      "🔮 Your predictions have been saved online! " +
      "You can edit them until April 16.";
  
    } catch (error) {
      console.error(error);
  
      statusMessage.textContent =
        "Unable to save your predictions.";
    }
  });
  // =====================================
// MAGICAL GOLDEN SPARKLES
// =====================================

function createSparkles() {

  sparkleContainer.replaceChildren();

  for (let i = 0; i < 30; i++) {

    const sparkle = document.createElement("span");

    sparkle.className = "sparkle";
    sparkle.textContent = i % 3 === 0 ? "★" : "✦";

    const angle = (i / 30) * Math.PI * 2;
    const distance = 70 + Math.random() * 130;

    sparkle.style.setProperty(
      "--spark-x",
      `${Math.cos(angle) * distance}px`
    );

    sparkle.style.setProperty(
      "--spark-y",
      `${Math.sin(angle) * distance}px`
    );

    sparkleContainer.appendChild(sparkle);
  }

  setTimeout(() => {
    sparkleContainer.replaceChildren();
  }, 900);
}
// =====================================
// BIRTHDAY REVEAL
// =====================================
birthdayGift.addEventListener("click", () => {

  if (!isLocked()) {

    birthdayGift.classList.remove("shake");

    void birthdayGift.offsetWidth;

    birthdayGift.classList.add("shake");

    revealMessage.textContent =
      "🎁 Not yet! This surprise is waiting for April 16! ❤️";

    return;
  }

  revealButton.click();

});
revealButton.addEventListener("click", async () => {

  if (!isLocked()) return;

  if (!currentUser) {
    revealMessage.textContent =
      "Please wait for Firebase to connect.";
    return;
  }

  revealButton.disabled = true;

  revealMessage.textContent =
    "✨ Gathering everyone's predictions...";

  try {

    const snapshot = await getDocs(
      collection(db, "babyPredictions")
    );

    allPredictions = [];

    snapshot.forEach(doc => {
      const data = doc.data();

      if (data.guestName && data.birthDate) {
        allPredictions.push(data);
      }
    });

    allPredictions.sort((a, b) =>
      a.guestName.localeCompare(b.guestName)
    );

    if (allPredictions.length === 0) {
      revealMessage.textContent =
        "No predictions have been submitted yet.";

      revealButton.disabled = false;
      return;
    }

    birthdayGift.classList.add("opening");

    revealMessage.textContent =
      "❤️ Happy Birthday! Let's see what everyone predicted!";

    setTimeout(() => {

      birthdayGift.hidden = true;
      revealButton.hidden = true;

      revealGallery.hidden = false;

      currentPredictionIndex = 0;

      showPrediction();

    }, 800);

  } catch (error) {

    console.error(error);

    revealMessage.textContent =
      "Unable to load predictions. Please try again.";

    revealButton.disabled = false;
  }
});


// =====================================
// DISPLAY A PREDICTION
// =====================================

function showPrediction() {
  previousPrediction.addEventListener("click", () => {
    if (currentPredictionIndex > 0) {
      currentPredictionIndex--;
      showPrediction();
    }
  });
  
  nextPrediction.addEventListener("click", () => {
    if (currentPredictionIndex < allPredictions.length - 1) {
      currentPredictionIndex++;
      showPrediction();
    }
  });
  const entry = allPredictions[currentPredictionIndex];

  if (!entry) return;

  results.replaceChildren();

  const card = document.createElement("article");
  card.className = "prediction-parchment";

  const heading = document.createElement("h3");

  heading.textContent =
    `🔮 ${entry.guestName}'s Predictions`;

  card.appendChild(heading);

  const details = [
    ["Birth Date", entry.birthDate],
    ["Birth Time", entry.birthTime],
    [
      "Weight",
      `${entry.weightPounds} lb ${entry.weightOunces} oz`
    ],
    ["Length", `${entry.babyLength} inches`],
    ["Eye Colour", entry.eyeColor],
    ["Hair Colour", entry.hairColor],
    ["Hair Amount", entry.hairAmount]
  ];

  details.forEach(([label, value]) => {

    const line = document.createElement("p");

    const bold = document.createElement("strong");
    bold.textContent = `${label}: `;

    line.appendChild(bold);

    line.appendChild(
      document.createTextNode(value)
    );

    card.appendChild(line);
  });

  results.appendChild(card);

  predictionCounter.textContent =
    `Prediction ${currentPredictionIndex + 1} ` +
    `of ${allPredictions.length}`;

  previousPrediction.disabled =
    currentPredictionIndex === 0;

  nextPrediction.disabled =
    currentPredictionIndex === allPredictions.length - 1;
}


// =====================================
// PREVIOUS PREDICTION
// =====================================

previousPrediction.addEventListener("click", () => {

  if (currentPredictionIndex > 0) {
    currentPredictionIndex--;
    showPrediction();
  }

});


// =====================================
// NEXT PREDICTION
// =====================================

nextPrediction.addEventListener("click", () => {

  if (
    currentPredictionIndex <
    allPredictions.length - 1
  ) {
    currentPredictionIndex++;
    showPrediction();
  }

});

revealButton.addEventListener("click", () => {
  if (!isLocked()) return;

  results.replaceChildren();

  if (!prediction) {
    revealMessage.textContent =
      "No predictions were saved on this device.";
    return;
  }

  const card = document.createElement("article");
  card.className = "result-card";

  const title = document.createElement("h3");
  title.textContent = `🔮 ${prediction.guestName}'s Predictions`;

  const details = [
    ["Birth Date", prediction.birthDate],
    ["Birth Time", prediction.birthTime],
    [
      "Weight",
      `${prediction.weightPounds} lb ` +
      `${prediction.weightOunces} oz`
    ],
    ["Length", `${prediction.babyLength} inches`],
    ["Eye Colour", prediction.eyeColor],
    ["Hair Colour", prediction.hairColor],
    ["Hair Amount", prediction.hairAmount]
  ];

  card.appendChild(title);

  details.forEach(([label, value]) => {
    const line = document.createElement("p");

    const bold = document.createElement("strong");
    bold.textContent = `${label}: `;

    line.appendChild(bold);
    line.appendChild(document.createTextNode(value));

    card.appendChild(line);
  });

  results.appendChild(card);

  revealMessage.textContent =
    "❤️ Happy Birthday! Here's a little glimpse " +
    "of what the future might hold!";
});
// =====================================
// PREVIEW BIRTHDAY SURPRISE
// Fictional predictions only
// =====================================

previewButton.addEventListener("click", () => {

  allPredictions = [
    {
      guestName: "Sample Guest A",
      birthDate: "2027-07-12",
      birthTime: "08:15",
      weightPounds: "7",
      weightOunces: "6",
      babyLength: "20",
      eyeColor: "Blue",
      hairColor: "Brown",
      hairAmount: "A Little"
    },
    {
      guestName: "Sample Guest B",
      birthDate: "2027-07-20",
      birthTime: "15:42",
      weightPounds: "8",
      weightOunces: "1",
      babyLength: "21",
      eyeColor: "Hazel",
      hairColor: "Blonde",
      hairAmount: "Lots of Hair"
    }
  ];

  birthdayGift.classList.remove("shake");

  // Start the opening animation
  birthdayGift.classList.add("opening");

  // Create golden sparkles
  createSparkles();

  setTimeout(() => {

    birthdayGift.hidden = true;
    revealGallery.hidden = false;
    previewButton.hidden = true;

    currentPredictionIndex = 0;

    showPrediction();

    revealMessage.textContent =
      "✨ Preview Mode: These are fictional predictions.";

  }, 800);

});
// =====================================
// START
// =====================================

updateCountdown();
setInterval(updateCountdown, 1000);

connectFirebase();