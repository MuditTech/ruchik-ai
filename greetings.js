const greetings = [
  { language: "English", tag: "en", text: "Hello" },
  { language: "Hindi", tag: "hi", text: "नमस्ते" },
  { language: "Bengali", tag: "bn", text: "নমস্কার" },
  { language: "Tamil", tag: "ta", text: "வணக்கம்" },
  { language: "Telugu", tag: "te", text: "నమస్కారం" },
  { language: "Kannada", tag: "kn", text: "ನಮಸ್ಕಾರ" },
  { language: "Malayalam", tag: "ml", text: "നമസ്കാരം" },
  { language: "Gujarati", tag: "gu", text: "નમસ્તે" },
  { language: "Punjabi", tag: "pa", text: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ" },
];

const greetingWord = document.querySelector("#greeting-word");
const greetingLanguage = document.querySelector("#greeting-language");
const greetingMotion = matchMedia("(prefers-reduced-motion: reduce)");
const graphemes = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;
const words = greetings.map(({ text }) => graphemes
  ? Array.from(graphemes.segment(text), ({ segment }) => segment)
  : [text]);

let greetingIndex = 0;
let letterCount = 0;
let phase = "typing";
let greetingTimer;

// Shrink only the word when it is too wide for its line. The size comes from
// the complete word, so it stays steady while the letters are typed.
function fitGreeting() {
  const line = greetingWord.parentElement;
  const caret = line.querySelector(".terminal-caret");
  greetingWord.style.fontSize = "";
  greetingWord.textContent = words[greetingIndex].join("");
  const wordWidth = greetingWord.getBoundingClientRect().width;
  const lineBox = line.getBoundingClientRect();
  const otherWidth = caret.getBoundingClientRect().right - lineBox.left - wordWidth;
  const scale = (lineBox.width - otherWidth) / wordWidth;
  if (scale < 1) greetingWord.style.fontSize = `${Math.max(scale * 0.98, 0.1)}em`;
}

function renderGreeting() {
  const greeting = greetings[greetingIndex];
  greetingWord.lang = greeting.tag;
  fitGreeting();
  greetingWord.textContent = words[greetingIndex].slice(0, letterCount).join("");
  greetingLanguage.textContent = greeting.language;
}

function animateGreeting() {
  greetingTimer = undefined;
  if (greetingMotion.matches) return;

  let delay = 130;
  if (phase === "typing") {
    letterCount++;
    if (letterCount === words[greetingIndex].length) {
      phase = "deleting";
      delay = 1350;
    }
  } else {
    letterCount--;
    delay = 90;
    if (letterCount === 0) {
      greetingIndex = (greetingIndex + 1) % greetings.length;
      phase = "typing";
      delay = 240;
    }
  }

  renderGreeting();
  greetingTimer = setTimeout(animateGreeting, delay);
}

function resetGreetings() {
  clearTimeout(greetingTimer);
  greetingTimer = undefined;
  greetingIndex = 0;
  const reduce = greetingMotion.matches;
  letterCount = reduce ? words[0].length : 0;
  phase = "typing";
  renderGreeting();
  if (!reduce) greetingTimer = setTimeout(animateGreeting, 260);
}

greetingMotion.addEventListener("change", resetGreetings);
addEventListener("resize", renderGreeting);
resetGreetings();
