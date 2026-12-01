(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const replies = {
    butterfly: {
      answer: "A butterfly may pick up pollen as it sips nectar, a sweet liquid in some flowers. Pollen can stick to its body. At another flower of the same kind, some pollen may land on a part called the stigma. This can help the plant make seeds.",
      topic: "How a butterfly can move pollen",
    },
    bee: {
      answer: "A bee can brush against an anther when it visits a flower. Tiny grains of pollen can stick to the hairs on its body.",
      topic: "How a bee picks up pollen",
    },
    garden: {
      answer: "Different flowers can open at different times, such as spring, summer and fall. That gives visiting pollinators more chances to find food. With an adult, look for flowers native to your area.",
      topic: "Why flowers that bloom at different times help pollinators",
    },
  };
  const choices = [...document.querySelectorAll("[data-prompt]")];
  const submit = get("submit-prompt");
  const preview = get("selected-prompt");
  const status = get("prompt-status");
  const result = get("prompt-result");
  const feedback = get("match-feedback");
  let selected;

  for (const button of choices) {
    button.addEventListener("click", () => {
      selected = button.dataset.prompt;
      choices.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
      preview.textContent = button.textContent;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const offset = button.getBoundingClientRect().top - preview.getBoundingClientRect().top;
        preview.animate([{ transform: "translateY(" + offset + "px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1 }], 300);
      }
      result.hidden = true;
      status.textContent = "";
      submit.disabled = false;
    });
  }

  submit.addEventListener("click", () => {
    if (!selected || submit.disabled) return;
    const request = selected;
    submit.disabled = true;
    choices.forEach(choice => { choice.disabled = true; });
    result.hidden = true;
    status.textContent = "Finding the prepared reply…";
    status.classList.add("processing");
    window.setTimeout(() => {
      status.classList.remove("processing");
      status.textContent = "";
      get("prompt-answer").textContent = replies[request].answer;
      feedback.textContent = "";
      get("match-options").replaceChildren(...Object.entries(replies).map(([id, reply]) => {
        const option = document.createElement("button");
        option.type = "button";
        option.textContent = reply.topic;
        option.addEventListener("click", () => {
          if (id === request) {
            feedback.textContent = "It matches! The reply explains what you asked about.";
            document.dispatchEvent(new Event("prompt-match"));
          } else {
            feedback.textContent = "Read the prompt and reply again. Which choice talks about the same idea?";
          }
        });
        return option;
      }));
      result.hidden = false;
      if ([document.body, submit].includes(document.activeElement)) get("reply-heading").focus();
      submit.disabled = false;
      choices.forEach(choice => { choice.disabled = false; });
    }, 650);
  });
})();
