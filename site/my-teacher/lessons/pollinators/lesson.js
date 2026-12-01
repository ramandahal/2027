"use strict";

const el = id => document.getElementById(id);
const setup = el("setup");
const trials = [];
let trial;
let history = [];

function render() {
  const state = trial ?? { donor: [1, 2, 3, 4, 5, 6], carrier: [], receiver: [] };
  for (const place of ["donor", "carrier", "receiver"]) {
    el(place).replaceChildren(...state[place].map(token => {
      const item = document.createElement("li");
      item.textContent = token;
      return item;
    }));
  }
  el("carrier-pad").textContent = trial ? trial.pad + " pad" : "Carrier pad";
  el("pickup").disabled = !trial || trial.touches >= trial.contacts;
  el("deliver").disabled = !trial || trial.touches !== trial.contacts || trial.delivered;
  const movable = !el("pickup").disabled || !el("deliver").disabled;
  el("move-carrier").disabled = !movable;
  el("move-carrier").draggable = movable;
  el("undo").disabled = !history.length;
  el("reset").disabled = !trial;
  el("lab-status").textContent = trial
    ? "First flower: " + state.donor.length + ". Carrier: " + state.carrier.length
      + ". Second flower: " + state.receiver.length + ". "
      + (trial.delivered ? "You predicted " + trial.prediction + "."
        : "Pickup touches: " + trial.touches + " of " + trial.contacts + ".")
    : "Attach a pad to start.";
  el("trials").replaceChildren(...trials.map(result => {
    const row = document.createElement("tr");
    for (const value of [result.pad, result.contacts, result.prediction, result.picked, result.count]) {
      row.insertCell().textContent = value;
    }
    return row;
  }));
  const comparisons = [];
  for (const contacts of [1, 2]) {
    const smooth = trials.findLast(result => result.contacts === contacts && result.pad === "smooth");
    const textured = trials.findLast(result => result.contacts === contacts && result.pad === "textured");
    if (smooth && textured) {
      comparisons.push("With " + contacts + (contacts === 1 ? " pickup touch, " : " pickup touches, ")
        + "smooth delivered " + smooth.count + " and textured delivered " + textured.count + ".");
    }
  }
  el("comparison").textContent = comparisons.join(" ") || "Try each pad with the same number of touches.";
  el("mission").textContent = trials.some(result => result.contacts === 1 && result.count >= 2)
    ? "You delivered at least two grains in one pickup touch. Which pad did you use?"
    : "";
  renderPassport();
}

function remember() {
  history.push({ trial: structuredClone(trial), trials: [...trials] });
}

setup.addEventListener("submit", event => {
  event.preventDefault();
  if (trial && !trial.delivered && !confirm("Start a new trial? Your completed trials will stay in the notebook.")) return;
  const values = new FormData(setup);
  trial = {
    donor: [1, 2, 3, 4, 5, 6], carrier: [], receiver: [],
    pad: values.get("pad"), contacts: Number(values.get("contacts")),
    prediction: Number(values.get("prediction")), touches: 0, delivered: false,
  };
  history = [];
  render();
  el("pickup").focus();
});

el("pickup").addEventListener("click", () => {
  if (!trial || trial.touches >= trial.contacts) return;
  remember();
  trial.carrier.push(...trial.donor.splice(0, trial.pad === "textured" ? 3 : 1));
  trial.touches += 1;
  render();
  (el("deliver").disabled ? el("pickup") : el("deliver")).focus();
});

el("deliver").addEventListener("click", () => {
  if (!trial || trial.touches !== trial.contacts || trial.delivered) return;
  remember();
  const picked = trial.carrier.length;
  trial.receiver.push(...trial.carrier.splice(0, Math.ceil(picked / 2)));
  trial.delivered = true;
  trials.push({ pad: trial.pad, contacts: trial.contacts, prediction: trial.prediction, picked, count: trial.receiver.length });
  if (trials.length > 20) trials.shift();
  render();
  el("undo").focus();
});

el("undo").addEventListener("click", () => {
  const snapshot = history.pop();
  if (!snapshot) return;
  trial = snapshot.trial;
  trials.splice(0, trials.length, ...snapshot.trials);
  render();
  (el("deliver").disabled ? el("pickup") : el("deliver")).focus();
});

el("reset").addEventListener("click", () => {
  trial = undefined;
  history = [];
  render();
  setup.elements.pad.focus();
});

const parts = {
  anther: "The anther makes pollen. A visiting animal may brush against it.",
  stigma: "The stigma is where pollen may land.",
};
for (const button of document.querySelectorAll("[data-part]")) {
  button.addEventListener("click", () => {
    el("part-detail").textContent = parts[button.dataset.part];
  });
}

el("knowledge").addEventListener("submit", event => {
  event.preventDefault();
  const answers = new FormData(event.currentTarget);
  const testedBoth = ["smooth", "textured"].every(pad =>
    trials.some(result => result.contacts === 1 && result.pad === pad));
  if (!testedBoth) {
    el("knowledge-status").textContent = "Try both pads with one pickup touch, then use the notebook to check your evidence.";
    return;
  }
  const correct = answers.get("transfer") === "pollen" && answers.get("evidence") === "textured"
    && answers.get("fair") === "pad" && answers.get("limits") === "model";
  el("knowledge-status").textContent = correct
    ? "You used the model to explain pollination and compare two designs fairly."
    : Object.entries(practiceFeedback).filter(([key, [answer]]) => answers.get(key) !== answer)
      .map(([, [, hint]]) => hint).join(" ");
  practiced ||= correct;
  renderPassport();
});

const mover = el("move-carrier");
mover.addEventListener("click", () => {
  const action = el("pickup").disabled ? el("deliver") : el("pickup");
  if (!action.disabled) action.click();
});
let dragging = false;
mover.addEventListener("dragstart", event => {
  dragging = true;
  event.dataTransfer.setData("text/plain", "carrier");
  event.dataTransfer.effectAllowed = "move";
});
const dropZones = document.querySelectorAll("[data-drop]");
mover.addEventListener("dragend", () => {
  dragging = false;
  dropZones.forEach(zone => zone.classList.remove("drop-ready"));
});
for (const zone of dropZones) {
  const action = el(zone.dataset.drop);
  zone.addEventListener("dragover", event => {
    if (!dragging || action.disabled) return;
    event.preventDefault();
    zone.classList.add("drop-ready");
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("drop-ready"));
  zone.addEventListener("drop", event => {
    event.preventDefault();
    zone.classList.remove("drop-ready");
    if (dragging && !action.disabled) action.click();
    dragging = false;
  });
}

const practiceFeedback = {
  transfer: ["pollen", "Follow the pollen grain from the anther to the stigma."],
  evidence: ["textured", "Compare the Delivered column for the two one-touch trials."],
  fair: ["pad", "Change the pad and keep the touches the same to compare fairly."],
  limits: ["model", "Read the counts as results for this model."],
};
const quizzes = [
  [
    ["A bee leaves pollen on a second flower’s stigma. What happened?", ["A seed traveled.", "Pollination happened.", "Nectar turned into pollen."], 1, "Pollination happens when pollen reaches a stigma."],
    ["Which one-touch trial delivered more grains?", ["The textured pad trial", "The smooth pad trial", "Both delivered the same amount"], 0, "With one touch, the textured pad delivered two grains and the smooth pad delivered one."],
    ["How could you test whether pad texture makes a difference?", ["Use more touches for the textured pad.", "Use only one pad.", "Use the same number of touches for both pads."], 2, "Keep the number of touches the same so you can compare the pads fairly."],
    ["What can your trial counts explain?", ["How much pollen moved in this model", "How many seeds will grow", "How much pollen every bee carries"], 0, "The counts describe what happened in our model."],
  ],
  [
    ["A butterfly has pollen on its body. Which part can receive it at the next flower?", ["Petal", "Stigma", "Leaf"], 1, "A stigma can receive pollen."],
    ["A smooth pad delivered one grain. A textured pad delivered two with the same touches. Which would you use to deliver more?", ["Smooth", "Either pad", "Textured"], 2, "Under the same conditions the textured pad delivered more model pollen."],
    ["A friend changes the pad and adds a touch. What should they do to compare pads fairly?", ["Repeat both trials with equal touches.", "Remove the second flower.", "Change the starting amount for one pad."], 0, "Change only the pad so you can tell what made a difference."],
    ["Why might a real butterfly deliver a different amount of pollen?", ["The model counts are true for every animal.", "Real flowers and animals vary.", "Butterflies carry model tokens."], 1, "Real flowers and animals vary. The token counts follow rules we set for the model."],
  ],
];
let formIndex = 0;
let practiced = false;
let matchedPrompt = false;
let plannedGarden = false;
const lessonId = "MT-2-SCI-002";
const mastery = el("mastery");
const passport = window.MyTeacher;

function renderPassport() {
  const tested = new Set(trials.filter(result => result.contacts === 1).map(result => result.pad)).size;
  el("progress").textContent = "One-touch designs tested: " + tested + " of 2. "
    + "Garden plan: " + (plannedGarden ? "ready" : "to try")
    + ". Practice: " + (practiced ? "complete" : "to try")
    + ". Prompt match: " + (matchedPrompt ? "complete." : "to try.");
  const earned = passport.has(lessonId);
  el("badge").textContent = earned ? "Achievement earned: Little Pollinator Engineer" : "Complete Master to earn Little Pollinator Engineer.";
  el("certificate").disabled = !earned;
}

function renderQuiz() {
  mastery.replaceChildren(...quizzes[formIndex].map(([question, options], index) => {
    const fieldset = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = question;
    fieldset.append(legend);
    options.forEach((option, choice) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "q" + index;
      input.value = choice;
      input.required = true;
      label.append(input, option);
      fieldset.append(label);
    });
    return fieldset;
  }));
  const submit = document.createElement("button");
  submit.className = "primary";
  submit.textContent = "Submit mastery quiz";
  mastery.append(submit);
}
mastery.addEventListener("submit", event => {
  event.preventDefault();
  const status = el("mastery-status");
  if (!["smooth", "textured"].every(pad => trials.some(result => result.contacts === 1 && result.pad === pad))) {
    status.textContent = "Finish the smooth and textured one-touch trials, then come back.";
    return;
  }
  const answers = new FormData(mastery);
  const missed = quizzes[formIndex].filter(([, , correct], index) => Number(answers.get("q" + index)) !== correct);
  for (const control of mastery.querySelectorAll("input, button")) control.disabled = true;
  if (!missed.length) {
    const saved = passport.master(lessonId);
    status.textContent = saved ? "You earned Little Pollinator Engineer!" : "You earned Little Pollinator Engineer for this session. Browser storage is unavailable.";
    renderPassport();
    el("certificate").focus();
    return;
  }
  status.textContent = (4 - missed.length) + " of 4. Review the ideas below and practice before trying again.";
  el("remediation").hidden = false;
  el("reteach").textContent = missed.map(question => question[3]).join(" ");
  document.querySelector("[data-remediation]").focus();
});
for (const button of document.querySelectorAll("[data-remediation]")) {
  button.addEventListener("click", () => {
    const correct = button.dataset.remediation === "stigma";
    el("extra-feedback").textContent = correct
      ? "Yes. The stigma can receive pollen from the carrier."
      : "The anther is where this grain starts. Follow the carrier to the next flower and try again.";
    if (correct) el("retry-mastery").disabled = false;
  });
}
el("retry-mastery").addEventListener("click", () => {
  formIndex = 1 - formIndex;
  el("remediation").hidden = true;
  el("extra-feedback").textContent = "";
  el("retry-mastery").disabled = true;
  el("mastery-status").textContent = "Use this quiz for another independent try. After two tries the forms repeat.";
  renderQuiz();
  mastery.querySelector("input").focus();
});
for (const button of document.querySelectorAll("[data-garden]")) {
  button.addEventListener("click", () => {
    const mixed = button.dataset.garden === "mixed";
    el("garden-feedback").textContent = mixed
      ? "Yes. Different bloom times give pollinators more chances to find food. With an adult, plan three local native flowers that bloom at different times."
      : "All those flowers bloom together. What would visiting pollinators find later in the year? Try the other patch.";
    plannedGarden ||= mixed;
    renderPassport();
  });
}
document.addEventListener("prompt-match", () => {
  matchedPrompt = true;
  renderPassport();
});
el("certificate").addEventListener("click", () => passport.certificate(lessonId));
el("export-passport").addEventListener("click", () => passport.export());
el("import-passport").addEventListener("click", () => el("passport-file").click());
el("passport-file").addEventListener("change", async event => {
  try {
    const saved = await passport.import(event.target.files[0]);
    el("passport-status").textContent = saved ? "Passport imported." : "Passport imported for this session.";
    renderPassport();
  } catch {
    el("passport-status").textContent = "Choose a valid My Teacher Passport file.";
  } finally {
    event.target.value = "";
  }
});
el("reset-passport").addEventListener("click", () => {
  if (!confirm("Clear all My Teacher achievements from this browser?")) return;
  const saved = passport.reset();
  el("passport-status").textContent = saved ? "Passport cleared." : "Passport cleared for this session.";
  renderPassport();
});
el("replay").addEventListener("click", () => window.location.reload());

renderQuiz();
render();
