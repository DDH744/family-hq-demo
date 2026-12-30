// Find Barnaby's button and message

// Let's Explore button

const exploreButton = document.getElementById("exploreButton");

exploreButton.addEventListener("click", function() {

    document.getElementById("features").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});
// =====================================
// BARNABY 2.0
// INTERACTIVE FAMILY HQ GUIDE
// =====================================

(function initializeBarnaby() {

    const barnaby = document.getElementById(
      "barnabyCharacter"
    );
  
    const barnabyWorld = document.getElementById(
      "barnabyWorld"
    );
  
    const barnabyMenu = document.getElementById(
      "barnabyMenu"
    );
  
    const barnabyMessage = document.getElementById(
      "barnabyMessage"
    );
  
    // Only run on pages containing Barnaby.
  
    if (
      !barnaby ||
      !barnabyWorld ||
      !barnabyMenu ||
      !barnabyMessage
    ) {
      return;
    }
  
    // Prevent duplicate listeners if this script
    // is accidentally initialized more than once.
  
    if (barnaby.dataset.initialized === "true") {
      return;
    }
  
    barnaby.dataset.initialized = "true";
  
  
    // =====================================
    // BARNABY MESSAGES
    // =====================================
  
    const greetings = [
      "Hello, friend! I'm Barnaby! 🧸",
      "Welcome to our little corner of magic! ✨",
      "I'm so happy you're visiting Family HQ! ❤️",
      "Every adventure is better with a friend! 🌸",
      "Would you like to explore our village? 🏡"
    ];
  
    const lovingMessages = [
      "The littlest things often bring the biggest joy. ❤️",
      "Our family is growing, and so is the love! 🌷",
      "A little kindness can make any day magical. ✨",
      "Every family has a story. I'm glad you're part of ours! 🧸",
      "The best adventures are the ones we share. 💕"
    ];
  
    const surprises = [
      "✨ POOF! You've been sprinkled with Barnaby magic!",
      "🌟 A little wish for a wonderful day!",
      "🧸 Surprise! You've earned a virtual teddy bear hug!",
      "🌸 May your day bloom with happiness!",
      "🍯 Barnaby's secret treasure: extra hugs!"
    ];
  
  
    // =====================================
    // HELPER FUNCTIONS
    // =====================================
  
    function randomMessage(messages) {
  
      const index = Math.floor(
        Math.random() * messages.length
      );
  
      return messages[index];
  
    }
  
  
    function speak(message) {
  
      barnabyMessage.textContent = message;
  
    }
  
  
    function animateBarnaby(animationClass) {
  
      barnaby.classList.remove(
        "waving",
        "happy"
      );
  
      void barnaby.offsetWidth;
  
      barnaby.classList.add(animationClass);
  
      setTimeout(() => {
  
        barnaby.classList.remove(animationClass);
  
      }, 750);
  
    }
  
  
    function closeMenu() {
  
      barnabyMenu.hidden = true;
  
      barnaby.setAttribute(
        "aria-expanded",
        "false"
      );
  
    }
  
  
    function openMenu() {
  
      barnabyMenu.hidden = false;
  
      barnaby.setAttribute(
        "aria-expanded",
        "true"
      );
  
    }
  
  
    // =====================================
    // CLICK BARNABY
    // =====================================
  
    barnaby.addEventListener("click", () => {
  
      animateBarnaby("waving");
  
      if (barnabyMenu.hidden) {
  
        speak(
          "Hello there! Where shall we explore today? 🏡"
        );
  
        openMenu();
  
      } else {
  
        closeMenu();
  
        speak(
          "I'll be right here whenever you need me! 🧸"
        );
  
      }
  
    });
  
  
    // =====================================
    // MENU ACTIONS
    // =====================================
  
    barnabyMenu.addEventListener("click", (event) => {
  
      const option = event.target.closest(
        "[data-barnaby-action]"
      );
  
      if (!option) return;
  
      const action = option.dataset.barnabyAction;
  
      switch (action) {
  
        // SAY HELLO
  
        case "hello":
  
          speak(randomMessage(greetings));
  
          animateBarnaby("waving");
  
          break;
  
  
        // BABY NAME GARDEN
  
        case "garden":
  
          speak(
            "Let's visit the Baby Name Garden! 🌸"
          );
  
          animateBarnaby("happy");
  
          setTimeout(() => {
  
            window.location.href =
              "Pages/baby-names.html";
  
          }, 700);
  
          break;
  
  
        // BABY PREDICTIONS
  
        case "predictions":
  
          speak(
            "Let's consult the crystal ball! 🔮"
          );
  
          animateBarnaby("happy");
  
          setTimeout(() => {
  
            window.location.href =
              "Pages/baby-predictions.html";
  
          }, 700);
  
          break;
  
  
        // EXPLORE FAMILY HQ
  
        case "explore":
  
          speak(
            "Adventure awaits! Let's explore! 🏡"
          );
  
          animateBarnaby("happy");
  
          closeMenu();
  
          const exploreSection =
  document.getElementById("features");
  
          if (exploreSection) {
  
            exploreSection.scrollIntoView({
              behavior: "smooth"
            });
  
          } else {
  
            speak(
              "Our village is just below. Scroll down to explore! 🌷"
            );
  
          }
  
          break;
  
  
        // LOVING MESSAGE
  
        case "love":
  
          speak(randomMessage(lovingMessages));
  
          animateBarnaby("happy");
  
          break;
  
  
        // MAGICAL SURPRISE
  
        case "surprise":
  
          speak(randomMessage(surprises));
  
          animateBarnaby("happy");
  
          barnabyWorld.classList.remove(
            "surprise-active"
          );
  
          void barnabyWorld.offsetWidth;
  
          barnabyWorld.classList.add(
            "surprise-active"
          );
  
          setTimeout(() => {
  
            barnabyWorld.classList.remove(
              "surprise-active"
            );
  
          }, 750);
  
          break;
  
      }
  
    });
  
  
    // =====================================
    // CLOSE MENU WITH ESCAPE
    // =====================================
  
    document.addEventListener("keydown", (event) => {
  
      if (event.key === "Escape") {
  
        closeMenu();
  
        barnaby.focus();
  
      }
  
    });
  
  
    // =====================================
    // WELCOME MESSAGE
    // =====================================
  
    speak(
      "Welcome to Family HQ! Click me to explore! 🧸"
    );
  
  })();