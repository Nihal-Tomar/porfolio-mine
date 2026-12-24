/**
 * Typewriter Effect Module
 * Types full role titles cleanly as a single unit with synchronized cursor
 */

export function initTyped() {
  const highlightEl = document.getElementById("typed-highlight") || document.getElementById("typed-text");
  if (!highlightEl) return;

  const items = [
    "MERN Stack Developer",
    "Full Stack Developer",
    "Frontend Developer",
    "React Engineer",
  ];

  const TYPE_SPEED_MIN = 65;
  const TYPE_SPEED_MAX = 105;
  const DELETE_SPEED = 40;
  const PAUSE_AFTER = 1700;
  const PAUSE_BEFORE = 320;

  let itemIndex = 0;
  let charIndex = items[0].length; // start with full role typed
  let isDeleting = false;
  let timer = null;

  function tick() {
    const current = items[itemIndex];

    if (!isDeleting) {
      charIndex++;
      highlightEl.textContent = current.slice(0, charIndex);

      if (charIndex === current.length) {
        isDeleting = true;
        timer = setTimeout(tick, PAUSE_AFTER);
        return;
      }

      const speed = Math.floor(
        Math.random() * (TYPE_SPEED_MAX - TYPE_SPEED_MIN + 1) + TYPE_SPEED_MIN
      );
      timer = setTimeout(tick, speed);
    } else {
      charIndex--;
      highlightEl.textContent = current.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        itemIndex = (itemIndex + 1) % items.length;
        timer = setTimeout(tick, PAUSE_BEFORE);
        return;
      }
      timer = setTimeout(tick, DELETE_SPEED);
    }
  }

  // Start with MERN Stack Developer settled for 2 seconds before beginning typing loop
  timer = setTimeout(() => {
    isDeleting = true;
    tick();
  }, 2200);

  initGreeting();
}

function initGreeting() {
  const greetingEl = document.getElementById("heroGreeting");
  if (!greetingEl) return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const greetings = ["Hello!", "Namaste!", "Bonjour!", "Aloha!", "Ciao!", "Konnichiwa!"];
  const HOLD_MS = 2800;
  const FADE_MS = 420;
  let index = 0;

  setInterval(() => {
    greetingEl.classList.add("is-exiting");

    setTimeout(() => {
      index = (index + 1) % greetings.length;
      greetingEl.classList.remove("is-exiting");
      greetingEl.classList.add("is-entering");
      greetingEl.textContent = greetings[index];

      // Force style flush so the enter transition plays cleanly from translateY(8px)
      void greetingEl.offsetHeight;
      greetingEl.classList.remove("is-entering");
    }, FADE_MS);
  }, HOLD_MS);
}
