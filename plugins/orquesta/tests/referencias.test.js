"use strict";
// The examples in the reference guides are what agents copy: keep them valid.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const PLUGIN = path.join(__dirname, "..");
const flujos = require(path.join(PLUGIN, "skills", "producto", "scripts", "lib", "flujos"));
const visuales = require(path.join(PLUGIN, "skills", "producto", "scripts", "lib", "visuales"));
const registro = require(path.join(PLUGIN, "skills", "pruebas", "scripts", "lib", "registro"));
const tokens = require(path.join(PLUGIN, "skills", "diseno", "scripts", "lib", "tokens"));
const comun = require(path.join(PLUGIN, "hooks", "scripts", "lib", "comun"));

function blocks(rel, lang) {
  const text = fs.readFileSync(path.join(PLUGIN, rel), "utf8");
  return [...text.matchAll(new RegExp("```" + lang + "\\n([\\s\\S]*?)```", "g"))].map((m) => m[1]);
}

test("flow and visual examples in formatos.md validate", () => {
  const json = blocks("skills/producto/references/formatos.md", "json").map((b) => JSON.parse(b));
  const flows = json.filter((j) => j.pasos);
  const visuals = json.filter((j) => j.tipo);
  assert.ok(flows.length >= 1 && visuals.length >= 3);
  for (const f of flows) assert.deepEqual(flujos.validate(flujos.normalize(f)).errors, []);
  for (const v of visuals) assert.deepEqual(visuales.validateVisual(v), [], v.tipo);
});

test("every JSON example in the references parses", () => {
  for (const rel of ["skills/producto/references/plantillas.md", "skills/tecnico/references/stack-de-la-casa.md", "skills/diseno/references/plantillas.md"]) {
    for (const b of blocks(rel, "json")) assert.doesNotThrow(() => JSON.parse(b), rel);
  }
});

test("the tokens example in the design templates is clean, and so is the house baseline", () => {
  const [example] = blocks("skills/diseno/references/plantillas.md", "json").map((b) => JSON.parse(b));
  assert.deepEqual(tokens.validate(example), { errors: [], warnings: [] });
  const guide = fs.readFileSync(path.join(PLUGIN, "skills", "diseno", "references", "estetica-de-la-casa.md"), "utf8");
  const rows = [...guide.matchAll(/^\| `([a-z_]+)` \| `(#[0-9A-F]{6})` \| `(#[0-9A-F]{6})` \|/gm)];
  assert.equal(rows.length, tokens.ROLES.length);
  const claro = Object.fromEntries(rows.map((r) => [r[1], r[2]]));
  const oscuro = Object.fromEntries(rows.map((r) => [r[1], r[3]]));
  assert.deepEqual(example.color.claro, claro, "the template uses the house baseline");
  assert.deepEqual(example.color.oscuro, oscuro, "the template uses the house baseline");
});

test("the ledger example in the testing templates parses cleanly", () => {
  const md = blocks("skills/pruebas/references/plantillas.md", "markdown").find((b) => b.includes("## FALLO-"));
  const { entries, malformed } = registro.parse(md);
  assert.deepEqual(malformed, []);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].estado, "verificado");
  assert.ok(entries[0].esperado && entries[0].paso && entries[0].reproducir && entries[0].detectado && entries[0].prueba);
});

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

const SKILLS = fs.readdirSync(path.join(PLUGIN, "skills")).filter((d) => fs.existsSync(path.join(PLUGIN, "skills", d, "SKILL.md")));

test("one agent, and it cannot delegate", () => {
  const names = fs.readdirSync(path.join(PLUGIN, "agents")).filter((f) => f.endsWith(".md"));
  assert.deepEqual(names, ["orquestador.md"]);
  const text = fs.readFileSync(path.join(PLUGIN, "agents", "orquestador.md"), "utf8");
  assert.ok(comun.ROLES.includes((text.match(/^name:\s*(\S+)/m) || [])[1]));
  assert.doesNotMatch(text, /^- "(Agent|Task|SendMessage)"$/m);
  assert.match(text, /^- "Skill"$/m);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(PLUGIN, "settings.json"), "utf8")), { agent: "orquestador" });
});

test("every skill is well formed, and the orchestrator knows all of them", () => {
  const agent = fs.readFileSync(path.join(PLUGIN, "agents", "orquestador.md"), "utf8");
  for (const dir of SKILLS) {
    const text = fs.readFileSync(path.join(PLUGIN, "skills", dir, "SKILL.md"), "utf8");
    assert.equal((text.match(/^name:\s*(\S+)/m) || [])[1], dir, `${dir}/SKILL.md names itself`);
    assert.match(text, /^description:\s*\S/m, `${dir} has a description`);
    assert.ok(agent.includes("`orquesta:" + dir + "`"), `the orchestrator's map lists orquesta:${dir}`);
  }
});

test("every orquesta:<name> mentioned in the plugin is an existing skill", () => {
  const files = [...walk(path.join(PLUGIN, "agents")), ...walk(path.join(PLUGIN, "skills")), path.join(PLUGIN, "README.md")];
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8");
    for (const m of text.matchAll(/orquesta:([a-z][a-z-]*)(\*)?/g)) {
      if (m[2]) continue; // a family, as in orquesta:probar-*
      assert.ok(SKILLS.includes(m[1]) || m[1] === "orquestador", `${path.relative(PLUGIN, file)} names orquesta:${m[1]}, which does not exist`);
    }
  }
});

test("review and testing skills say they run only when the person asks", () => {
  for (const dir of ["revisar", "pruebas", "probar-recorridos", "probar-servidor", "probar-limites", "probar-experiencia"]) {
    const text = fs.readFileSync(path.join(PLUGIN, "skills", dir, "SKILL.md"), "utf8");
    const description = (text.match(/^description:\s*(.*)$/m) || [])[1];
    assert.match(description, /separate review series/, dir);
    assert.match(description, /only when the person asks/, dir);
  }
});

test("hooks.json runs only scripts that exist", () => {
  const config = JSON.parse(fs.readFileSync(path.join(PLUGIN, "hooks", "hooks.json"), "utf8"));
  const commands = Object.values(config.hooks).flat().flatMap((group) => group.hooks.map((h) => h.command));
  assert.ok(commands.length >= 4);
  for (const command of commands) {
    const rel = command.match(/\$\{CLAUDE_PLUGIN_ROOT\}\/([^"]+)/)[1];
    assert.ok(fs.existsSync(path.join(PLUGIN, rel)), rel);
  }
  assert.deepEqual(Object.keys(config.hooks).sort(), ["PostToolUse", "PreToolUse", "SessionStart"]);
});
