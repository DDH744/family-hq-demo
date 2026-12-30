// =====================================
// FAMILY HQ
// THE BABY NAME GARDEN
// =====================================


// =====================================
// FIREBASE IMPORTS
// =====================================

import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// =====================================
// FIREBASE CONFIGURATION
// =====================================

// IMPORTANT:
// Replace this object with the exact
// firebaseConfig from your existing
// working baby-names.js file.
//
// Keep your existing Firebase project.

const firebaseConfig = {
  apiKey: "AIzaSyD8yY3sw_vsw7i7mzGG86eEJi1VZIX3dwc",
  authDomain: "familyhq-53494.firebaseapp.com",
  projectId: "familyhq-53494",
  storageBucket: "familyhq-53494.firebasestorage.app",
  messagingSenderId: "930399314082",
  appId: "1:930399314082:web:5562fd0c80983bd5a6b7fb"
};


// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);


// =====================================
// BABY NAMES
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

const boysContainer =
  document.getElementById("boysNames");

const girlsContainer =
  document.getElementById("girlsNames");

const votingForm =
  document.getElementById("nameVotingForm");

const submitButton =
  document.getElementById("submitVotes");

const voteStatus =
  document.getElementById("voteStatus");

const selectedBoy =
  document.getElementById("selectedBoy");

const selectedGirl =
  document.getElementById("selectedGirl");

const boySelection =
  document.getElementById("boySelection");

const girlSelection =
  document.getElementById("girlSelection");


// =====================================
// APPLICATION STATE
// =====================================

let currentUser = null;

let isSaving = false;

let isLoading = true;

let hasExistingVote = false;
// =====================================
// VOTING TREE ELEMENTS
// =====================================

const votingTree =
  document.getElementById("votingTree");

const treeMessage =
  document.getElementById("treeMessage");

const treeProgressText =
  document.getElementById("treeProgressText");

let savedBoyName = null;
let savedGirlName = null;
let votesAreSaved = false;
let currentTreeStage = "";

// =====================================
// CREATE NAME CARDS
// =====================================

function createNameCards(
  names,
  container,
  group,
  flower
) {

  names.forEach((name) => {

    const label =
      document.createElement("label");

    label.className = "name-card";


    // RADIO INPUT

    const input =
      document.createElement("input");

    input.type = "radio";

    input.name = group;

    input.value = name;

    input.required = true;


    // FLOWER

    const flowerIcon =
      document.createElement("span");

    flowerIcon.className = "name-flower";

    flowerIcon.textContent = flower;

    flowerIcon.setAttribute(
      "aria-hidden",
      "true"
    );


    // NAME

    const nameText =
      document.createElement("span");

    nameText.className = "name-text";

    nameText.textContent = name;


    // CHECKMARK

    const checkmark =
      document.createElement("span");

    checkmark.className = "name-check";

    checkmark.textContent = "✓";

    checkmark.setAttribute(
      "aria-hidden",
      "true"
    );


    // BUILD CARD

    label.appendChild(input);

    label.appendChild(flowerIcon);

    label.appendChild(nameText);

    label.appendChild(checkmark);

    container.appendChild(label);


    // SELECTION EVENT

    input.addEventListener("change", () => {

      updateSelections();

      voteStatus.textContent = "";

    });

  });

}

// =====================================
// UPDATE MAGICAL VOTING TREE
// =====================================

function updateVotingTree() {
  // Keep voting functional even if
  // the decorative tree is missing.

  if (
    !votingTree ||
    !treeMessage ||
    !treeProgressText
  ) {
    return;
  }
  const boyName = getSelectedName("boyName");
  const girlName = getSelectedName("girlName");

  const selectedCount =
    Number(Boolean(boyName)) +
    Number(Boolean(girlName));

  treeProgressText.textContent =
    `${selectedCount} of 2 names selected`;

  let newStage;
  let newTree;
  let newMessage;

  if (votesAreSaved && selectedCount === 2) {

    newStage = "bloom";
    newTree = "🌸";
    newMessage =
      "Your wishes have been planted! Our garden is blooming! ❤️";

  } else if (selectedCount === 2) {

    newStage = "tree";
    newTree = "🌳";
    newMessage =
      "Your tree has grown! Plant your votes to make it bloom!";

  } else if (selectedCount === 1) {

    newStage = "sapling";
    newTree = "🌱";
    newMessage =
      "A little sapling has appeared! Choose one more name.";

  } else {

    newStage = "seed";
    newTree = "🌰";
    newMessage =
      "Every beautiful tree begins with a little seed!";

  }

  treeMessage.textContent = newMessage;

  if (newStage !== currentTreeStage) {

    currentTreeStage = newStage;

    votingTree.classList.remove(
      "growing",
      "blooming"
    );

    votingTree.textContent = newTree;

    void votingTree.offsetWidth;

    votingTree.classList.add(
      newStage === "bloom"
        ? "blooming"
        : "growing"
    );

  }

}
// =====================================
// GET SELECTED NAME
// =====================================

function getSelectedName(group) {

  return document.querySelector(
    `input[name="${group}"]:checked`
  )?.value || null;

}


// =====================================
// UPDATE SELECTED CARDS
// =====================================

function updateSelectedCards(group) {

  const inputs = document.querySelectorAll(
    `input[name="${group}"]`
  );

  inputs.forEach((input) => {

    const card =
      input.closest(".name-card");

    card.classList.toggle(
      "selected",
      input.checked
    );

  });

}


// =====================================
// UPDATE VOTING SUMMARY
// =====================================

function updateSelections() {

  const boyName =
    getSelectedName("boyName");

  const girlName =
    getSelectedName("girlName");


  // UPDATE CARD HIGHLIGHTS

  updateSelectedCards("boyName");

  updateSelectedCards("girlName");


  // UPDATE BOY'S SUMMARY

  selectedBoy.textContent =
    boyName || "Not selected";


  boySelection.textContent = boyName
    ? `🪻 You've chosen ${boyName}!`
    : "🌱 No boy's name selected yet.";


  // UPDATE GIRL'S SUMMARY

  selectedGirl.textContent =
    girlName || "Not selected";


  girlSelection.textContent = girlName
    ? `🌹 You've chosen ${girlName}!`
    : "🌱 No girl's name selected yet.";


  // ENABLE SUBMIT WHEN READY

  submitButton.disabled =
    !boyName ||
    !girlName ||
    !currentUser ||
    isSaving ||
    isLoading;
    // TEMPORARY DIAGNOSTIC
console.log("Voting button status:", {
  boyName,
  girlName,
  signedIn: Boolean(currentUser),
  isSaving,
  isLoading,
  disabled: submitButton.disabled
});
// Update whether the current choices
// match the saved Firebase vote.

votesAreSaved =
  hasExistingVote &&
  boyName === savedBoyName &&
  girlName === savedGirlName;

updateVotingTree();
}


// =====================================
// RESTORE PREVIOUS SELECTION
// =====================================

function restoreSelection(group, name) {

  const inputs = document.querySelectorAll(
    `input[name="${group}"]`
  );

  inputs.forEach((input) => {

    input.checked =
      input.value === name;

  });

}


// =====================================
// LOAD EXISTING VOTES
// =====================================

async function loadVotes() {

  if (!currentUser) return;

  isLoading = true;

  updateSelections();

  voteStatus.textContent =
    "🌱 Checking your garden for previous votes...";

  try {

    const voteReference = doc(
      db,
      "babyNameVotes",
      currentUser.uid
    );

    const snapshot =
      await getDoc(voteReference);


    if (snapshot.exists()) {

      const vote = snapshot.data();
      savedBoyName = vote.boyName;
      savedGirlName = vote.girlName;
      hasExistingVote = true;


      // RESTORE BOY'S NAME

      if (vote.boyName) {

        restoreSelection(
          "boyName",
          vote.boyName
        );

      }


      // RESTORE GIRL'S NAME

      if (vote.girlName) {

        restoreSelection(
          "girlName",
          vote.girlName
        );

      }


      submitButton.textContent =
        "🌷 Update My Votes";


      voteStatus.textContent =
        "🌸 Welcome back! Your previous votes " +
        "have been restored. You can change them anytime.";

    } else {

      hasExistingVote = false;
      savedBoyName = null;
      savedGirlName = null;
      votesAreSaved = false;
      submitButton.textContent =
        "🌸 Plant My Votes!";

      voteStatus.textContent =
        "✨ Your garden is ready! Choose your favourites.";

    }

  } catch (error) {

    console.error(
      "Error loading votes:",
      error
    );

    voteStatus.textContent =
      "We couldn't load your previous votes. " +
      "Please check your connection and refresh.";

    // Avoid saving until the existing
    // vote has been checked successfully.
    currentUser = null;

  } finally {

    isLoading = false;

    updateSelections();

  }

}


// =====================================
// SAVE VOTES TO FIREBASE
// =====================================

votingForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();


    // PREVENT DOUBLE SUBMISSIONS

    if (isSaving || isLoading) return;


    // CHECK AUTHENTICATION

    if (!currentUser) {

      voteStatus.textContent =
        "🌱 Please wait while we connect to the garden.";

      return;

    }


    // GET SELECTED NAMES

    const boyName =
      getSelectedName("boyName");

    const girlName =
      getSelectedName("girlName");


    // VALIDATE SELECTIONS

    if (!boyName || !girlName) {

      voteStatus.textContent =
        "🌸 Please choose one name from each garden.";

      return;

    }


    // START SAVING

    isSaving = true;

    updateSelections();

    voteStatus.textContent =
      "✨ Barnaby is planting your wishes...";


    try {

      const voteReference = doc(
        db,
        "babyNameVotes",
        currentUser.uid
      );


      // SAVE TO FIREBASE

      await setDoc(voteReference, {

        boyName: boyName,

        girlName: girlName,

        updatedAt: serverTimestamp()

      });


      // SUCCESS
// Remember the successfully saved names.

savedBoyName = boyName;
savedGirlName = girlName;

votesAreSaved = true;
      hasExistingVote = true;

      submitButton.textContent =
        "🌷 Update My Votes";

      voteStatus.textContent =
        "🌸 Your wishes have been planted! " +
        "Thank you for helping us choose a name. ❤️";


    } catch (error) {

      console.error(
        "Vote saving error:",
        error
      );

      voteStatus.textContent =
        "Something went wrong while saving your votes. " +
        "Please try again.";

    } finally {

      isSaving = false;

      updateSelections();

    }

  }
);


// =====================================
// FIREBASE AUTHENTICATION
// =====================================

onAuthStateChanged(
  auth,
  async (user) => {

    if (user) {

      // Existing voting rules use
      // anonymous Firebase accounts.

      if (!user.isAnonymous) {

        currentUser = null;

        isLoading = false;

        updateSelections();

        voteStatus.textContent =
          "You're signed in with a parent account. " +
          "Please use a separate browser profile " +
          "for anonymous garden voting.";

        return;

      }

      currentUser = user;

      await loadVotes();

    } else {

      currentUser = null;

      isLoading = true;

      updateSelections();

      try {

        await signInAnonymously(auth);

      } catch (error) {

        console.error(
          "Authentication error:",
          error
        );

        isLoading = false;

        voteStatus.textContent =
          "Unable to connect to the voting garden. " +
          "Please refresh and try again.";

        updateSelections();

      }

    }

  }
);


// =====================================
// INITIALIZE GARDEN
// =====================================

// BOYS

createNameCards(
  boysNames,
  boysContainer,
  "boyName",
  "🪻"
);


// GIRLS

createNameCards(
  girlsNames,
  girlsContainer,
  "girlName",
  "🌹"
);


// INITIAL DISPLAY

updateSelections();