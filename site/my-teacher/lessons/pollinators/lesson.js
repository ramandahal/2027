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
    : "Take another look at how pollen moves, what your notebook shows, and what the model can tell you.";
});

render();
