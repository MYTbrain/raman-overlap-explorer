import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
const ignoredDirectories = new Set([".git", "dist", "node_modules"]);
const textExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".json",
  ".jsonc",
  ".jsx",
  ".md",
  ".patch",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);
const extensionlessTextFiles = new Set([".gitignore", ".node-version"]);

function repositoryTextFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return ignoredDirectories.has(entry.name)
        ? []
        : repositoryTextFiles(join(directory, entry.name));
    }
    if (!entry.isFile()) return [];
    return textExtensions.has(extname(entry.name)) ||
      extensionlessTextFiles.has(entry.name)
      ? [join(directory, entry.name)]
      : [];
  });
}

function escaped(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const neutralVocabularyRules = [
  new RegExp(`\\b${String.fromCharCode(65, 80, 84)}\\b`, "i"),
  new RegExp(escaped(["atom", " probe"].join("")), "i"),
  new RegExp(escaped(["mass", " spectrum"].join("")), "i"),
  new RegExp(escaped(["mass-to", "-charge"].join("")), "i"),
  new RegExp(escaped(["m", "/", "z"].join("")), "i"),
  new RegExp(escaped(["ion", " ranging"].join("")), "i"),
  new RegExp(escaped(`${String.fromCharCode(80, 79, 83)} parsing`), "i"),
  new RegExp(escaped(["charge-state", " analysis"].join("")), "i"),
];

describe("neutral product vocabulary", () => {
  it("keeps repository-owned text within the vocabulary policy", () => {
    const violations: string[] = [];

    for (const filePath of repositoryTextFiles(repositoryRoot)) {
      const repositoryPath = relative(repositoryRoot, filePath).replaceAll(
        "\\",
        "/",
      );
      const rawText = readFileSync(filePath, "utf8");
      const searchableText =
        repositoryPath === "pnpm-lock.yaml"
          ? rawText
              .split(/\r?\n/)
              .filter((line) => !/\bintegrity:/.test(line))
              .join("\n")
          : rawText;

      neutralVocabularyRules.forEach((rule, ruleIndex) => {
        if (rule.test(searchableText))
          violations.push(`${repositoryPath}: rule ${ruleIndex + 1}`);
      });
    }

    expect(violations).toEqual([]);
  });
});
