#!/usr/bin/env node
"use strict";
// PreToolUse guard for the orquesta agent (the only agent of the system).
//
// orquesta works with one agent and skills, so the guard no longer splits
// zones between roles. It keeps the rules that protect the person's project
// whatever skill is running:
//   - no subagents: every specialty is a skill;
//   - docs/diseno/tokens.css is generated, never written by hand;
//   - tests are never skipped or focused;
//   - no destructive git;
//   - no secrets read, and reading stays purposeful.
//
// Acts only on our agent (identified by agent_type). Every other call is
// allowed untouched. Exit 0 = allow. Exit 2 = block, with the reason on
// stderr, which Claude receives. An unexpected error allows the call, so a
// broken guard never blocks work.

const fs = require("fs");
const path = require("path");
const c = require("./lib/comun");

const SKILLS = "orquesta:construir-frontend, orquesta:construir-backend, orquesta:tecnico, orquesta:diseno, orquesta:explorar, orquesta:memoria (y, si la persona lo pide, orquesta:revisar u orquesta:pruebas)";

// Bulky or generated files that never belong in the conversation.
const BULKY = [
  /(^|\/)(node_modules|\.git|dist|build|out|\.next|\.nuxt|\.svelte-kit|coverage|\.turbo|\.cache|vendor|target|__pycache__|\.venv|venv)\//,
  /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb|Cargo\.lock|poetry\.lock|composer\.lock|Gemfile\.lock)$/,
  /\.(log|min\.js|min\.css|map)$/,
];
const READ_SIZE_LIMIT = 60 * 1024;
const READ_LINE_LIMIT = 400;

// Commands that print a file's contents.
const READERS = ["cat", "less", "more", "head", "tail", "bat", "nl", "strings", "xxd", "od", "base64"];

// ---------------------------------------------------------------- writes

function checkWrite(input, root) {
  const args = input.tool_input || {};
  const target = args.file_path || args.notebook_path;
  if (typeof target !== "string") return "falta la ruta del archivo.";

  const rel = c.relPath(target, root);
  if (rel === null) {
    if (c.inTmp(target)) return null;
    return "solo se escribe dentro del proyecto (o en la carpeta temporal del sistema).";
  }
  if (c.under(rel, c.ZONES.tokensCss)) return "docs/diseno/tokens.css se genera solo desde docs/diseno/tokens.json: cambia tokens.json.";

  if (c.isTestFile(rel)) {
    const content = [args.content, args.new_string, ...(Array.isArray(args.edits) ? args.edits.map((e) => e && e.new_string) : [])].filter((x) => typeof x === "string").join("\n");
    if (c.SKIP_MARKERS.test(content)) {
      return "no se saltan ni se aíslan pruebas (.skip, .only, xit, @pytest.mark.skip…). Una prueba que falla se arregla o se reporta; una prueba se retira solo cuando la spec cambió, y queda anotado en el registro de fallos.";
    }
  }
  return null;
}

// ---------------------------------------------------------------- reads

function checkRead(input, root) {
  const args = input.tool_input || {};
  const file = args.file_path;
  if (typeof file !== "string") return null;
  if (c.isSecretFile(file)) return "no se leen archivos de secretos (.env, .env.*, *.pem, *.key); usa .env.example.";

  const rel = c.relPath(file, root) || c.toPosix(file);
  if (BULKY.some((re) => re.test(rel))) {
    return `${rel} es un archivo generado o voluminoso. Lee con propósito: busca con Grep lo que necesitas o lee el archivo fuente.`;
  }
  let size = 0;
  try {
    size = fs.statSync(path.resolve(root, file)).size;
  } catch (err) {
    return null;
  }
  const limit = Number(args.limit) || 0;
  if (size > READ_SIZE_LIMIT && (!limit || limit > READ_LINE_LIMIT)) {
    return `${rel} pesa ${Math.round(size / 1024)} KB. Lee solo la parte que necesitas (offset y limit de hasta ${READ_LINE_LIMIT} líneas) o busca con Grep.`;
  }
  return null;
}

// ---------------------------------------------------------------- bash

const has = (args, re) => args.some((a) => re.test(a));

// Returns why a git subcommand would destroy work or rewrite history, or null.
function destructiveGit(sub, args, root) {
  const flags = args.filter((a) => a.startsWith("-"));
  switch (sub) {
    case "push":
      if (has(args, /^(-f|--force.*|--delete|-d|--mirror|--prune)$/) || args.some((a) => a.startsWith("+"))) return "solo push normal: nunca forzado ni borrando ramas. Publica solo cuando la persona lo pida.";
      return null;
    case "reset":
      if (has(flags, /^--(hard|merge|keep)$/)) return "`git reset --hard` descarta trabajo. Para deshacer, haz un commit nuevo que lo revierta (`git revert`).";
      return null;
    case "clean":
      if (has(flags, /^(--force|-[a-zA-Z]*f[a-zA-Z]*)$/)) return "`git clean -f` borra archivos sin vuelta atrás.";
      return null;
    case "checkout":
      if (has(flags, /^(-f|--force)$/)) return "no se descartan cambios al cambiar de rama.";
      if (args.includes("--") || args.includes(".")) return "`git checkout -- <archivo>` descarta cambios; usa `git switch <rama>` para cambiar de rama.";
      if (!flags.includes("-b") && !flags.includes("-B") && args.some((a) => !a.startsWith("-") && fs.existsSync(path.join(root, a)) && fs.statSync(path.join(root, a)).isFile())) {
        return "`git checkout <archivo>` descarta cambios; usa `git switch <rama>` para cambiar de rama.";
      }
      return null;
    case "restore":
      if (!flags.includes("--staged") || flags.includes("--worktree") || flags.includes("-W")) return "`git restore` descarta cambios de la carpeta de trabajo; solo se permite `git restore --staged`.";
      return null;
    case "switch":
      if (has(flags, /^(-f|--force|--discard-changes)$/)) return "no se descartan cambios al cambiar de rama.";
      return null;
    case "branch":
      if (has(flags, /^(-D|-f|--force)$/) || (flags.includes("--delete") && flags.includes("--force"))) return "no se borran ni se fuerzan ramas; `git branch -d` borra solo ramas ya integradas.";
      return null;
    case "stash":
      if (["drop", "clear"].includes(args[0])) return "no se descarta trabajo guardado con stash.";
      return null;
    case "commit":
      if (has(flags, /^(--amend|--no-verify|-n|--fixup.*|--squash.*)$/)) return "un commit nuevo por paso: sin --amend, --fixup ni --no-verify.";
      return null;
    case "rebase":
    case "filter-branch":
    case "filter-repo":
      return `\`git ${sub}\` reescribe la historia; integra con \`git merge --no-ff\`.`;
    default:
      return null;
  }
}

function checkBash(command, root) {
  for (const { sub, args } of c.gitSubcommands(command)) {
    const reason = destructiveGit(sub, args, root);
    if (reason) return reason;
  }
  for (const target of c.writeTargets(command)) {
    const rel = c.relPath(target, root);
    if (rel !== null && c.under(rel, c.ZONES.tokensCss)) return "docs/diseno/tokens.css se genera solo desde docs/diseno/tokens.json: cambia tokens.json.";
  }
  for (const seg of c.segments(command)) {
    const w = c.words(seg);
    const i = w.findIndex((x) => !/^[A-Z_][A-Z0-9_]*=/.test(x) && x !== "sudo" && x !== "env");
    const cmd = i >= 0 ? w[i].split("/").pop() : "";
    if ((READERS.includes(cmd) || cmd === "grep" || cmd === "rg" || cmd === "awk" || cmd === "sed") && w.slice(i + 1).some((a) => !a.startsWith("-") && c.isSecretFile(a))) {
      return "no se leen archivos de secretos (.env, .env.*, *.pem, *.key); usa .env.example.";
    }
  }
  return null;
}

// ---------------------------------------------------------------- decision

function decide(input) {
  const role = c.roleOf(input.agent_type);
  if (!role) return null;
  const tool = input.tool_name;
  const root = c.projectRoot(input);

  if (tool === "Agent" || tool === "Task") return `orquesta trabaja con un solo agente: no lances subagentes. Carga la skill que corresponde y hazlo tú: ${SKILLS}.`;
  if (tool === "Write" || tool === "Edit" || tool === "MultiEdit" || tool === "NotebookEdit") return checkWrite(input, root);
  if (tool === "Read") return checkRead(input, root);
  if (tool === "Bash") {
    const command = (input.tool_input || {}).command;
    if (typeof command !== "string") return "falta el comando.";
    return checkBash(command, root);
  }
  return null;
}

if (require.main === module) {
  c.readInput().then((input) => {
    if (!input) return c.allow();
    let reason = null;
    try {
      reason = decide(input);
    } catch (err) {
      return c.allow();
    }
    return reason ? c.deny(reason) : c.allow();
  });
}

module.exports = { decide };
