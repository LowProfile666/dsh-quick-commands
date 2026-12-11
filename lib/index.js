// quick-commands host half.
// Reads/writes $DSH_HOME/slash-commands.json (this plugin's command store) and
// registers prompt-type commands only: exec/alias entries already present in
// the file are preserved untouched. Adds an optional `args:"required"` flag
// consumed by the client picker.
import { createUserMessage } from "@deepseek-ai/dsh-llm";
import { watch, readFileSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";

const NAME_RE = /^[a-z][a-z0-9_-]*$/;
const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const nonEmpty = (v) => typeof v === "string" && v.trim() !== "";

function validateConfig(raw) {
  const commands = [];
  const errors = [];
  if (!isObj(raw) || !Array.isArray(raw.commands)) {
    return { commands, errors: [{ code: "type", field: "commands", message: "commands must be an array" }] };
  }
  const seen = new Set();
  raw.commands.forEach((item, index) => {
    const fail = (field, code, message) => errors.push({ index, field, code, message });
    if (!isObj(item)) {
      fail(undefined, "type", "command must be an object");
      return;
    }
    const names = [];
    if (typeof item.name !== "string" || item.name === "") fail("name", "required", "name is required");
    else if (!NAME_RE.test(item.name)) fail("name", "pattern", `name "${item.name}" must match ${String(NAME_RE)}`);
    else names.push(item.name);
    const aliases = [];
    if (item.aliases !== undefined) {
      if (!Array.isArray(item.aliases)) fail("aliases", "type", "aliases must be an array of strings");
      else {
        for (const a of item.aliases) {
          if (typeof a !== "string" || !NAME_RE.test(a)) fail("aliases", "pattern", `alias "${String(a)}" must match ${String(NAME_RE)}`);
          else aliases.push(a);
        }
      }
    }
    const own = [...names, ...aliases];
    // Optional display name: what the chips and the menu show, while the
    // slash command keeps using `name`/`aliases`.
    let label;
    if (item.label !== undefined) {
      if (typeof item.label !== "string") fail("label", "type", "label must be a string");
      else label = item.label.trim().slice(0, 60);
    }
    own.forEach((n, i) => {
      if (seen.has(n) || own.indexOf(n) !== i) fail(n === item.name ? "name" : "aliases", "duplicate", `"${n}" is already used`);
    });
    const type = item.type === undefined ? "prompt" : item.type;
    if (type === "exec" || type === "alias") {
      // Not ours: keep the entry verbatim so another plugin can still use it.
      for (const n of own) seen.add(n);
      commands.push(item);
      return;
    }
    if (type !== "prompt") {
      fail("type", "enum", 'type must be "prompt", "exec" or "alias"');
      return;
    }
    if (!nonEmpty(item.description)) fail("description", "required", "description is required");
    if (!nonEmpty(item.prompt)) fail("prompt", "required", "prompt is required");
    if (item.args !== undefined && item.args !== "required") fail("args", "enum", 'args must be "required"');
    let argHint;
    if (item.argHint !== undefined) {
      if (typeof item.argHint !== "string") fail("argHint", "type", "argHint must be a string");
      else argHint = item.argHint.trim().slice(0, 200);
    }
    if (errors.some((e) => e.index === index)) return;
    for (const n of own) seen.add(n);
    const cmd = { name: item.name, aliases, description: item.description.trim(), type: "prompt", prompt: item.prompt };
    if (item.args === "required") cmd.args = "required";
    if (argHint) cmd.argHint = argHint;
    if (label) cmd.label = label;
    commands.push(cmd);
  });
  return { commands, errors };
}

function composePrompt(prompt, rawInput) {
  const args = rawInput.trim();
  if (prompt.includes("$ARGUMENTS")) return prompt.replaceAll("$ARGUMENTS", () => args);
  return args === "" ? prompt : `${prompt}\n\n${args}`;
}

const name = "quick-commands";
const inject = ["commands", "connection"];
const READ_PATH = "/api/quick-commands/read";
const SAVE_PATH = "/api/quick-commands/save";
const MAX_BODY = 1024 * 1024;
const configPath = () => join(process.env.DSH_HOME ?? join(homedir(), ".dsh"), "slash-commands.json");
const usagePath = () => join(process.env.DSH_HOME ?? join(homedir(), ".dsh"), "quick-commands-usage.json");
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function steerText(agent, text) {
  agent.steer(createUserMessage({ content: [{ type: "text", text }], source: { kind: "user" } }));
}

function apply(ctx) {
  const commands = Reflect.get(ctx, "commands");
  const connection = Reflect.get(ctx, "connection");
  const file = configPath();
  const usageFile = usagePath();
  // Per-command execution counts, kept in a separate file so config saves
  // never wipe them. Counted host-side: menu picks and slash typing alike.
  let usage = {};
  try {
    const raw = JSON.parse(readFileSync(usageFile, "utf8"));
    if (isObj(raw)) for (const [k, v] of Object.entries(raw)) if (typeof v === "number" && v > 0) usage[k] = v;
  } catch { /* first run or unreadable — start fresh */ }
  function saveUsage() {
    const tmp = `${usageFile}.${process.pid}.tmp`;
    void writeFile(tmp, JSON.stringify(usage)).then(() => rename(tmp, usageFile)).catch(() => {});
  }
  let disposers = [];
  let applied;
  const unregisterAll = () => {
    for (const d of disposers) d();
    disposers = [];
  };
  async function reload() {
    let text;
    try {
      text = await readFile(file, "utf8");
    } catch (e) {
      if (e.code !== "ENOENT") {
        ctx.logger.warn(`quick-commands: cannot read ${file}: ${String(e)}`);
        return;
      }
      text = '{"commands":[]}';
    }
    if (text === applied) return;
    let raw;
    try {
      raw = JSON.parse(text);
    } catch (e) {
      ctx.logger.warn(`quick-commands: ${file} is not valid JSON, keeping previous config: ${String(e)}`);
      return;
    }
    const { commands: valid, errors } = validateConfig(raw);
    for (const err of errors) {
      ctx.logger.warn(`quick-commands: skipped commands[${err.index ?? "?"}]${err.field ? `.${err.field}` : ""}: ${err.message}`);
    }
    unregisterAll();
    applied = text;
    for (const cmd of valid) {
      if (cmd.type !== "prompt") continue;
      const handler = (inv) => {
        usage[cmd.name] = (usage[cmd.name] || 0) + 1;
        saveUsage();
        steerText(inv.agent, composePrompt(cmd.prompt, inv.rawInput));
        return Promise.resolve({ kind: "success", text: "已发送" });
      };
      for (const n of [cmd.name, ...cmd.aliases]) {
        try {
          disposers.push(commands.register({
            name: n,
            description: cmd.description,
            ...(cmd.args === "required" ? { input: { hint: cmd.argHint || "<参数>" } } : {}),
            handler,
          }));
        } catch (e) {
          ctx.logger.warn(`quick-commands: cannot register /${n}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
    }
  }
  ctx.effect(() => {
    let timer;
    const trigger = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { void reload(); }, 300);
    };
    let watcher;
    void mkdir(dirname(file), { recursive: true }).then(() => {
      watcher = watch(dirname(file), (_event, filename) => {
        if (filename === basename(file)) trigger();
      });
      watcher.on("error", (e) => ctx.logger.warn(`quick-commands: watcher error: ${String(e)}`));
    }).catch((e) => ctx.logger.warn(`quick-commands: cannot watch ${file}: ${String(e)}`));
    void reload();
    return () => {
      clearTimeout(timer);
      watcher?.close();
      unregisterAll();
    };
  }, "quick-commands: config watcher");
  connection.fetch.register({
    path: READ_PATH,
    methods: ["GET"],
    requestBody: "buffered",
    fetch: async () => {
      try {
        const raw = JSON.parse(await readFile(file, "utf8"));
        const list = raw.commands;
        return json(200, { ok: true, commands: Array.isArray(list) ? list : [], usage });
      } catch (e) {
        if (e.code === "ENOENT") return json(200, { ok: true, commands: [], usage });
        return json(500, { ok: false, errors: [{ code: "type", message: `cannot read config: ${String(e)}` }] });
      }
    },
  });
  connection.fetch.register({
    path: SAVE_PATH,
    methods: ["POST"],
    requestBody: "buffered",
    fetch: async (request) => {
      if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
        return json(415, { ok: false, errors: [{ code: "type", message: "content-type must be application/json" }] });
      }
      // No plugin-level Origin check: the connection carrier already applies
      // the Host / Sec-Fetch-Site / Origin trust fence to every /api request
      // (api-request-trust.ts), and the bridged Request.url is the internal
      // http://dsh.internal literal, never the browser's origin.
      const body = await request.text();
      if (body.length > MAX_BODY) return json(413, { ok: false, errors: [{ code: "range", message: "body too large" }] });
      let raw;
      try {
        raw = JSON.parse(body);
      } catch {
        return json(400, { ok: false, errors: [{ code: "type", message: "body is not valid JSON" }] });
      }
      const { commands: valid, errors } = validateConfig(raw);
      if (errors.length > 0) return json(400, { ok: false, errors });
      const text = `${JSON.stringify({ commands: valid }, null, 2)}\n`;
      await mkdir(dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      await writeFile(tmp, text);
      await rename(tmp, file);
      await reload();
      return json(200, { ok: true, commands: valid });
    },
  });
}

export { apply, inject, name };