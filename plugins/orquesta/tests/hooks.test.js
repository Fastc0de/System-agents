"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

delete process.env.CLAUDE_PROJECT_DIR;

const PLUGIN = path.join(__dirname, "..");
const HOOKS = path.join(PLUGIN, "hooks", "scripts");
const guardia = require(path.join(HOOKS, "guardia"));
const diagramasHook = require(path.join(HOOKS, "diagramas"));
const disenoHook = require(path.join(HOOKS, "diseno"));
const inicio = require(path.join(HOOKS, "inicio"));
const registro = require(path.join(PLUGIN, "skills", "pruebas", "scripts", "lib", "registro"));

function project(files = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "orquesta-proj-"));
  for (const [rel, content] of Object.entries(files)) {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof content === "string" ? content : JSON.stringify(content, null, 2));
  }
  return root;
}

const ME = "orquesta:orquestador";
const W = (root, file, extra = {}, agent = ME) => guardia.decide({ agent_type: agent, tool_name: "Write", cwd: root, tool_input: { file_path: path.join(root, file), content: "x", ...extra } });
const B = (root, command, agent = ME) => guardia.decide({ agent_type: agent, tool_name: "Bash", cwd: root, tool_input: { command } });
const R = (root, file, extra = {}, agent = ME) => guardia.decide({ agent_type: agent, tool_name: "Read", cwd: root, tool_input: { file_path: path.join(root, file), ...extra } });

// ---------------------------------------------------------------- guard

test("guard ignores other agents and the plain main thread", () => {
  const root = project();
  assert.equal(W(root, "docs/diseno/tokens.css", {}, null), null);
  assert.equal(W(root, "docs/diseno/tokens.css", {}, "general-purpose"), null);
  assert.equal(B(root, "git push --force", "otro-plugin:orquestador"), null);
});

test("there are no subagents: every specialty is a skill", () => {
  for (const target of ["orquesta:builder-frontend", "general-purpose", "Explore", undefined]) {
    const reason = guardia.decide({ agent_type: ME, tool_name: "Agent", cwd: "/", tool_input: { subagent_type: target, prompt: "x" } });
    assert.match(reason, /un solo agente/, String(target));
    assert.match(reason, /orquesta:construir-frontend/);
  }
  assert.match(guardia.decide({ agent_type: "orquestador", tool_name: "Task", cwd: "/", tool_input: {} }), /un solo agente/);
});

test("the agent builds: it writes product, design, technical, code and tests", () => {
  const root = project();
  for (const file of ["docs/producto/1-idea.md", "docs/diseno/tokens.json", "docs/tecnico/contrato-api.md", "docs/project-memory/status.md", "docs/pruebas/registro-de-fallos.md", "src/app/page.tsx", "src/server/sesiones/verificar.ts", "tests/regresion/FALLO-001.spec.ts", "package.json"]) {
    assert.equal(W(root, file), null, file);
  }
  assert.equal(W(root, path.relative(root, path.join(os.tmpdir(), "captura.png"))), null);
  const outside = guardia.decide({ agent_type: ME, tool_name: "Write", cwd: root, tool_input: { file_path: "/opt/orquesta-fuera.txt", content: "x" } });
  assert.match(outside, /dentro del proyecto/);
});

test("tokens.css is generated, never written by hand", () => {
  const root = project();
  assert.match(W(root, "docs/diseno/tokens.css"), /tokens\.json/);
  assert.match(B(root, "echo x > docs/diseno/tokens.css"), /tokens\.json/);
  assert.equal(W(root, "src/app/tokens.css"), null, "the frontend copy is a normal file");
});

test("tests are never skipped or focused", () => {
  const root = project();
  assert.match(W(root, "src/server/a.test.ts", { content: "test.skip('a', () => {})" }), /no se saltan/);
  assert.match(W(root, "tests/aceptacion/a.spec.ts", { content: "test.only('a', () => {})" }), /no se saltan/);
  const edit = guardia.decide({ agent_type: ME, tool_name: "Edit", cwd: root, tool_input: { file_path: path.join(root, "tests/e2e/a.spec.ts"), old_string: "test(", new_string: "xit(" } });
  assert.match(edit, /no se saltan/);
  assert.equal(W(root, "src/server/a.test.ts", { content: "test('a', () => {})" }), null);
  assert.equal(W(root, "src/server/a.ts", { content: "const skip = x.skip('a')" }), null, "only test files are checked");
});

test("reading is purposeful and never touches secrets", () => {
  const big = "x".repeat(70 * 1024);
  const root = project({ "src/grande.js": big, "src/chico.js": "ok", "package-lock.json": "{}", ".env": "SECRET=1", ".env.example": "SECRET=" });
  assert.equal(R(root, "src/chico.js"), null);
  assert.match(R(root, "src/grande.js"), /offset y limit/);
  assert.equal(R(root, "src/grande.js", { offset: 1, limit: 200 }), null);
  assert.match(R(root, "package-lock.json"), /voluminoso/);
  assert.match(R(root, "node_modules/x/index.js"), /voluminoso/);
  assert.match(R(root, ".env"), /secretos/);
  assert.match(R(root, "certs/server.key"), /secretos/);
  assert.equal(R(root, ".env.example"), null);
  assert.match(B(root, "cat .env"), /secretos/);
  assert.match(B(root, "grep DATABASE .env.local"), /secretos/);
  assert.equal(B(root, "cp .env.example .env"), null);
});

test("bash: everyday work is allowed, destructive git is not", () => {
  const root = project({ "src/a.js": "x" });
  const diagrams = path.join(PLUGIN, "skills", "producto", "scripts", "diagramas.js");
  for (const ok of ["npm install zod", "npx vitest run --project backend", "npm test 2>&1 | tail -40", "git status", "git diff", "git log -p -3", "git add -A", 'git commit -m "WP-001: esqueleto"', "git switch -c fase-1-reservas", "git switch main", "git checkout -b fase-2", "git checkout main", 'git merge --no-ff fase-1-reservas -m "Fase 1: Ya se puede reservar"', "git push", "git push -u origin fase-1", "git restore --staged src/a.js", "git branch -d fase-1", "git stash", "git stash pop", "git reset HEAD~1 --soft", `node "${diagrams}" todo .`, "npm test && git status"]) {
    assert.equal(B(root, ok), null, ok);
  }
  for (const bad of ["git push --force", "git push -f origin main", "git push origin +main", "git push origin --delete fase-1", "git reset --hard", "git reset --hard HEAD~1", "git clean -fd", "git checkout -- src/a.js", "git checkout .", "git checkout src/a.js", "git restore src/a.js", "git switch --discard-changes main", "git branch -D fase-1", "git stash drop", "git commit --amend", "git commit --no-verify -m x", "git rebase main", "npm test && git reset --hard", "git -C . push --force"]) {
    assert.ok(B(root, bad), bad);
  }
});

test("guard script blocks with exit 2 and allows with exit 0", () => {
  const root = project();
  const run = (input) => spawnSync(process.execPath, [path.join(HOOKS, "guardia.js")], { input: JSON.stringify(input), encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: "" } });
  const blocked = run({ agent_type: ME, tool_name: "Write", cwd: root, tool_input: { file_path: path.join(root, "docs/diseno/tokens.css"), content: "x" } });
  assert.equal(blocked.status, 2);
  assert.match(blocked.stderr, /orquesta:/);
  assert.equal(run({ agent_type: ME, tool_name: "Write", cwd: root, tool_input: { file_path: path.join(root, "src/a.js"), content: "x" } }).status, 0);
  const garbage = spawnSync(process.execPath, [path.join(HOOKS, "guardia.js")], { input: "no json", encoding: "utf8" });
  assert.equal(garbage.status, 0);
});

const LEDGER = `# Registro de fallos

## FALLO-001 · FUN-02 Reservar una cita · mayor · verificado

Qué se esperaba: solo una persona consigue la hora.
Qué pasó: las dos recibieron confirmación.
Cómo reproducirlo: dos navegadores a la vez.

- Detectado: 2026-10-20 · fase 1 · casos límite
- Prueba: \`tests/regresion/FALLO-001-doble-reserva.spec.ts\`

## FALLO-002 · FUN-02 Reservar una cita · menor · abierto

Qué se esperaba: el nombre del servicio se ve entero.
Qué pasó: se corta en móviles pequeños.
Cómo reproducirlo: pantalla de 320 px.

- Detectado: 2026-10-20 · fase 1 · experiencia
- Prueba: \`tests/regresion/FALLO-002-nombre-cortado.spec.ts\`
`;

// ---------------------------------------------------------------- render on save, session start, ledger

test("saving a flow regenerates its views or returns the errors", () => {
  const root = project({ "docs/producto/3-logica/F01-iniciar-sesion.flow.json": fs.readFileSync(path.join(__dirname, "fixtures", "F01-iniciar-sesion.flow.json"), "utf8") });
  const file = path.join(root, "docs/producto/3-logica/F01-iniciar-sesion.flow.json");
  const ok = diagramasHook.handle({ cwd: root, tool_input: { file_path: file } });
  assert.match(ok.hookSpecificOutput.additionalContext, /Vistas regeneradas/);
  assert.ok(fs.existsSync(path.join(root, "docs/producto/3-logica/F01-iniciar-sesion.excalidraw")));
  assert.ok(fs.existsSync(path.join(root, "docs/producto/3-logica/INDEX.md")));
  fs.writeFileSync(file, JSON.stringify({ id: "F01", titulo: "x", pasos: [] }));
  const bad = diagramasHook.handle({ cwd: root, tool_input: { file_path: file } });
  assert.equal(bad.decision, "block");
  assert.match(bad.reason, /no tiene pasos/);
  assert.equal(diagramasHook.handle({ cwd: root, tool_input: { file_path: path.join(root, "src/a.js") } }), null);
});

test("saving the design tokens validates them and regenerates tokens.css", () => {
  const good = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "tokens.json"), "utf8"));
  const root = project({ "docs/diseno/tokens.json": good });
  const file = path.join(root, "docs/diseno/tokens.json");
  const ok = disenoHook.handle({ cwd: root, tool_input: { file_path: file } });
  assert.match(ok.hookSpecificOutput.additionalContext, /tokens\.css regenerado/);
  assert.match(fs.readFileSync(path.join(root, "docs/diseno/tokens.css"), "utf8"), /--acento: #B5532F;/);
  assert.match(disenoHook.handle({ cwd: root, tool_input: { file_path: file } }).hookSpecificOutput.additionalContext, /ya estaba al día/);
  fs.writeFileSync(file, JSON.stringify({ ...good, color: { claro: { ...good.color.claro, texto_suave: "#B8B3A6" } } }));
  const bad = disenoHook.handle({ cwd: root, tool_input: { file_path: file } });
  assert.equal(bad.decision, "block");
  assert.match(bad.reason, /texto_suave sobre fondo/);
  assert.equal(disenoHook.handle({ cwd: root, tool_input: { file_path: path.join(root, "docs/producto/tokens.json") } }), null);
});

test("session start summarizes memory, stages, board and failures", () => {
  const root = project({
    ".git/HEAD": "ref: refs/heads/main",
    "docs/project-memory/status.md": "# Project Status\n\n## Phase\nbuilding",
    "docs/producto/estado.json": { proyecto: "Barbería Navaja", etapa: 5, etapas: { 1: "aprobada", 2: "aprobada" }, modo: "por-fases", fase_actual: 1 },
    "docs/tecnico/trabajo/PLAN.md": "# Plan\n\n| WP | Título | Especialidad | Fase | Estado |\n| --- | --- | --- | --- | --- |\n| WP-001 | Esqueleto | backend | 1 | hecho |\n| WP-002 | Login | frontend | 1 | pendiente |\n",
    "docs/pruebas/registro-de-fallos.md": LEDGER,
  });
  const text = inicio.run({ cwd: path.join(root) });
  assert.match(text, /<project-memory-status>/);
  assert.match(text, /etapa actual 5 \(implementación\)/);
  assert.match(text, /fase 1: 1 hecho, 1 pendiente/);
  assert.match(text, /FALLO-002 abierto/);
  assert.equal(inicio.run({ cwd: project({ ".git/HEAD": "x" }) }), null);
});

test("ledger parses, validates and summarizes", () => {
  const root = project({ "docs/pruebas/registro-de-fallos.md": LEDGER, "tests/regresion/FALLO-001-doble-reserva.spec.ts": "x" });
  const s = registro.summary(root);
  assert.equal(s.total, 2);
  assert.deepEqual(s.pendientes.map((p) => p.id), ["FALLO-002"]);
  assert.equal(s.zonasFragiles[0].fallos, 2);
  assert.equal(registro.nextId(root), "FALLO-003");
  const v = registro.validate(root);
  assert.equal(v.problems.length, 1);
  assert.match(v.problems[0], /FALLO-002.*no existe/);
  const broken = project({ "docs/pruebas/registro-de-fallos.md": "## FALLO-9 sin formato\n" });
  assert.match(registro.validate(broken).problems[0], /formato inválido/);
  assert.equal(registro.nextId(project()), "FALLO-001");
});
