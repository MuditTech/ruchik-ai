const demoBusinesses = {
  store: {
    brand: "FIELD SUPPLY", category: "Everyday carry", title: "The Daypack.", description: "A small pack for your daily commute.", price: "₹1,490",
    greeting: ["Hi! Ask me about a sample order or the returns policy.", "Hi! Sample order ya return policy ke baare mein poochhiye."],
    examples: [
      { key: "tracking", text: ["Where’s order 1042?", "Order 1042 kahan hai?"] },
      { key: "pickup", text: ["When is the pickup for order 1043?", "Order 1043 ka pickup kab hai?"] },
      { key: "missing", text: ["When is the pickup for order 1044?", "Order 1044 ka pickup kab hai?"] },
      { key: "policy", text: ["Can I return a bag?", "Kya main bag return kar sakta hoon?"] },
    ],
  },
  service: {
    brand: "STILLPOINT STUDIO", category: "Movement classes", title: "Make time to move.", description: "Small-group classes for all experience levels.", price: "From ₹600 per class", art: "appointments",
    greeting: ["Hi! Ask about class times or our cancellation policy.", "Hi! Class timings ya cancellation policy ke baare mein poochhiye."],
    examples: [
      { key: "slots", text: ["What times are available?", "Kaun se time slots available hain?"] },
      { key: "cancel", text: ["Can I cancel a class?", "Kya main class cancel kar sakta hoon?"] },
      { key: "appointment", text: ["Can I book two spots?", "Kya main do spots book kar sakta hoon?"] },
    ],
  },
  creator: {
    brand: "MEERA MAKES", category: "Online workshops", title: "Sketch your first city.", description: "A drawing workshop you can take at your own pace.", price: "₹799 per workshop", art: "workshop",
    greeting: ["Hi! Ask about workshop access, supplies, or reaching the creator.", "Hi! Workshop access, supplies ya creator se baat karne ke baare mein poochhiye."],
    examples: [
      { key: "access", text: ["Where is my course access email?", "Mera course access email kahan hai?"] },
      { key: "supplies", text: ["What supplies do I need?", "Mujhe kaun si supplies chahiye?"] },
      { key: "creator", text: ["Can I speak to the creator?", "Kya main creator se baat kar sakta hoon?"] },
    ],
  },
};

const demoOrders = new Map([
  ["1042", { status: ["shipped and expected on Monday", "ship ho gaya hai aur Monday tak pahunchne ki ummeed hai"] }],
  ["1043", { status: ["approved for return", "return ke liye approve ho gaya hai"], pickup: ["Friday between 2 and 6 p.m.", "Friday dopahar 2 se shaam 6 baje ke beech"] }],
  ["1044", { status: ["approved for return", "return ke liye approve ho gaya hai"], pickup: null }],
]);

const demoQuestion = {
  handoff: ["Can I speak to someone?", "Kya main kisi se baat kar sakta hoon?"],
  confirm: ["Yes, pass it to staff", "Haan, team ko bata dijiye"],
};

function resolveDemoReply(business, question, lastOrder, handoffReason) {
  const text = question.toLowerCase();
  if (/\b(person|human|someone|staff|agent|speak to|creator se baat|kisi se baat|team ko bata)\b/.test(text)) {
    return {
      reply: ["I’ve prepared a note for the team with what you already told me.", "Maine aapki di hui details ke saath team ke liye ek note bana diya hai."],
      source: "Staff handoff",
      detail: handoffReason || (lastOrder ? `Customer requested a person about order ${lastOrder}.` : "Customer asked to speak to a person."),
      outcome: "Handoff preview. No message was sent.",
    };
  }

  if (business === "store") {
    const orderNumber = text.match(/\b\d{4,}\b/)?.[0];
    const pickupQuestion = /pick[ -]?up|collect/.test(text);
    const id = orderNumber || (pickupQuestion ? lastOrder : undefined);
    if (id) {
      const order = demoOrders.get(id);
      const source = `Sample order ${id}`;
      if (!order) return { reply: ["I couldn’t find that order. Try 1042, 1043, or 1044.", "Yeh order nahi mila. 1042, 1043 ya 1044 try kijiye."], source, detail: "No matching record.", outcome: "Asked for a sample order number." };
      if (pickupQuestion && order.pickup === null) {
        const detail = `Order ${id}: return approved, pickup date missing.`;
        return { id, reply: ["Your return is approved. There’s no pickup date yet. Want me to pass this to staff?", "Aapka return approve ho gaya hai. Pickup date abhi nahi hai. Kya main team ko bata doon?"], source, detail, outcome: "Offered a handoff.", offerHandoff: true };
      }
      if (pickupQuestion && !order.pickup) {
        return { id, reply: ["There’s no return pickup on record for this order.", "Is order ke liye return pickup record mein nahi hai."], source, detail: "No return pickup recorded.", outcome: "Reported the missing record." };
      }
      if (pickupQuestion) {
        return { id, reply: [`Your pickup is scheduled for ${order.pickup[0]}`, `Aapka pickup ${order.pickup[1]} hai.`], source, detail: "Pickup window: Friday, 2–6 p.m.", outcome: "Answered from the order record." };
      }
      return { id, reply: [`Order ${id} is ${order.status[0]}.`, `Order ${id} ${order.status[1]}.`], source, detail: order.status[0], outcome: "Answered from the order record." };
    }
    if (pickupQuestion || /\b(order|shipping|delivery|track)\b/.test(text)) {
      return { reply: ["What’s your sample order number?", "Aapka sample order number kya hai?"], source: "Order lookup", detail: "The question didn’t include an order number.", outcome: "Asked for a detail before looking up the order." };
    }
    if (/\b(return|returns|refund|exchange)\b/.test(text)) {
      return { reply: ["Unused bags can be returned within 14 days of delivery.", "Unused bag delivery ke 14 din ke andar return kar sakte hain."], source: "Sample returns policy", detail: "Unused items: 14-day return window.", outcome: "Answered from the shop policy." };
    }
  }

  if (business === "service") {
    if (/\b(cancel|cancellation|reschedule)\b/.test(text)) return { reply: ["You can cancel up to 24 hours before class for a full refund.", "Class se 24 ghante pehle cancel karenge toh full refund milega."], source: "Sample cancellation policy", detail: "Full refund for cancellations at least 24 hours ahead.", outcome: "Answered from the studio policy." };
    if (/\b(book|reserve|spots)\b/.test(text)) return { reply: ["I can show openings. For a booking, I can pass your request to the studio.", "Main available slots dikha sakta hoon. Booking request studio ki team ko bhej sakta hoon."], source: "Sample booking flow", detail: "Booking requested. Studio staff must confirm the reservation.", outcome: "Offered a handoff.", offerHandoff: true };
    if (/\b(times?|slots?|available|class|timings)\b/.test(text)) return { reply: ["The sample calendar shows openings Tuesday at 6 p.m. and Saturday at 10 a.m.", "Sample calendar mein Tuesday shaam 6 baje aur Saturday subah 10 baje slots hain."], source: "Sample studio calendar", detail: "Tuesday 6 p.m. and Saturday 10 a.m. are open.", outcome: "Answered from the calendar." };
  }

  if (business === "creator") {
    if (/\b(access|email|login|course)\b/.test(text)) return { reply: ["Look for an email titled ‘Your workshop access’ in the inbox you used to buy the workshop. I can show how to ask the creator for help if it’s missing.", "Purchase wale inbox mein ‘Your workshop access’ email dekhiye. Email nahi mila toh main help request ka demo dikha sakta hoon."], source: "Sample workshop FAQ", detail: "The access link is sent to the buyer’s email.", outcome: "Shared the access instructions." };
    if (/\b(supplies|pencil|paper|materials)\b/.test(text)) return { reply: ["A pencil, an eraser, and plain paper are enough.", "Pencil, eraser aur plain paper kaafi hain."], source: "Sample workshop materials list", detail: "Required materials: pencil, eraser, plain paper.", outcome: "Answered from the materials list." };
  }

  return { reply: ["I don’t have an answer for that in this demo. Try a suggested question, or ask for a person.", "Is demo mein iska answer nahi hai. Diya gaya sawaal try kijiye, ya team se baat karne ko kahiye."], source: "No matching sample source", detail: "No supported sample topic matched the question.", outcome: "Explained the limit and offered a next step." };
}

function startDemo() {
  const get = (id) => document.getElementById(id);
  const business = get("demo-business");
  const language = get("demo-language");
  const channel = get("demo-channel");
  const panel = get("chat-panel");
  const toggle = get("chat-toggle");
  const form = panel.querySelector(".chat-form");
  const input = get("chat-input");
  const send = form.querySelector("button");
  const log = panel.querySelector(".chat-log");
  const trace = get("demo-trace");
  const read = get("read-reply");
  const prompts = get("demo-prompts");
  const speechAvailable = typeof SpeechSynthesisUtterance === "function" && "speechSynthesis" in window;
  const params = new URLSearchParams(location.search);
  let lastOrder, handoffReason, lastReply, timer;

  const local = (pair) => pair[language.value === "hi" ? 1 : 0];
  const selected = () => demoBusinesses[business.value];

  function append(text, style) {
    const message = document.createElement("p");
    message.className = "bubble " + style;
    message.textContent = text;
    log.append(message);
    log.scrollTop = log.scrollHeight;
    return message;
  }

  function showChat(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    get("chat-toggle-text").textContent = open ? "Close chat" : "Chat with us";
  }

  function reset() {
    clearTimeout(timer);
    timer = lastOrder = handoffReason = lastReply = undefined;
    if (speechAvailable) window.speechSynthesis.cancel();
    read.hidden = true;
    input.value = "";
    send.disabled = false;
    prompts.querySelectorAll("button").forEach((button) => { button.disabled = false; });
    log.replaceChildren();
    append(local(selected().greeting), "bot");
    trace.textContent = "Ask a question to see what the chatbot checked.";
  }

  function ask(question) {
    const text = question.trim();
    if (!text || timer !== undefined) return;
    showChat(true);
    log.querySelector(".handoff-action")?.remove();
    input.value = "";
    append(text, "user");
    const pending = append(local(["Checking the sample records…", "Sample records dekh raha hoon…"]), "pending");
    send.disabled = true;
    prompts.querySelectorAll("button").forEach((button) => { button.disabled = true; });
    timer = setTimeout(() => {
      const answer = resolveDemoReply(business.value, text, lastOrder, handoffReason);
      lastOrder = answer.id ?? lastOrder;
      handoffReason = answer.offerHandoff ? answer.detail : undefined;
      lastReply = local(answer.reply);
      pending.remove();
      append(lastReply, "bot");
      trace.replaceChildren();
      [answer.source, answer.detail, answer.outcome].forEach((line, index) => {
        const element = document.createElement(index === 0 ? "strong" : "p");
        element.textContent = line;
        trace.append(element);
      });
      if (answer.offerHandoff) {
        const action = document.createElement("button");
        action.type = "button";
        action.className = "icon-button handoff-action";
        action.textContent = local(demoQuestion.confirm);
        action.addEventListener("click", () => { ask(action.textContent); input.focus(); });
        log.append(action);
        log.scrollTop = log.scrollHeight;
      }
      read.hidden = !speechAvailable;
      timer = undefined;
      send.disabled = false;
      prompts.querySelectorAll("button").forEach((button) => { button.disabled = false; });
    }, reducedMotion.matches ? 0 : 640);
  }

  function loadScenario() {
    const scenario = selected();
    get("demo-brand").textContent = scenario.brand;
    get("demo-category").textContent = scenario.category;
    get("demo-title").textContent = scenario.title;
    get("demo-description").textContent = scenario.description;
    get("demo-price").textContent = scenario.price;
    get("demo-bag").hidden = Boolean(scenario.art);
    get("demo-art").hidden = !scenario.art;
    get("demo-art").className = "sample-art " + (scenario.art || "");
    input.placeholder = local(["Type a sample question…", "Sample sawaal likhiye…"]);
    prompts.replaceChildren();
    for (const question of [...scenario.examples, { key: "handoff", text: demoQuestion.handoff }]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = local(question.text);
      button.dataset.example = question.key;
      button.addEventListener("click", () => { ask(button.textContent); input.focus(); });
      prompts.append(button);
    }
    reset();
  }

  if (Object.hasOwn(demoBusinesses, params.get("business"))) business.value = params.get("business");
  business.addEventListener("change", loadScenario);
  language.addEventListener("change", loadScenario);
  channel.addEventListener("change", () => {
    const messaging = channel.value === "messaging";
    panel.closest(".fake-browser").classList.toggle("messaging-preview", messaging);
    get("demo-caption").textContent = messaging ? "Messaging preview · Simulated channel" : "Sample website · Fictional records";
    get("chat-subtitle").textContent = messaging ? "Sample messaging chat" : "Sample website chat";
    if (messaging) showChat(true);
  });
  toggle.addEventListener("click", () => {
    showChat(panel.hidden);
    if (!panel.hidden) input.focus();
  });
  get("reset-chat").addEventListener("click", () => { reset(); input.focus(); });
  form.addEventListener("submit", (event) => { event.preventDefault(); ask(input.value); });
  read.addEventListener("click", () => {
    if (!speechAvailable || !lastReply) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(lastReply);
    speech.lang = "en-IN";
    window.speechSynthesis.speak(speech);
  });
  loadScenario();
  const initialQuestion = [...selected().examples, { key: "handoff", text: demoQuestion.handoff }].find(({ key }) => key === params.get("ask"));
  if (initialQuestion) ask(local(initialQuestion.text));
}

startDemo();

