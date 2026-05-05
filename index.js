#!/usr/bin/env node
// ─────────────────────────────────────────────
// index.js — Clonify CLI Entry Point
// A conversational AI agent for cloning any website
// ─────────────────────────────────────────────

import readline from "node:readline";
import fs from "node:fs";
import { initLLM } from "./src/llm.js";
import { runAgent, improveSection } from "./src/agent.js";
import {
  printBanner,
  logThinking,
  logAction,
  logSuccess,
  logError,
  logInfo,
  logSeparator,
  colors,
} from "./src/logger.js";
import { getOutputPath, writeHTML } from "./src/fileWriter.js";
import open from "open";

// ── Initialize ──
printBanner();
initLLM();

// ── State ──
let lastGeneratedPath = null;

// ── Readline interface ──
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: colors.brand("  🤖 clonify > "),
});

// ── Welcome message ──
console.log(
  colors.info("  Welcome! I'm your AI website cloning agent.")
);
console.log(
  colors.info("  Give me a URL and I'll scrape + clone it, or describe what to build.\n")
);
console.log(colors.dim("  Examples:"));
console.log(
  colors.dim("    clone https://www.scaler.com    → Scrape & clone Scaler")
);
console.log(
  colors.dim("    clone https://stripe.com        → Scrape & clone Stripe")
);
console.log(
  colors.dim("    build a portfolio website       → Generate from description")
);
console.log(colors.dim(""));
console.log(colors.dim("  Commands:"));
console.log(
  colors.dim("    improve <section> → Re-improve a section (e.g., improve hero)")
);
console.log(
  colors.dim("    open             → Re-open the last generated site")
);
console.log(
  colors.dim("    help             → Show available commands")
);
console.log(colors.dim("    exit             → Quit Clonify\n"));

rl.prompt();

// ── Handle input ──
rl.on("line", async (line) => {
  const input = line.trim();

  if (!input) {
    rl.prompt();
    return;
  }

  const lower = input.toLowerCase();

  // ── Exit ──
  if (lower === "exit" || lower === "quit" || lower === "q") {
    logInfo("Goodbye! 👋");
    process.exit(0);
  }

  // ── Help ──
  if (lower === "help") {
    showHelp();
    rl.prompt();
    return;
  }

  // ── Open in browser ──
  if (lower === "open") {
    if (lastGeneratedPath && fs.existsSync(lastGeneratedPath)) {
      logAction("Opening in browser...");
      await open(lastGeneratedPath);
      logSuccess("Opened in browser!");
    } else {
      logError("No generated site found. Run a clone command first.");
    }
    rl.prompt();
    return;
  }

  // ── Improve a section ──
  if (lower.startsWith("improve ")) {
    const sectionName = lower.replace("improve ", "").trim();
    if (!lastGeneratedPath || !fs.existsSync(lastGeneratedPath)) {
      logError("No generated site found. Run a clone command first.");
      rl.prompt();
      return;
    }

    const currentHTML = fs.readFileSync(lastGeneratedPath, "utf-8");
    const improved = await improveSection(sectionName, currentHTML);
    if (improved) {
      logInfo("Section improved! Run 'open' to see changes.");
    }
    rl.prompt();
    return;
  }

  // ── Regenerate shorthand ──
  if (lower.startsWith("regenerate ")) {
    logInfo("Use 'improve <section>' to regenerate a section.");
    rl.prompt();
    return;
  }

  // ── Default: treat as a generation instruction ──
  try {
    const htmlPath = await runAgent(input);
    lastGeneratedPath = htmlPath;

    logSeparator();
    logAction("Opening generated website in browser...");
    await open(htmlPath);
    logSuccess("Website opened in browser! 🚀");
    logInfo("Type 'improve <section>' to refine, or enter a new instruction.");
  } catch (err) {
    logError(`Agent failed: ${err.message}`);
  }

  logSeparator();
  rl.prompt();
});

rl.on("close", () => {
  logInfo("\nGoodbye! 👋");
  process.exit(0);
});

// ── Help text ──
function showHelp() {
  logSeparator();
  console.log(colors.brand.bold("  📖 Clonify — Available Commands\n"));
  console.log(
    colors.info("  <url>                → Scrape & clone any website")
  );
  console.log(
    colors.info("  clone <url>          → Scrape & clone a specific URL")
  );
  console.log(
    colors.info("  <description>        → Build a website from description")
  );
  console.log(
    colors.info("  improve <section>    → Re-improve a specific section")
  );
  console.log(
    colors.info("  open                 → Open last generated site in browser")
  );
  console.log(colors.info("  help                 → Show this help menu"));
  console.log(colors.info("  exit                 → Quit Clonify"));
  logSeparator();
}
