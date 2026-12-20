"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  language: "python" | "typescript";
  code: string;
}

const TS_KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "async", "await", "if", "else",
  "for", "of", "in", "break", "export", "import", "from", "new", "throw", "true",
  "false", "null", "undefined", "type", "interface", "number", "string", "boolean",
]);

const PY_KEYWORDS = new Set([
  "def", "return", "import", "from", "for", "in", "if", "elif", "else", "not",
  "and", "or", "async", "await", "raise", "True", "False", "None", "as", "with",
  "str", "int", "float", "bool", "dict", "list",
]);

interface Token {
  text: string;
  className: string;
}

/**
 * Full-block tokenizer so multi-line template literals (`...`)
 * and Python triple-quoted strings highlight correctly across newlines.
 */
function tokenizeCode(code: string, lang: "python" | "typescript"): Token[] {
  const kw = lang === "python" ? PY_KEYWORDS : TS_KEYWORDS;
  const commentPrefix = lang === "python" ? "#" : "//";
  const tokens: Token[] = [];
  let i = 0;

  while (i < code.length) {
    const ch = code[i];

    // Comments (until newline)
    if (code.startsWith(commentPrefix, i)) {
      let j = i;
      while (j < code.length && code[j] !== "\n") j++;
      tokens.push({ text: code.slice(i, j), className: "text-zinc-500 italic" });
      i = j;
      continue;
    }

    // Python triple-quoted strings
    if (
      lang === "python" &&
      (code.startsWith('"""', i) || code.startsWith("'''", i))
    ) {
      const delim = code.slice(i, i + 3);
      let j = i + 3;
      while (j < code.length && !code.startsWith(delim, j)) {
        if (code[j] === "\\") j += 2;
        else j++;
      }
      j = Math.min(code.length, j + 3);
      tokens.push({ text: code.slice(i, j), className: "text-emerald-300" });
      i = j;
      continue;
    }

    // Strings ("...", '...', and TS multi-line `...`)
    if (ch === '"' || ch === "'" || ch === "`") {
      const allowNewline = ch === "`";
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === "\\") {
          j += 2;
          continue;
        }
        if (code[j] === ch) {
          j++;
          break;
        }
        if (!allowNewline && code[j] === "\n") break;
        j++;
      }
      tokens.push({ text: code.slice(i, j), className: "text-emerald-300" });
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z_]/.test(code[i - 1]))) {
      let j = i + 1;
      while (j < code.length && /[0-9._]/.test(code[j])) j++;
      tokens.push({ text: code.slice(i, j), className: "text-amber-300" });
      i = j;
      continue;
    }

    // Identifiers / keywords / function calls / types
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < code.length && /[A-Za-z0-9_]/.test(code[j])) j++;
      const word = code.slice(i, j);
      if (kw.has(word)) {
        tokens.push({ text: word, className: "text-purple-300 font-medium" });
      } else if (code[j] === "(") {
        tokens.push({ text: word, className: "text-sky-300" });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ text: word, className: "text-amber-200" });
      } else {
        tokens.push({ text: word, className: "text-zinc-100" });
      }
      i = j;
      continue;
    }

    // Whitespace / punctuation / newlines
    tokens.push({ text: ch, className: "text-zinc-400" });
    i++;
  }

  return tokens;
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const tokens = useMemo(() => tokenizeCode(code, language), [code, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2 text-xs">
        <span className="font-mono font-medium uppercase tracking-wider text-zinc-400">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code example"
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
        <code>
          {tokens.map((tok, idx) => (
            <span key={idx} className={tok.className}>
              {tok.text}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
