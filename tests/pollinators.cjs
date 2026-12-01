/* Run with Playwright installed and a static server serving site/. */
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { chromium, devices } = require("playwright");
const base = process.env.MY_TEACHER_TEST_URL || "http://localhost:3000/my-teacher/";
const lesson = "lessons/MT-2-SCI-002.html";

async function check(browser, mode, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  const external = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error" && !message.location().url.endsWith("/favicon.ico")) errors.push(message.text()); });
  page.on("request", request => {
    if (request.url().startsWith("http") && new URL(request.url()).origin !== new URL(base).origin) external.push(request.url());
  });
  await context.addInitScript(() => {
    if (!sessionStorage.getItem("test-seeded")) {
      localStorage.setItem("my-teacher-passport-v1", JSON.stringify({ schemaVersion: 1, mastered: ["MT-K-MATH-001"] }));
      sessionStorage.setItem("test-seeded", "true");
    }
  });
  const element = selector => page.locator(selector);
  const activate = selector => options.hasTouch ? element(selector).tap() : element(selector).click();
  const contains = async (selector, text) => assert.match(await element(selector).innerText(), text);

  await page.goto(base);
  await page.getByRole("button", { name: "Grade 2", exact: true }).click();
  await page.getByRole("button", { name: "Science", exact: true }).click();
  await page.getByRole("link", { name: "Open preview" }).click();
  assert.ok(page.url().endsWith(lesson));
  assert.ok(await element("header img").evaluate(img => img.complete && img.naturalWidth > 0));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(await element("nav a").count(), 9);
  await activate("#discover details:first-of-type summary");
  await activate("#discover details:nth-of-type(2) summary");
  await activate('[data-part="anther"]');
  await contains("#part-detail", /makes pollen/);
  await activate('[data-part="stigma"]');
  await contains("#part-detail", /may land/);
  await activate("#observe details:first-of-type summary");
  await activate("#observe details:nth-of-type(2) summary");
  await activate("#challenge summary");
  await activate('[data-garden="single"]');
  await contains("#garden-feedback", /later/);
  await activate('[data-garden="mixed"]');
  await contains("#garden-feedback", /Different bloom times/);

  const chooseQuiz = async values => {
    for (const [index, answer] of values.entries()) await element(`[name=q${index}][value="${answer}"]`).check();
    await activate("#mastery button");
  };
  await chooseQuiz([1, 0, 2, 0]);
  await contains("#mastery-status", /Finish the smooth and textured/);
  assert.ok(await element("#certificate").isDisabled());
  const scenarios = [["smooth", 1, 1, 1], ["smooth", 2, 2, 1], ["textured", 1, 3, 2], ["textured", 2, 6, 3]];
  const tokenTotal = async () => assert.equal(await element(".board ol li").count(), 6);
  for (const [pad, touches, picked, delivered] of scenarios) {
    await element("[name=pad]").selectOption(pad);
    await element("[name=contacts]").selectOption(String(touches));
    await element("[name=prediction]").selectOption(String(delivered));
    await activate("#setup button");
    assert.ok(await element("#deliver").isDisabled());
    for (let i = 0; i < touches; i++) {
      if (options.hasTouch) await activate("#pickup");
      else await element("#move-carrier").dragTo(element('[data-drop="pickup"]'));
      await tokenTotal();
    }
    assert.equal(await element("#carrier li").count(), picked);
    if (options.hasTouch) await activate("#deliver");
    else await element("#move-carrier").dragTo(element('[data-drop="deliver"]'));
    assert.equal(await element("#receiver li").count(), delivered);
    assert.ok(await element("#deliver").isDisabled());
    await activate("#undo");
    assert.equal(await element("#receiver li").count(), 0);
    await activate("#deliver");
    await tokenTotal();
  }
  assert.equal(await element("#trials tr").count(), 4);
  await contains("#comparison", /smooth delivered 1 and textured delivered 2.*smooth delivered 1 and textured delivered 3/);
  await contains("#mission", /You delivered/);
  await activate("#reset");
  assert.equal(await element("#donor li").count(), 6);
  assert.equal(await element("#trials tr").count(), 4);

  for (const [name, value] of Object.entries({ transfer: "seed", evidence: "textured", fair: "pad", limits: "model" })) {
    await element(`[name="${name}"][value="${value}"]`).check();
  }
  await activate("#knowledge button");
  await contains("#knowledge-status", /Follow the pollen/);
  await element('[name="transfer"][value="pollen"]').check();
  await activate("#knowledge button");
  await contains("#knowledge-status", /compare two designs fairly/);

  await context.setOffline(true);
  assert.equal(await element("#prompt-lab input, #prompt-lab textarea, #prompt-lab [contenteditable]").count(), 0);
  assert.ok(await element("#submit-prompt").isDisabled());
  const promptCases = [["butterfly", /butterfly may/, 0], ["bee", /hairs/, 1], ["garden", /spring, summer and fall/, 2]];
  for (const [id, wording, match] of promptCases) {
    if (options.hasTouch) await activate(`[data-prompt="${id}"]`);
    else {
      await element(`[data-prompt="${id}"]`).focus();
      await page.keyboard.press("Enter");
    }
    assert.equal(await element("#selected-prompt").innerText(), await element(`[data-prompt="${id}"]`).innerText());
    if (options.hasTouch) await activate("#submit-prompt");
    else {
      await element("#submit-prompt").focus();
      await page.keyboard.press("Space");
    }
    await element("#prompt-result").waitFor({ state: "visible" });
    await contains("#prompt-answer", wording);
    await activate(`#match-options button:nth-child(${(match + 1) % 3 + 1})`);
    await contains("#match-feedback", /Read the prompt/);
    await activate(`#match-options button:nth-child(${match + 1})`);
    await contains("#match-feedback", /It matches/);
  }
  await context.setOffline(false);
  await contains("#progress", /Garden plan: ready. Practice: complete. Prompt match: complete/);

  await chooseQuiz([0, 0, 2, 0]);
  await contains("#mastery-status", /3 of 4/);
  assert.ok(await element("#retry-mastery").isDisabled());
  await activate('[data-remediation="anther"]');
  await contains("#extra-feedback", /where this grain starts/);
  await activate('[data-remediation="stigma"]');
  await activate("#retry-mastery");
  await chooseQuiz([1, 2, 0, 1]);
  await contains("#badge", /Achievement earned/);
  const download = async selector => {
    const pending = page.waitForEvent("download");
    await activate(selector);
    return pending;
  };
  assert.equal((await download("#certificate")).suggestedFilename(), "little-pollinator-engineer.svg");
  const file = await (await download("#export-passport")).path();
  assert.deepEqual(JSON.parse(await readFile(file, "utf8")).mastered, ["MT-K-MATH-001", "MT-2-SCI-002"]);
  await Promise.all([page.waitForNavigation(), activate("#replay")]);
  await contains("#badge", /Achievement earned/);
  assert.equal(await element("#trials tr").count(), 0);
  page.once("dialog", dialog => dialog.dismiss());
  await activate("#reset-passport");
  await contains("#badge", /Achievement earned/);
  page.once("dialog", dialog => dialog.accept());
  await activate("#reset-passport");
  assert.ok(await element("#certificate").isDisabled());
  const chooser = page.waitForEvent("filechooser");
  await activate("#import-passport");
  await (await chooser).setFiles(file);
  await page.getByText("Passport imported.", { exact: true }).waitFor();
  await contains("#badge", /Achievement earned/);
  await element("#passport-file").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await page.getByText("Choose a valid My Teacher Passport file.", { exact: true }).waitFor();
  await contains("#passport-status", /Choose a valid/);

  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(mode + " passed");
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium", args: ["--no-sandbox"] });
  try {
    await check(browser, "Desktop Chromium mouse/keyboard", { viewport: { width: 1440, height: 900 } });
    await check(browser, "Mobile Chromium emulated touch/reduced motion", { ...devices["Pixel 7"], reducedMotion: "reduce" });
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
