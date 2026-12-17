// Each starter supplies only a draft. The normal composer owns all sending.
const examples = [
  {
    topic: "About JAFORD and our experience",
    draft: "What does JAFORD do, and what kinds of projects have you supported?",
    icon: "M3 21h18M5 21V5l10-2v18m0-13 4 1v12M8.5 8h3m-3 4h3m-3 4h3",
  },
  {
    topic: "Finding a specific material or lab product",
    draft: "Can you help me find a specific material or lab product for my research?",
    icon: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2.2 5.3L21 21",
  },
  {
    topic: "Small-quantity sourcing for research",
    draft: "Can you help source research materials in a small quantity?",
    icon: "m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4",
  },
  {
    topic: "Custom synthesis or process development",
    draft: "Can you support a custom synthesis or process development project?",
    icon: "M8 3h8m-6 0v6L4 19a1.5 1.5 0 0 0 1.4 2h13.2a1.5 1.5 0 0 0 1.4-2L14 9V3M7.5 13.5h9",
  },
  {
    topic: "Electrode processing and custom battery cells",
    draft: "Can you help with electrode processing or custom battery cells?",
    icon: "M4 6h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm18 4v4M7 10v4m4-4v4m4-4v4",
  },
  {
    topic: "Testing and material characterization",
    draft: "What testing and material characterization services can you help arrange?",
    icon: "M4 21h16M7 17h5m-7 0h2m5 4a7 7 0 0 0 3-13M6 5l5-3 5 9-5 3zM12 14l1 2",
  },
];

export const promptText = "Ask about JAFORD or tell us about your research needs…";

export function mountGuide(hello, input, resize) {
  hello.setAttribute("aria-labelledby", "jf-welcome");
  hello.innerHTML = `
    <h3 id="jf-welcome">Not sure where to start?</h3>
    <p>Here are a few examples—or ask us anything about JAFORD and your research needs.</p>
    <div class="jf-topics" role="group" aria-label="Example questions">
      ${examples.map(({topic, icon}) => `
        <button type="button" class="jf-topic" aria-pressed="false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="${icon}"/><path d="m5 12 4.5 4.5L19 7"/>
          </svg>
          <span>${topic}</span>
        </button>`).join("")}
    </div>
    <button type="button" class="jf-own">Something else? <span>Ask your own question</span></button>
    <div class="jf-replace" role="group" aria-labelledby="jf-replace-question" hidden>
      <p id="jf-replace-question">Replace your draft with this example?</p>
      <button type="button" class="jf-keep">Keep draft</button>
      <button type="button" class="jf-use">Use example</button>
    </div>`;
  const topics = [...hello.querySelectorAll(".jf-topic")];
  const replace = hello.querySelector(".jf-replace");
  const keep = replace.querySelector(".jf-keep");
  const own = hello.querySelector(".jf-own");
  let pending, untouched, selected;

  function mark(index) {
    selected = index;
    input.enterKeyHint = index === undefined ? "send" : "enter";
    topics.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  }
  function dismiss() {
    pending = undefined;
    replace.hidden = true;
  }
  function focusDraft() {
    dismiss();
    input.focus({ preventScroll: true });
  }
  function fill(index) {
    mark(index);
    untouched = input.value = examples[index].draft;
    resize();
    focusDraft();
    input.setSelectionRange(input.value.length, input.value.length);
  }
  topics.forEach((button, index) => {
    button.onclick = () => {
      if (!input.value.trim() || input.value === untouched) {
        fill(index);
      } else {
        pending = index;
        button.after(replace);
        replace.hidden = false;
        keep.focus({ preventScroll: true });
        replace.scrollIntoView({ block: "nearest" });
      }
    };
  });
  keep.onclick = focusDraft;
  replace.querySelector(".jf-use").onclick = () => {
    if (pending !== undefined) fill(pending);
  };
  own.onclick = () => {
    mark();
    // A visitor choosing free input keeps ownership even of an unchanged suggestion.
    untouched = undefined;
    focusDraft();
  };
  input.addEventListener("input", () => {
    dismiss();
    untouched = undefined;
    if (!input.value.trim()) mark();
  });
  hello.addEventListener("keydown", event => {
    if (event.key === "Escape" && !replace.hidden) {
      event.preventDefault();
      event.stopPropagation();
      focusDraft();
    }
  });
  return {
    dismiss,
    // Keep Enter available for editing a suggested question. Tab reaches Send.
    hasTopic: () => selected !== undefined,
    reset() {
      dismiss();
      mark();
      untouched = undefined;
    },
  };
}
