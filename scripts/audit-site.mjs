#!/usr/bin/env node
/**
 * Dependency-free static QA for the Prime Digital Services single-file site.
 * Run: node scripts/audit-site.mjs
 */
import { readFileSync } from "node:fs";
import vm from "node:vm";

const file = new URL("../index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const checkerFile = new URL("../writing-checker.html", import.meta.url);
const checkerHtml = readFileSync(checkerFile, "utf8");
const failures = [];
const report = [];

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((m) => m[1]);
const duplicates = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (duplicates.length) failures.push(`Duplicate HTML IDs: ${duplicates.join(", ")}`);
else report.push(`Unique HTML IDs: ${ids.length}`);

const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((m) => !/\bsrc\s*=/.test(m[1]));
let syntaxErrors = 0;
inlineScripts.forEach((match, index) => {
  try {
    new vm.Script(match[2], { filename: `index.html:inline-script-${index + 1}` });
  } catch (error) {
    syntaxErrors++;
    failures.push(`Inline script ${index + 1}: ${error.message}`);
  }
});
if (!syntaxErrors) report.push(`Inline JavaScript syntax: ${inlineScripts.length} blocks passed`);

const targets = new Set(ids);
const internalLinks = [...html.matchAll(/<a\b[^>]*href=["']#([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
const brokenLinks = [...new Set(internalLinks.filter((id) => !targets.has(id)))];
if (brokenLinks.length) failures.push(`Broken in-page links: ${brokenLinks.join(", ")}`);
else report.push(`In-page links: ${internalLinks.length} passed`);

const required = ["serviceGrid", "miniAppGrid", "orderForm", "pdsAuthForm", "reviewForm", "agentForm"];
const missingRequired = required.filter((id) => !targets.has(id));
if (missingRequired.length) failures.push(`Required page sections missing: ${missingRequired.join(", ")}`);
else report.push("Required service, mini-app, account, order, review and assistant sections found");

const forms = [...html.matchAll(/<form\b/gi)].length;
const buttons = [...html.matchAll(/<button\b/gi)].length;
report.push(`Forms: ${forms}; buttons: ${buttons}`);

const checkerIds = [...checkerHtml.matchAll(/\bid=["\']([^"\']+)["\']/g)].map((m) => m[1]);
const checkerDuplicates = [...new Set(checkerIds.filter((id, i) => checkerIds.indexOf(id) !== i))];
if (checkerDuplicates.length) failures.push("Writing checker duplicate IDs: " + checkerDuplicates.join(", "));
else report.push("Writing checker unique HTML IDs: " + checkerIds.length);
const checkerScripts = [...checkerHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter((m) => !/\bsrc\s*=/.test(m[1]));
let checkerSyntaxErrors = 0;
checkerScripts.forEach((match, index) => { try { new vm.Script(match[2], { filename: "writing-checker.html:inline-script-" + (index + 1) }); } catch (error) { checkerSyntaxErrors++; failures.push("Writing checker script " + (index + 1) + ": " + error.message); } });
if (!checkerSyntaxErrors) report.push("Writing checker JavaScript syntax: " + checkerScripts.length + " blocks passed");
const checkerRequired = ["sourceText", "count", "results", "checkBtn", "clearBtn", "copyBtn"];
const checkerMissing = checkerRequired.filter((id) => !checkerIds.includes(id));
if (checkerMissing.length) failures.push("Writing checker controls missing: " + checkerMissing.join(", "));
else report.push("Writing checker required controls found");
if (!html.includes('href="./writing-checker.html"')) failures.push("Homepage writing checker link missing");
else report.push("Homepage writing checker link found");

if (checkerScripts.length === 1 && checkerSyntaxErrors === 0) {
  const elements = new Map();
  class MockElement {
    constructor(id) { this.id = id; this.value = ""; this.textContent = ""; this.innerHTML = ""; this.handlers = {}; }
    addEventListener(type, callback) { this.handlers[type] = callback; }
    focus() {}
  }
  for (const id of checkerRequired) elements.set(id, new MockElement(id));
  let copiedText = null;
  const sandbox = {
    document: { getElementById: (id) => elements.get(id) || null },
    navigator: { clipboard: { writeText: async (value) => { copiedText = value; } } },
    setTimeout: (fn) => { fn(); },
    console
  };
  try {
    vm.runInNewContext(checkerScripts[0][2], sandbox, { timeout: 1000 });
    const input = elements.get("sourceText");
    input.value = "teh teh  test , i";
    input.handlers.input();
    if (!elements.get("count").textContent.startsWith(String(input.value.length))) throw new Error("Character count did not update");
    elements.get("checkBtn").handlers.click();
    const output = elements.get("results").innerHTML;
    if (!output.includes("Possible spelling / phrase") || !output.includes("Repeated word") || !output.includes("Extra spaces")) throw new Error("Expected spelling, repeated-word, and spacing suggestions were not rendered");
    const fixMatch = output.match(/<article class="issue"><strong>Possible spelling \/ phrase<\/strong>[\s\S]*?data-fix="(\d+)"/);
    if (!fixMatch) throw new Error("No applicable correction button was rendered");
    elements.get("results").handlers.click({ target: { closest: () => ({ dataset: { fix: fixMatch[1] } }) } });
    if (!input.value.includes("the the")) throw new Error("Applying the spelling suggestion did not update the input");
    elements.get("copyBtn").handlers.click();
    await Promise.resolve();
    if (copiedText !== input.value) throw new Error("Copy action did not send the current text to clipboard");
    elements.get("clearBtn").handlers.click();
    if (input.value !== "") throw new Error("Clear action did not empty the input");
    report.push("Writing checker interaction smoke test: count, checks, apply fix, copy and clear passed");
  } catch (error) {
    failures.push("Writing checker interaction smoke test: " + error.message);
  }
}
for (const line of report) console.log(`PASS  ${line}`);
for (const line of failures) console.error(`FAIL  ${line}`);
if (failures.length) process.exitCode = 1;
