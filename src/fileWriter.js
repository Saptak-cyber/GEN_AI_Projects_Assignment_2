// ─────────────────────────────────────────────
// src/fileWriter.js — File system operations for output
// ─────────────────────────────────────────────

import fs from "node:fs";
import path from "node:path";
import prettier from "prettier";
import { logAction, logSuccess, logError } from "./logger.js";

const OUTPUT_DIR = path.resolve("output");

/**
 * Ensure the output directory exists.
 */
export function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    logAction(`Created output directory: ${OUTPUT_DIR}`);
  }
}

/**
 * Write an HTML file with optional prettier formatting.
 * @param {string} filename
 * @param {string} content
 */
export async function writeHTML(filename, content) {
  ensureOutputDir();
  const filePath = path.join(OUTPUT_DIR, filename);

  try {
    const formatted = await prettier.format(content, {
      parser: "html",
      printWidth: 120,
      tabWidth: 2,
    });
    fs.writeFileSync(filePath, formatted, "utf-8");
  } catch {
    // If prettier fails, write raw content
    fs.writeFileSync(filePath, content, "utf-8");
  }

  logSuccess(`Written: ${filePath}`);
  return filePath;
}

/**
 * Write a CSS file with optional prettier formatting.
 * @param {string} filename
 * @param {string} content
 */
export async function writeCSS(filename, content) {
  ensureOutputDir();
  const filePath = path.join(OUTPUT_DIR, filename);

  try {
    const formatted = await prettier.format(content, {
      parser: "css",
      printWidth: 100,
      tabWidth: 2,
    });
    fs.writeFileSync(filePath, formatted, "utf-8");
  } catch {
    fs.writeFileSync(filePath, content, "utf-8");
  }

  logSuccess(`Written: ${filePath}`);
  return filePath;
}

/**
 * Write a JavaScript file with optional prettier formatting.
 * @param {string} filename
 * @param {string} content
 */
export async function writeJS(filename, content) {
  ensureOutputDir();
  const filePath = path.join(OUTPUT_DIR, filename);

  try {
    const formatted = await prettier.format(content, {
      parser: "babel",
      printWidth: 100,
      tabWidth: 2,
      semi: true,
    });
    fs.writeFileSync(filePath, formatted, "utf-8");
  } catch {
    fs.writeFileSync(filePath, content, "utf-8");
  }

  logSuccess(`Written: ${filePath}`);
  return filePath;
}

/**
 * Get the absolute path to a file in the output directory.
 */
export function getOutputPath(filename) {
  return path.join(OUTPUT_DIR, filename);
}
