const scene = document.querySelector(".scene");
const envelope = document.querySelector("#open-letter");
const prompt = document.querySelector("#open-prompt");
const letter = document.querySelector("#letter");
const readingProgress = document.querySelector(".letter__progress");
const stage = document.querySelector("#mail-stage");

function updateReadingProgress() {
  const scrollableDistance = letter.scrollHeight - letter.clientHeight;
  const progress = scrollableDistance > 0
    ? Math.round((letter.scrollTop / scrollableDistance) * 100)
    : 100;

  readingProgress.style.setProperty("--reading-progress", `${progress}%`);
  readingProgress.setAttribute("aria-valuenow", String(progress));
  readingProgress.setAttribute("aria-valuetext", `${progress} % leído`);
}

function openLetter() {
  if (scene.classList.contains("is-open")) return;

  scene.classList.add("is-open");
  envelope.setAttribute("aria-expanded", "true");
  letter.setAttribute("aria-hidden", "false");
  prompt.setAttribute("aria-hidden", "true");
  prompt.disabled = true;
  letter.focus({ preventScroll: true });
  letter.scrollTop = 0;
  updateReadingProgress();
  scatterStars();
}

function scatterStars() {
  const symbols = ["✦", "✧", "·", "✧", "✦", "·", "✧"];
  const bounds = stage.getBoundingClientRect();

  symbols.forEach((symbol, index) => {
    const star = document.createElement("span");
    star.className = "sparkle";
    star.setAttribute("aria-hidden", "true");
    star.textContent = symbol;
    star.style.left = `${18 + Math.random() * 64}%`;
    star.style.top = `${32 + Math.random() * 44}%`;
    star.style.fontSize = `${10 + Math.random() * 12}px`;
    star.style.setProperty("--drift-x", `${(Math.random() - 0.5) * bounds.width * 0.62}px`);
    star.style.setProperty("--drift-y", `${-24 - Math.random() * 66}px`);
    star.style.animationDelay = `${index * 55}ms`;
    stage.append(star);
    star.addEventListener("animationend", () => star.remove(), { once: true });
  });
}

envelope.addEventListener("click", openLetter);
prompt.addEventListener("click", openLetter);
letter.addEventListener("scroll", updateReadingProgress, { passive: true });
