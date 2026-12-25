// FormSubmit provides an opaque address after inbox activation.
const contactRecipient = "urwithmudit@gmail.com";

const iconPaths = {
  box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4"/>',
  return: '<path d="M8 7H5V4M5 7a8 8 0 1 1-1 8"/>',
  person: '<circle cx="12" cy="8" r="3"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
  chat: '<path d="M4 4h16v12H9l-5 4zM8 9h8m-8 3h5"/>',
};

document.querySelectorAll("[data-icon]").forEach((element) => {
  const path = iconPaths[element.dataset.icon];
  element.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
});

const dialog = document.querySelector(".contact");
const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
const contactSubmit = document.querySelector("#contact-submit");
const pageUrl = new URL(location.href);
const contactConfirmation = pageUrl.searchParams.get("contact") === "sent";
pageUrl.searchParams.delete("contact");
contactForm.action = `https://formsubmit.co/${contactRecipient}`;

if (contactConfirmation) {
  history.replaceState(null, "", pageUrl);
  contactStatus.textContent = "Thanks. Your inquiry was submitted.";
  dialog.showModal();
}

if (pageUrl.protocol === "https:" || pageUrl.protocol === "http:") {
  pageUrl.searchParams.set("contact", "sent");
  contactForm.elements._next.value = pageUrl.href;
}

document.querySelectorAll(".contact-trigger").forEach((button) => {
  button.addEventListener("click", () => {
    const message = contactForm.elements.message;
    const inquiry = button.dataset.inquiry || (button.dataset.plan && `I’d like to ask about the ${button.dataset.plan} plan.`);
    if (inquiry && !message.value) {
      message.value = inquiry + "\n\n";
    }
    contactStatus.textContent = "";
    dialog.showModal();
  });
});

contactForm.addEventListener("submit", (event) => {
  if (!contactForm.elements.message.value.trim()) {
    event.preventDefault();
    contactStatus.textContent = "Enter a message to continue.";
    contactForm.elements.message.focus();
    return;
  }
  // FormSubmit can use the email field for Reply-To. Send a separate body field.
  contactForm.elements.namedItem("Visitor email").value = contactForm.elements.email.value.trim();
  contactSubmit.disabled = true;
  contactStatus.textContent = "Opening secure submission…";
});

window.addEventListener("pageshow", () => {
  contactSubmit.disabled = false;
});

const stage = document.querySelector(".stage");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if (stage) {
  function clearTilt() {
    stage.style.removeProperty("--tilt-x");
    stage.style.removeProperty("--tilt-y");
  }
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) clearTilt();
  });
  stage.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || event.pointerType !== "mouse") return;
    const box = stage.getBoundingClientRect();
    stage.style.setProperty("--tilt-x", `${(0.5 - (event.clientY - box.top) / box.height) * 12}deg`);
    stage.style.setProperty("--tilt-y", `${((event.clientX - box.left) / box.width - 0.5) * 16}deg`);
  });
  stage.addEventListener("pointerleave", clearTilt);
}

const volume = document.querySelector("#volume");
if (volume) {
  const estimate = document.querySelector("#estimate");
  const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  volume.addEventListener("input", () => {
    estimate.textContent = volume.value && volume.validity.valid
      ? `${rupees.format(volume.valueAsNumber * 8)} per month`
      : "Enter a whole number from 0 to 10,00,000.";
  });
}
