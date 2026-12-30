// FIREBASE IMPORTS

import { initializeApp } from
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp,
  query,
  where
} from
  "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

  import {
    getAuth,
    signInAnonymously
  } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
const firebaseConfig = {
    apiKey: "AIzaSyD8yY3sw_vsw7i7mzGG86eEJi1VZIX3dwc",
    authDomain: "familyhq-53494.firebaseapp.com",
    projectId: "familyhq-53494",
    storageBucket: "familyhq-53494.firebasestorage.app",
    messagingSenderId: "930399314082",
    appId: "1:930399314082:web:5562fd0c80983bd5a6b7fb"
  };
// INITIALIZE FIREBASE

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);
// PAGE ELEMENTS

const form = document.getElementById("letterForm");
const board = document.getElementById("lettersBoard");
const status = document.getElementById("formStatus");


// CONNECT TO FIREBASE

async function connectFirebase() {
  try {
    await signInAnonymously(auth);
    status.textContent = "Ready to receive your letter ❤️";
    loadLetters();
  } catch (error) {
    console.error(error);
    status.textContent = "Unable to connect to Firebase.";
  }
}


// SAVE A LETTER

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("writerName").value.trim();
  const relationship = document.getElementById("relationship").value;
  const message = document.getElementById("letterMessage").value.trim();

  if (!name || !message) return;

  try {
    status.textContent = "Saving your letter...";

    await addDoc(collection(db, "letters"), {
      name: name,
      relationship: relationship,
      message: message,
      status: "approved",
      createdAt: serverTimestamp(),
      authorId: auth.currentUser.uid
    });

    form.reset();
    status.textContent = "Your letter has been saved! ❤️";

  } catch (error) {
    console.error(error);
    status.textContent = "Something went wrong saving your letter.";
  }
});


// ========================================
// LOAD SAVED LETTERS
// ========================================

function loadLetters() {

    const lettersQuery = query(
      collection(db, "letters"),
      where("status", "==", "approved")
    );
  
    onSnapshot(
      lettersQuery,
  
      (snapshot) => {
  
        board.innerHTML = "";
  
        const colors = [
          "yellow",
          "pink",
          "blue",
          "cream"
        ];
  
        let index = 0;
  
        snapshot.forEach((doc) => {
  
          const letter = doc.data();
  
          // Create sticky note
          const note = document.createElement("button");
  
          note.type = "button";
          note.className = "sticky-note";
  
          // Assign colour
          note.classList.add(
            colors[index % colors.length]
          );
  
          // Sender name
          const title = document.createElement("strong");
          title.textContent = "💌 From " + letter.name;
  
          // Message preview
          const preview = document.createElement("p");
  
          preview.textContent =
            letter.message.length > 100
              ? letter.message.substring(0, 100) + "..."
              : letter.message;
  
          note.appendChild(title);
          note.appendChild(preview);
  
          // Read the full letter
          note.addEventListener("click", () => {
  
            alert(
              "💌 A letter from " + letter.name +
              "\nRelationship: " + letter.relationship +
              "\n\n" + letter.message
            );
  
          });
  
          board.appendChild(note);
  
          index++;
  
        });
  
        console.log("Letters loaded:", snapshot.size);
  
      },
  
      (error) => {
  
        console.error("Error loading letters:", error);
  
        board.textContent =
          "Unable to load letters. Please refresh the page.";
  
      }
    );
  }
  
  // ========================================
  // START FIREBASE
  // ========================================
  
  connectFirebase();