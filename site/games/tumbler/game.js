'use strict';

const $ = id => document.getElementById(id);
const digits = [1, 2, 3, 4, 5, 6];
const modes = { classic: 'Classic', daily: 'Daily Safe', practice: 'Practice' };
const today = () => new Date().toISOString().slice(0, 10);
const storageKey = 'tumbler-vault-v1';
let data = { rounds: {}, streak: 0, best: 0, names: [], player: '', sound: false, mode: 'classic' };
try {
  Object.assign(data, JSON.parse(localStorage.getItem(storageKey)));
  if (!localStorage.getItem(storageKey)) {
    const previous = JSON.parse(localStorage.getItem('tumbler.stats'));
    if (previous) {
      data.streak = Number(previous.streak) || 0;
      data.best = Number(previous.best) || 0;
    }
  }
} catch {}
let round;
let notice = '';
let audioContext;

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(data)); } catch {}
}

function randomCode() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), value => 1 + value % 6);
}

function dailyCode(date) {
  let state = Number(date.replaceAll('-', ''));
  return Array.from({ length: 4 }, () => {
    state = Math.imul(state ^ (state >>> 16), 0x45d9f3b);
    return 1 + ((state >>> 0) % 6);
  });
}

function startRound() {
  const date = today();
  round = {
    code: data.mode === 'daily' ? dailyCode(date) : randomCode(),
    date, guess: [], history: [], outcome: ''
  };
  data.rounds[data.mode] = round;
}

function selectMode(mode) {
  data.mode = mode;
  round = data.rounds[mode];
  if (!round || (mode === 'daily' && round.date !== today())) startRound();
  notice = '';
  save();
  render();
}

function score(code, guess) {
  const exact = new Set();
  const misplaced = new Set();
  const codeMisplaced = new Set();
  const available = [];
  code.forEach((digit, index) => {
    if (guess[index] === digit) exact.add(index);
    else available.push(index);
  });
  guess.forEach((digit, index) => {
    if (exact.has(index)) return;
    const match = available.findIndex(slot => code[slot] === digit);
    if (match === -1) return;
    misplaced.add(index);
    codeMisplaced.add(available[match]);
    available.splice(match, 1);
  });
  return { exact, misplaced, codeMisplaced };
}

function cell(tag, classes, text) {
  const element = document.createElement(tag);
  element.className = classes;
  element.textContent = text;
  return element;
}

function render() {
  const dailyExpired = data.mode === 'daily' && round.date !== today();
  document.querySelectorAll('[data-mode]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.mode === data.mode);
  });
  $('mode-label').textContent = modes[data.mode].toUpperCase();
  $('streak').textContent = data.streak;
  $('best').textContent = data.best;
  const remaining = Math.max(0, 8 - round.history.length);
  $('remaining').textContent = data.mode === 'practice' ? 'Unlimited attempts' : `${remaining} attempt${remaining === 1 ? '' : 's'} left`;
  const history = $('history');
  history.replaceChildren(...round.history.map((attempt, index) => {
    const row = cell('div', 'guess', '');
    const numbers = cell('div', 'digits', '');
    numbers.append(...attempt.guess.map(digit => cell('b', '', digit)));
    const clues = cell('div', 'clues', '');
    clues.append(cell('span', 'exact', `${attempt.exact} exact`), ' · ', cell('span', 'near', `${attempt.near} misplaced`));
    row.append(cell('span', 'turn', index + 1), numbers, clues);
    return row;
  }));
  if (!round.history.length) {
    const placeholder = cell('div', 'empty', '');
    const diamond = cell('span', '', '◇');
    diamond.setAttribute('aria-hidden', 'true');
    placeholder.append(diamond, 'Your clues will appear here after your first guess.');
    history.append(placeholder);
  }
  history.scrollTop = history.scrollHeight;
  $('slots').replaceChildren(...Array.from({ length: 4 }, (_, index) => {
    const digit = round.guess[index];
    const slot = cell('div', `slot${digit ? '' : ' blank'}${!round.outcome && index === round.guess.length ? ' active' : ''}`, digit || '·');
    slot.setAttribute('aria-label', `Slot ${index + 1}, ${digit || 'empty'}`);
    return slot;
  }));
  $('clear').disabled = $('undo').disabled = !round.guess.length || !!round.outcome;
  for (const button of $('pad').children) button.disabled = !!round.outcome;
  $('submit').replaceChildren(round.outcome ? 'View results' : 'Test code', cell('span', '', '↵'));
  $('submit').lastChild.setAttribute('aria-hidden', 'true');
  if (dailyExpired) notice = 'A new Daily Safe is available. Select Daily Safe to start it.';
  $('status').textContent = notice || (round.outcome === 'win'
    ? 'Vault opened. Your results are ready.'
    : round.outcome === 'loss'
      ? `Locked out. The code was ${round.code.join('–')}.`
      : 'Choose four digits to test the lock.');
  $('sound').setAttribute('aria-pressed', data.sound);
  $('sound-label').textContent = data.sound ? 'Sound on' : 'Sound off';
}

function beep(win = false) {
  if (!data.sound || !window.AudioContext) return;
  try {
    audioContext ||= new AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    const tone = audioContext.createOscillator();
    const gain = audioContext.createGain();
    tone.frequency.value = win ? 660 : 300;
    const start = audioContext.currentTime;
    gain.gain.setValueAtTime(.04, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + .13);
    tone.connect(gain).connect(audioContext.destination);
    tone.start(start);
    tone.stop(start + .13);
  } catch {}
}

function edit(digit) {
  if (round.outcome) return;
  if (digit === 'clear') round.guess = [];
  else if (digit === 'delete') round.guess.pop();
  else if (round.guess.length < 4) {
    round.guess.push(digit);
    beep();
  }
  notice = '';
  save();
  render();
}

function submit() {
  if (round.outcome) {
    showResults();
    return;
  }
  if (round.guess.length !== 4) {
    notice = 'Enter all four digits before testing the code.';
    render();
    return;
  }
  const match = score(round.code, round.guess);
  const attempt = { guess: round.guess, exact: match.exact.size, near: match.misplaced.size };
  round.history.push(attempt);
  round.guess = [];
  const scored = data.mode !== 'practice';
  if (attempt.exact === 4) {
    round.outcome = 'win';
    round.completed = new Date().toISOString();
    if (scored) {
      data.streak += 1;
      data.best = Math.max(data.best, data.streak);
    }
    beep(true);
  } else if (scored && round.history.length >= 8) {
    round.outcome = 'loss';
    data.streak = 0;
  }
  notice = round.outcome ? '' : `${attempt.exact} exact, ${attempt.near} misplaced.`;
  save();
  render();
  if (round.outcome) showResults();
}

const example = [1, 2, 2, 5];
$('sample-slots').append(...example.map(digit => cell('span', '', digit)));
const demoInputs = [1, 5, 2, 2].map((digit, index) => {
  const select = document.createElement('select');
  select.setAttribute('aria-label', `Practice guess slot ${index + 1}`);
  for (const option of digits) select.add(new Option(option, option));
  select.value = digit;
  select.addEventListener('change', () => renderDemo(false));
  return select;
});
$('demo-inputs').append(...demoInputs);

function renderDemo(reveal) {
  const match = score(example, demoInputs.map(input => Number(input.value)));
  const sides = [
    [Array.from($('sample-slots').children), match.codeMisplaced],
    [demoInputs, match.misplaced]
  ];
  for (const [items, misplaced] of sides) {
    items.forEach((item, index) => {
      const exact = reveal && match.exact.has(index);
      const near = reveal && misplaced.has(index);
      item.className = exact ? 'exact match' : near ? 'near match' : '';
      item.style.setProperty('--delay', near ? '380ms' : '0ms');
    });
  }
  $('demo-result').textContent = `${match.exact.size} exact · ${match.misplaced.size} misplaced`;
  $('reveal').textContent = reveal ? 'Hide matches' : 'Reveal matches';
  $('reveal').setAttribute('aria-pressed', reveal);
}

const certificate = $('certificate');
const ctx = certificate.getContext('2d');
const points = () => (9 - round.history.length) * 100;
const playerName = () => $('player').value;
const completionDate = () => new Date(round.completed).toLocaleDateString(undefined, { dateStyle: 'long' });

function drawCertificate() {
  ctx.fillStyle = '#17241c';
  ctx.fillRect(0, 0, 1500, 1060);
  ctx.strokeStyle = '#eac17c';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 40, 1420, 980);
  ctx.lineWidth = 1;
  ctx.strokeRect(57, 57, 1386, 946);
  ctx.textAlign = 'center';
  ctx.direction = 'inherit';
  function label(value, y, font, color) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(value, 750, y, 1260);
  }
  label('✦', 220, '90px Georgia', '#eac17c');
  label('T U M B L E R', 303, 'bold 31px sans-serif', '#eac17c');
  label('Score Certificate', 440, '98px Georgia', '#faf3e4');
  label(playerName() || 'Select a player', 570, '74px Georgia', '#eac17c');
  label(`${points()} points`, 716, 'bold 62px sans-serif', '#faf3e4');
  label(`${modes[data.mode]}  ·  ${round.history.length} of 8 attempts`, 795, '34px sans-serif', '#b7cdbb');
  label(completionDate(), 888, '30px sans-serif', '#b7cdbb');
  certificate.setAttribute('aria-label', `Score certificate for ${playerName() || 'an unnamed player'}, ${points()} points, ${modes[data.mode]}, ${completionDate()}`);
  $('pdf').disabled = $('png').disabled = !playerName();
}

function renderRoster() {
  const select = $('player');
  select.replaceChildren(new Option('Select a player', ''), ...data.names.map(name => new Option(name, name)));
  select.value = data.names.includes(data.player) ? data.player : '';
  drawCertificate();
}

function showResults() {
  const win = round.outcome === 'win';
  const earned = win && data.mode !== 'practice';
  $('result-title').textContent = win ? 'Vault opened' : 'Vault locked';
  const count = round.history.length;
  $('result-summary').textContent = win
    ? `Solved in ${count} attempt${count === 1 ? '' : 's'}${earned ? ` · ${points()} points` : ''}.`
    : `The code was ${round.code.join('–')}. You scored 0 points.`;
  $('award').hidden = !earned;
  $('next').textContent = data.mode === 'daily' ? 'Play Classic' : 'New safe';
  if (earned) renderRoster();
  $('results').showModal();
}

function download(blob, extension, date = round.completed.slice(0, 10)) {
  if (!blob) return;
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `tumbler-score-${date}.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function createPDF() {
  const encoder = new TextEncoder();
  const jpeg = Uint8Array.from(atob(certificate.toDataURL('image/jpeg', .95).split(',')[1]), char => char.charCodeAt(0));
  const chunks = [];
  let length = 0;
  const offsets = [0];
  function append(value) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    chunks.push(bytes);
    length += bytes.length;
  }
  function object(number, content) {
    offsets[number] = length;
    append(`${number} 0 obj\n`);
    content();
    append('\nendobj\n');
  }
  append('%PDF-1.4\n');
  object(1, () => append('<< /Type /Catalog /Pages 2 0 R >>'));
  object(2, () => append('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  object(3, () => append('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Award 4 0 R >> >> /Contents 5 0 R >>'));
  object(4, () => {
    append(`<< /Type /XObject /Subtype /Image /Width 1500 /Height 1060 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    append(jpeg);
    append('\nendstream');
  });
  const commands = 'q 842 0 0 595 0 0 cm /Award Do Q\n';
  object(5, () => append(`<< /Length ${commands.length} >>\nstream\n${commands}endstream`));
  const xref = length;
  append('xref\n0 6\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) append(`${String(offset).padStart(10, '0')} 00000 n \n`);
  append(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}

for (const digit of digits) {
  const button = cell('button', '', digit);
  button.addEventListener('click', () => edit(digit));
  $('pad').append(button);
}
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$('help').addEventListener('click', () => $('tutorial').showModal());
$('reveal').addEventListener('click', () => renderDemo($('reveal').getAttribute('aria-pressed') !== 'true'));
$('sound').addEventListener('click', () => { data.sound = !data.sound; beep(); save(); render(); });
$('clear').addEventListener('click', () => edit('clear'));
$('undo').addEventListener('click', () => edit('delete'));
$('submit').addEventListener('click', submit);
$('next').addEventListener('click', () => {
  $('results').close();
  if (data.mode === 'daily') selectMode('classic');
  else {
    startRound();
    notice = '';
    save();
    render();
  }
});
$('player').addEventListener('change', () => { data.player = playerName(); save(); drawCertificate(); });
$('add-player').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('new-player');
  const name = input.value.trim();
  if (!name) return;
  if (!data.names.includes(name)) data.names.push(name);
  data.player = name;
  input.value = '';
  save();
  renderRoster();
  $('player').focus();
});
$('pdf').addEventListener('click', () => download(createPDF(), 'pdf'));
$('png').addEventListener('click', () => {
  const date = round.completed.slice(0, 10);
  certificate.toBlob(blob => download(blob, 'png', date));
});
document.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (event.target.closest('input,select,textarea,[contenteditable]')) return;
  if (digits.includes(Number(event.key))) edit(Number(event.key));
  else if (event.key === 'Backspace') edit('delete');
  else if (event.key === 'Enter' && !event.target.closest('button,a')) submit();
  else return;
  event.preventDefault();
});
renderDemo(false);
selectMode(Object.hasOwn(modes, data.mode) ? data.mode : 'classic');
