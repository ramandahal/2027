"use strict";

const scales = [100, 200, 500];
const paperSize = [26, 18];
const parkSize = [60, 40]; // Half-meter coordinates.
const zoneSizes = [[20, 16], [16, 10]];
const lessonId = "MT-7-MATH-001";
const version = "0.1.0";
const awardId = lessonId + ":" + version + ":certificate";
const storageKey = "my-teacher-passport:" + lessonId + ":" + version;

function drawing(length, width, scale) {
  return {
    length: 100 * length / scale,
    width: 100 * width / scale,
    fitsLength: 100 * length <= paperSize[0] * scale,
    fitsWidth: 100 * width <= paperSize[1] * scale
  };
}

function placement(coordinates) {
  if (coordinates.length !== 4 || !coordinates.every(Number.isInteger)) return "Choose half-meter positions for both zones.";
  const [x, y, gx, gy] = coordinates;
  const [[pw, ph], [gw, gh]] = zoneSizes;
  const [length, width] = parkSize;
  if (Math.min(x, y, gx, gy) < 0 || x + pw > length || y + ph > width ||
      gx + gw > length || gy + gh > width) return "Move both zones fully inside the park.";
  if (x < gx + gw && gx < x + pw && y < gy + gh && gy < y + ph) {
    return "The zones overlap. Try moving one; touching edges are allowed.";
  }
  return "";
}

function challenge(index) {
  const base = [
    { reference:200, actual:40, drawScale:500, inverse:12, inverseScale:250, length:45, width:30, factor:3 },
    { reference:500, actual:25, drawScale:100, inverse:8, inverseScale:200, length:50, width:35, factor:2 }
  ];
  if (index < base.length) return base[index];
  const round = index - base.length;
  return {
    reference: scales[round % scales.length],
    actual:30 + (round % 17) * 5,
    drawScale:scales[(round + 1) % scales.length],
    inverse:9 + (Math.floor(round / 17) % 18),
    inverseScale:scales[(round + 2) % scales.length],
    length:20 + (round % 7) * 5,
    width:15 + (Math.floor(round / 7) % 5) * 5,
    factor:2 + round % 6
  };
}

function answerKey(form) {
  const {reference, actual, drawScale, inverse, inverseScale, length, width, factor} = form;
  const scale = scales.find(candidate => {
    const result = drawing(length, width, candidate);
    return result.fitsLength && result.fitsWidth;
  });
  const plan = drawing(length, width, scale);
  const alternate = drawing(length, width, 500);
  const actualSide = inverse * inverseScale / 100;
  return {
    unit:reference / 100, measured:actual * 100 / drawScale, inverse:actualSide,
    area:actualSide * 2 * inverseScale / 100, scale,
    length:plan.length, width:plan.width, alternateLength:alternate.length,
    alternateWidth:alternate.width, factor:factor ** 2, reason:"both"
  };
}

function validExhibit(exhibit) {
  return exhibit && Object.keys(exhibit).length === 3 && exhibit.reason === "bounds" &&
    Array.isArray(exhibit.coordinates) && placement(exhibit.coordinates) === "" && scales.includes(exhibit.scale);
}

function validateRecord(record) {
  if (!record || Object.keys(record).length !== 5 || record.schemaVersion !== 1 ||
      record.lessonId !== lessonId || record.lessonVersion !== version ||
      !(record.exhibit === null || validExhibit(record.exhibit))) throw Error("Invalid Grade 7 passport.");
  const m = record.mastery;
  if (m === null && record.exhibit !== null) throw Error("Mastery is required for an exhibit.");
  if (m !== null && (!m || Object.keys(m).length !== 3 || m.awardId !== awardId ||
      !Number.isSafeInteger(m.form) || m.form < 0 || !m.competencies ||
      Object.keys(m.competencies).length !== 4 || !["K","A","P","R"].every(key => m.competencies[key] === true))) {
    throw Error("Invalid mastery record.");
  }
  return record;
}

if (typeof module === "object") module.exports = {drawing, placement, challenge, answerKey, validateRecord};

if (typeof document !== "undefined") {
  const byId = id => document.getElementById(id);
  const fill = (select, values, label = String) => values.forEach(value => select.add(new Option(label(value), value)));
  const length = byId("length");
  const width = byId("width");
  const scale = byId("scale");
  const prediction = byId("prediction");
  const planRect = byId("paper-plan");
  const studio = byId("studio");
  const fields = studio.elements;
  const mastery = byId("mastery");
  let formIndex = 0;
  let revealed = false;
  let record = {schemaVersion:1, lessonId, lessonVersion:version, mastery:null, exhibit:null};

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) record = validateRecord(JSON.parse(saved));
  } catch {
    byId("passport-feedback").textContent = "The stored record could not be loaded. You can work in this session and export your record.";
  }

  function setStatus(id, text) {
    byId(id).textContent = text;
  }

  function saveRecord(message) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(record));
      setStatus("passport-feedback", message);
    } catch {
      setStatus("passport-feedback", message + " Available for this session only. Export to keep a copy.");
    }
    renderRecord();
  }

  function download(name, data) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:"application/json"}));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function print(format) {
    document.body.dataset.print = format;
    window.print();
  }

  function invalidatePrediction() {
    revealed = false;
    prediction.value = "";
    planRect.setAttribute("hidden", "");
    planRect.style.display = "none";
    setStatus("fit-feedback", "Select a prediction, then check the fit.");
    setStatus("fit-evidence", "Check a prediction to add evidence.");
  }

  function resetLab() {
    length.value = "30";
    width.value = "20";
    scale.value = "200";
    invalidatePrediction();
  }

  function fitLab(event) {
    event.preventDefault();
    const result = drawing(+length.value, +width.value, +scale.value);
    const fits = result.fitsLength && result.fitsWidth;
    revealed = true;
    planRect.removeAttribute("hidden");
    planRect.style.display = "";
    planRect.setAttribute("width", 10 * result.length);
    planRect.setAttribute("height", 10 * result.width);
    const failed = [!result.fitsLength && "length", !result.fitsWidth && "width"].filter(Boolean);
    const match = (prediction.value === "fit") === fits ? "Prediction confirmed." : "Revise your prediction.";
    const comparison = fits ? "Both axes fit." : "Exceeds the paper on: " + failed.join(" and ") + ".";
    setStatus("fit-feedback", match + " " + result.length + " cm × " + result.width + " cm. " + comparison);
    setStatus("fit-evidence", length.value + " m × " + width.value + " m at 1:" + scale.value +
      " → " + result.length + " cm × " + result.width + " cm on 26 cm × 18 cm paper.");
  }

  function renderArea() {
    const k = +byId("factor").value;
    const side = 2 * k;
    const tiles = byId("tiles");
    tiles.setAttribute("viewBox", "0 0 " + side + " " + side);
    tiles.setAttribute("aria-label", side + " rows of " + side + " tiles");
    setStatus("area-feedback", side + " × " + side + " = " + side ** 2 +
      " tiles. Each side is " + k + "× as long, so area is " + k ** 2 + "× as large.");
  }

  function studioExhibit() {
    return {
      coordinates:["playX","playY","gardenX","gardenY"].map(name => fields[name].valueAsNumber * 2),
      scale:+fields.scale.value,
      reason:fields.reason.value
    };
  }

  function renderStudio() {
    const exhibit = studioExhibit();
    const [x, y, gx, gy] = exhibit.coordinates;
    const issue = placement(exhibit.coordinates);
    byId("zones").style.display = exhibit.coordinates.every(Number.isFinite) ? "" : "none";
    [[x,y,"play"],[gx,gy,"garden"]].forEach(([left,top,name]) => {
      if (!Number.isFinite(left) || !Number.isFinite(top)) return;
      const zone = byId(name + "-zone");
      const label = byId(name + "-label");
      zone.setAttribute("x",left * 5);
      zone.setAttribute("y",top * 5);
      label.setAttribute("x",left * 5 + 5);
      label.setAttribute("y",top * 5 + 18);
    });
    const sizes = [[30,20],[10,8],[8,5]].map(([l,w]) => {
      const d = drawing(l, w, exhibit.scale);
      return d.length + " × " + d.width + " cm";
    });
    const summary = issue || "Valid placement. Actual area remaining is 480 m².";
    byId("park").setAttribute("aria-label", Number.isFinite(x+y+gx+gy) ?
      "Park diagram. Play begins at " + x/2 + ", " + y/2 + " meters. Garden begins at " + gx/2 + ", " + gy/2 + " meters." :
      "Park diagram. Enter both coordinates for each zone.");
    setStatus("park-feedback", summary + " Drawing dimensions: park " + sizes[0] +
      ", play zone " + sizes[1] + ", garden " + sizes[2] + ".");
    byId("collect").disabled = !(record.mastery && validExhibit(exhibit));
  }

  const groups = {
    K:["Knowledge",["unit"],"Review what one drawing centimeter represents."],
    A:["Application",["measured","area"],"Convert both dimensions before multiplying to find actual area."],
    P:["Problem solving",["inverse","scale","length","width","alternateLength","alternateWidth"],"Compare both drawing dimensions with the paper and then use the new scale to reproduce the plan."],
    R:["Reflection",["factor","reason"],"Count how many times each of the two axes grows."]
  };

  function renderChallenge() {
    const form = challenge(formIndex);
    const {reference, actual, drawScale, inverse, inverseScale, length, width, factor} = form;
    const prompts = {
      unit:"At 1:" + reference + ", one drawing centimeter represents how many actual meters?",
      measured:"Draw " + actual + " m at 1:" + drawScale + ". How many drawing centimeters?",
      area:"A " + inverse + " cm × 2 cm drawing at 1:" + inverseScale + " represents how many actual square meters?",
      inverse:"At 1:" + inverseScale + ", a drawing length of " + inverse + " cm represents how many actual meters?",
      scale:"Largest scale that fits a " + length + " m × " + width + " m plan on 26 cm × 18 cm paper",
      length:"Plan length at your chosen scale (cm)",
      width:"Plan width at your chosen scale (cm)",
      alternateLength:"Reproduced length at 1:500 (cm)",
      alternateWidth:"Reproduced width at 1:500 (cm)",
      factor:"Each side grows by a factor of " + factor + ". By what factor does the area grow?",
      reason:"Why does that area factor work?"
    };
    const fields = Object.entries(groups).map(([group,[title,names]]) => {
      const set = document.createElement("fieldset");
      const legend = document.createElement("legend");
      legend.textContent = title;
      const row = document.createElement("div");
      row.className = "row";
      set.append(legend,row);
      names.forEach(name => {
        const label = document.createElement("label");
        label.textContent = prompts[name];
        const choices = name === "scale" || name === "reason";
        const control = document.createElement(choices ? "select" : "input");
        control.name = name;
        control.required = true;
        if (choices) {
          control.add(new Option("Choose",""));
          if (name === "scale") fill(control,scales,value => "1:" + value);
          else {
            const options = [["both","Both axes change by the side factor"],["one","Only one axis affects area"],["sum","Add the two side factors"]];
            if (formIndex % 2) options.reverse();
            options.forEach(([value,text]) => control.add(new Option(text,value)));
          }
        } else {
          control.type = "number";
          control.min = "0";
          control.step = "any";
        }
        label.append(control);
        row.append(label);
      });
      if (group === "P") {
        const preview = document.createElement("figure");
        preview.innerHTML = '<svg class="diagram" viewBox="0 0 260 180" role="img" aria-label="Your first plan on the paper grid"><rect width="260" height="180" fill="url(#paper-grid)"/><rect fill="#17636838" stroke="#10364a" width="0" height="0"/></svg><figcaption>Preview of your entered plan. The paper clips any part outside its edges.</figcaption>';
        const svg = preview.firstElementChild;
        const rectangle = svg.lastElementChild;
        const refresh = () => {
          const [l,w] = ["length","width"].map(name => set.querySelector('[name="' + name + '"]').valueAsNumber);
          rectangle.setAttribute("width",Number.isFinite(l) && l > 0 ? Math.min(10*l,261) : 0);
          rectangle.setAttribute("height",Number.isFinite(w) && w > 0 ? Math.min(10*w,181) : 0);
          svg.setAttribute("aria-label",l > 0 && w > 0 ?
            "Your entered plan: " + l + " cm by " + w + " cm on a 26 cm by 18 cm paper grid." :
            "Paper grid. Enter both dimensions to preview your plan.");
        };
        set.append(preview);
        set.addEventListener("input",refresh);
        refresh();
      }
      set.dataset.competency = group;
      return set;
    });
    byId("items").replaceChildren(...fields);
    byId("fresh").hidden = true;
    mastery.querySelector("button[type=submit],button:not([type])").disabled = false;
    setStatus("master-feedback","Enter your answers, then submit all four competencies.");
  }

  function checkMastery(event) {
    event.preventDefault();
    const answers = answerKey(challenge(formIndex));
    const values = new FormData(mastery);
    const competencies = Object.fromEntries(Object.entries(groups).map(([group,[,names]]) => [
      group, names.every(name => name === "reason" ? values.get(name) === answers[name] :
        Number(values.get(name)) === answers[name])
    ]));
    const failed = Object.keys(groups).filter(group => !competencies[group]);
    mastery.querySelector("button[type=submit],button:not([type])").disabled = true;
    byId("fresh").hidden = false;
    if (failed.length) {
      setStatus("master-feedback", failed.map(group => groups[group][0] + ": " + groups[group][2]).join(" ") +
        " Try a fresh challenge when ready.");
    } else {
      record.mastery ??= {awardId,form:formIndex,competencies};
      saveRecord("Mastery recorded.");
      setStatus("master-feedback","All four competencies passed. Your certificate and museum exhibit are available.");
    }
    byId("master-feedback").focus();
  }

  function renderRecord() {
    const earned = record.mastery !== null;
    setStatus("award", earned ? "Earned · Junior Architectural Engineer" : "Complete mastery to unlock the certificate and museum exhibit.");
    byId("print-certificate").disabled = !earned;
    byId("download-exhibit").disabled = !earned || !record.exhibit;
    if (earned && record.exhibit) {
      const [x,y,gx,gy] = record.exhibit.coordinates.map(value => value / 2);
      setStatus("exhibit","Saved at 1:" + record.exhibit.scale + ". Play zone (" + x + ", " + y +
        ") m, garden (" + gx + ", " + gy + ") m. Both zones fit without overlap.");
    } else {
      setStatus("exhibit",earned ? "Save a valid plan with its explanation in the park studio." : "Exhibit locked.");
    }
    renderStudio();
  }

  fill(length,Array.from({length:11},(_,i) => 10 + i * 5));
  fill(width,Array.from({length:7},(_,i) => 10 + i * 5));
  [scale,fields.scale].forEach(select => fill(select,scales,value => "1:" + value));
  fields.scale.value = "200";
  resetLab();
  renderArea();
  renderChallenge();
  renderRecord();

  [length,width,scale].forEach(control => control.addEventListener("change",invalidatePrediction));
  prediction.addEventListener("change",() => {
    if (!revealed) return;
    const choice = prediction.value;
    invalidatePrediction();
    prediction.value = choice;
  });
  byId("fit-form").addEventListener("submit",fitLab);
  byId("fit-form").addEventListener("reset",event => {
    event.preventDefault();
    resetLab();
  });
  byId("mode").addEventListener("change",event => {
    document.querySelectorAll(".guidance").forEach(element => {
      element.hidden = event.target.value === "independent";
    });
  });
  byId("factor").addEventListener("change",renderArea);
  byId("reproduce").addEventListener("submit",event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = drawing(30,20,500);
    const correct = +data.get("length") === result.length && +data.get("width") === result.width;
    setStatus("reproduce-feedback",correct ? "Correct. The same park draws as 6 cm × 4 cm." :
      "Check both dimensions. At 1:500, each drawing centimeter represents 5 m.");
  });
  byId("ratio-form").addEventListener("submit",event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const correct = data.get("table") === "A" && +data.get("rate") === .5;
    setStatus("ratio-feedback",correct ? "Correct. Drawing A follows d = 0.5a, with d in centimeters and a in meters." :
      "Divide each drawing length by its matching actual length. Look for the same quotient across all three rows.");
  });
  studio.addEventListener("input",renderStudio);
  studio.addEventListener("submit",event => {
    event.preventDefault();
    const exhibit = studioExhibit();
    if (!record.mastery || !validExhibit(exhibit)) return;
    record.exhibit = exhibit;
    saveRecord("Museum exhibit saved.");
  });
  mastery.addEventListener("submit",checkMastery);
  byId("fresh").addEventListener("click",() => {
    formIndex += 1;
    renderChallenge();
    byId("items").querySelector("input").focus();
  });
  byId("export").addEventListener("click",() => download("my-teacher-grade7-passport.json",record));
  byId("import").addEventListener("change",async event => {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;
    try {
      if (file.size > 16384) throw Error("File too large");
      const incoming = validateRecord(JSON.parse(await file.text()));
      record.mastery ??= incoming.mastery;
      record.exhibit ??= incoming.exhibit;
      saveRecord("Grade 7 record imported.");
    } catch {
      setStatus("passport-feedback","Import rejected. Select a valid Grade 7 passport export under 16 KiB.");
    } finally {
      input.value = "";
    }
  });
  byId("reset-passport").addEventListener("click",() => {
    if (!window.confirm("Remove this lesson’s certificate and saved park from this device?")) return;
    record.mastery = null;
    record.exhibit = null;
    saveRecord("Grade 7 record reset.");
  });
  byId("download-exhibit").addEventListener("click",() => {
    if (record.mastery && record.exhibit) download("the-architecture-of-tomorrow.json",record.exhibit);
  });
  byId("print-certificate").addEventListener("click",() => {
    if (record.mastery) print("certificate");
  });
  document.querySelectorAll("button[data-print]").forEach(button => {
    button.addEventListener("click",() => print(button.dataset.print));
  });
  window.addEventListener("afterprint",() => delete document.body.dataset.print);

  if ("speechSynthesis" in window) {
    const speech = window.speechSynthesis;
    const localVoice = () => speech.getVoices().find(voice => voice.localService === true && /^en\b/i.test(voice.lang));
    const updateVoice = () => {
      byId("listen").hidden = !localVoice();
      byId("stop").hidden = !localVoice();
    };
    speech.addEventListener("voiceschanged",updateVoice);
    updateVoice();
    byId("listen").addEventListener("click",() => {
      const voice = localVoice();
      if (!voice) return;
      speech.cancel();
      const intro = new SpeechSynthesisUtterance(byId("intro").textContent);
      intro.voice = voice;
      speech.speak(intro);
    });
    byId("stop").addEventListener("click",() => speech.cancel());
  }
}
