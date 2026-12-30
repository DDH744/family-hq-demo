// ===================================
// FAMILY HQ: PRECIOUS MEMORIES ALBUM
// ===================================

// ALBUM ELEMENTS

const cover = document.getElementById("cover");
const spread = document.getElementById("spread");

const openButton = document.getElementById("openAlbum");
const closeButton = document.getElementById("closeAlbum");
const nextButton = document.getElementById("nextPage");
const previousButton = document.getElementById("previousPage");

const albumMessage = document.getElementById("albumMessage");

// ===================================
// OUR FAMILY MEMORIES
// ===================================

// Each entry represents one open spread.
// Every spread contains a left and right page.

const memories = [
  {
    left: {
      title: "The beginning of everything",
      image: "../Images/UltraSound1.jpg",
      alt: "Our first ultrasound",
      caption: "Our first little glimpse of you."
    },

    right: {
      title: "Another special moment",
      image: "../Images/UltraSound2.jpg",
      alt: "Our second ultrasound",
      caption: "Another beautiful moment to remember."
    }
  },

  {
    left: {
      title: "Our Story Continues",
      image: "",
      alt: "",
      caption: "A page for all the memories still to come."
    },

    right: {
      title: "More Memories Ahead",
      image: "",
      alt: "",
      caption: "The best chapters are yet to be written."
    }
  }
];

// ===================================
// ALBUM STATE
// ===================================

let albumOpen = false;
let currentSpread = 0;

// ===================================
// DISPLAY A MEMORY
// ===================================

function displayPage(side, memory) {

  const title = document.getElementById(side + "Title");
  const image = document.getElementById(side + "Image");
  const caption = document.getElementById(side + "Caption");

  title.textContent = memory.title;
  caption.textContent = memory.caption;

  if (memory.image) {
    image.src = memory.image;
    image.alt = memory.alt;
    image.hidden = false;
  } else {
    image.removeAttribute("src");
    image.alt = "";
    image.hidden = true;
  }
}

// ===================================
// UPDATE THE ALBUM
// ===================================

function updateAlbum() {

  cover.hidden = albumOpen;
  spread.hidden = !albumOpen;

  openButton.hidden = albumOpen;
  closeButton.hidden = !albumOpen;

  previousButton.hidden =
    !albumOpen || currentSpread === 0;

  nextButton.hidden =
    !albumOpen || currentSpread === memories.length - 1;

  if (!albumOpen) {
    albumMessage.textContent =
      "A collection of moments we'll always treasure.";
    return;
  }

  const currentMemory = memories[currentSpread];

  displayPage("left", currentMemory.left);
  displayPage("right", currentMemory.right);

  document.getElementById("pageNumber").textContent =
    `${currentSpread * 2 + 1}–${currentSpread * 2 + 2}`;

  albumMessage.textContent =
    "Turn the pages to explore our memories.";
}

// ===================================
// PAGE TURN ANIMATION
// ===================================

function animatePageTurn() {

  spread.classList.remove("turning");

  // Restart CSS animation
  void spread.offsetWidth;

  spread.classList.add("turning");
}

// ===================================
// BUTTON EVENTS
// ===================================

// OPEN ALBUM

openButton.addEventListener("click", () => {
  albumOpen = true;
  currentSpread = 0;
  updateAlbum();
});

// NEXT PAGE

nextButton.addEventListener("click", () => {

  if (currentSpread < memories.length - 1) {
    currentSpread++;
    updateAlbum();
    animatePageTurn();
  }

});

// PREVIOUS PAGE

previousButton.addEventListener("click", () => {

  if (currentSpread > 0) {
    currentSpread--;
    updateAlbum();
    animatePageTurn();
  }

});

// CLOSE ALBUM

closeButton.addEventListener("click", () => {
  albumOpen = false;
  currentSpread = 0;
  spread.classList.remove("turning");
  updateAlbum();
});

// ===================================
// START
// ===================================

updateAlbum();