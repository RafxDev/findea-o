const scene = document.querySelector(".scene");
const envelope = document.querySelector("#open-letter");
const prompt = document.querySelector("#open-prompt");
const letter = document.querySelector("#letter");
const readingProgress = document.querySelector(".letter__progress");
const stage = document.querySelector("#mail-stage");
const firstLetterPage = document.querySelector("#letter-page-one");
const epiloguePage = document.querySelector("#letter-page-two");
const continueButton = document.querySelector("#continue-letter");
const backButton = document.querySelector("#back-to-letter");
const closeButton = document.querySelector("#close-letter");
const warpCanvas = document.querySelector(".warp-stars");
const warpContext = warpCanvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const warpColors = [
  [232, 218, 255],
  [184, 145, 255],
  [137, 190, 255],
  [255, 243, 250],
  [255, 215, 245],
];
let warpStars = [];
let warpWidth = 0;
let warpHeight = 0;
let warpScale = 1;
let warpFrame = 0;
let lastWarpFrame = 0;

function createWarpStar() {
  return {
    x: Math.random() * 2 - 1,
    y: Math.random() * 2 - 1,
    z: Math.random() * 0.88 + 0.12,
    speed: Math.random() * 1.05 + 1.35,
    color: warpColors[Math.floor(Math.random() * warpColors.length)],
  };
}

function resizeWarpField() {
  const bounds = warpCanvas.getBoundingClientRect();
  warpWidth = bounds.width;
  warpHeight = bounds.height;
  warpScale = Math.min(window.devicePixelRatio || 1, 1.5);
  warpCanvas.width = Math.round(warpWidth * warpScale);
  warpCanvas.height = Math.round(warpHeight * warpScale);
  warpContext.setTransform(warpScale, 0, 0, warpScale, 0, 0);
  warpStars = Array.from(
    { length: Math.min(220, Math.max(90, Math.round((warpWidth * warpHeight) / 1400))) },
    createWarpStar,
  );
}

function drawWarpField(timestamp) {
  warpFrame = 0;
  if (reducedMotion.matches || document.hidden) return;

  const delta = lastWarpFrame
    ? Math.min((timestamp - lastWarpFrame) / 1000, 0.04)
    : 0;
  lastWarpFrame = timestamp;
  warpContext.clearRect(0, 0, warpWidth, warpHeight);

  const centerX = warpWidth / 2;
  const centerY = warpHeight / 2;
  const focalLength = Math.min(warpWidth, warpHeight) * 0.48;

  warpStars.forEach((star) => {
    const previousZ = star.z;
    star.z -= star.speed * delta;

    if (star.z <= 0.055) {
      Object.assign(star, createWarpStar(), { z: 1 });
      return;
    }

    const previousX = centerX + (star.x / previousZ) * focalLength;
    const previousY = centerY + (star.y / previousZ) * focalLength;
    const currentX = centerX + (star.x / star.z) * focalLength;
    const currentY = centerY + (star.y / star.z) * focalLength;

    if (
      currentX < -30 || currentX > warpWidth + 30 ||
      currentY < -30 || currentY > warpHeight + 30
    ) return;

    const depth = 1 - star.z;
    const [red, green, blue] = star.color;
    warpContext.beginPath();
    warpContext.moveTo(previousX, previousY);
    warpContext.lineTo(currentX, currentY);
    warpContext.strokeStyle = `rgba(${red}, ${green}, ${blue}, ${0.38 + depth * 0.62})`;
    warpContext.lineWidth = 0.7 + depth * 1.7;
    warpContext.lineCap = "round";
    warpContext.stroke();

    if (depth > 0.68) {
      warpContext.beginPath();
      warpContext.arc(currentX, currentY, 0.7 + depth * 1.1, 0, Math.PI * 2);
      warpContext.fillStyle = `rgba(${red}, ${green}, ${blue}, ${0.35 + depth * 0.6})`;
      warpContext.fill();
    }
  });

  warpFrame = window.requestAnimationFrame(drawWarpField);
}

function syncWarpAnimation() {
  if (warpFrame) {
    window.cancelAnimationFrame(warpFrame);
    warpFrame = 0;
  }

  lastWarpFrame = 0;
  if (!reducedMotion.matches && !document.hidden) {
    warpFrame = window.requestAnimationFrame(drawWarpField);
  } else {
    warpContext.clearRect(0, 0, warpWidth, warpHeight);
  }
}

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

  firstLetterPage.hidden = false;
  firstLetterPage.inert = false;
  firstLetterPage.setAttribute("aria-hidden", "false");
  epiloguePage.hidden = true;
  epiloguePage.inert = true;
  epiloguePage.setAttribute("aria-hidden", "true");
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

function continueToEpilogue() {
  firstLetterPage.hidden = true;
  firstLetterPage.inert = true;
  firstLetterPage.setAttribute("aria-hidden", "true");
  epiloguePage.hidden = false;
  epiloguePage.inert = false;
  epiloguePage.setAttribute("aria-hidden", "false");
  letter.scrollTop = 0;
  requestAnimationFrame(() => {
    document.querySelector("#epilogue-heading").focus({ preventScroll: true });
  });
}

function returnToLetter() {
  epiloguePage.hidden = true;
  epiloguePage.inert = true;
  epiloguePage.setAttribute("aria-hidden", "true");
  firstLetterPage.hidden = false;
  firstLetterPage.inert = false;
  firstLetterPage.setAttribute("aria-hidden", "false");
  letter.scrollTop = letter.scrollHeight;
  updateReadingProgress();
  requestAnimationFrame(() => continueButton.focus({ preventScroll: true }));
}

function closeLetter() {
  scene.classList.remove("is-open");
  envelope.setAttribute("aria-expanded", "false");
  letter.setAttribute("aria-hidden", "true");
  epiloguePage.hidden = true;
  epiloguePage.inert = true;
  epiloguePage.setAttribute("aria-hidden", "true");
  firstLetterPage.hidden = false;
  firstLetterPage.inert = false;
  firstLetterPage.setAttribute("aria-hidden", "false");
  letter.scrollTop = 0;
  updateReadingProgress();
  prompt.setAttribute("aria-hidden", "false");
  prompt.disabled = false;
  prompt.focus({ preventScroll: true });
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
continueButton.addEventListener("click", continueToEpilogue);
backButton.addEventListener("click", returnToLetter);
closeButton.addEventListener("click", closeLetter);
letter.addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", resizeWarpField);
document.addEventListener("visibilitychange", syncWarpAnimation);
reducedMotion.addEventListener("change", syncWarpAnimation);

resizeWarpField();
syncWarpAnimation();
