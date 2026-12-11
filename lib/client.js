// quick-commands client half: composer-top picker + settings section.
// The module id MUST equal package.json "name": the client module graph resolves
// plugins by package name, and a mismatch makes the loader think this module was
// never materialized, so it re-fetches and re-executes the bundle ("duplicate
// factory registration") while the plugin never activates.
window.__ModuleLoader__.load({
  id: "@lowprofile666/dsh-quick-commands",
  factory(require) {
    const React = require("react");
    const h = React.createElement;
    const { useState, useEffect, useRef, useSyncExternalStore } = React;
    const NS = "quick-commands";
    const READ = "/api/quick-commands/read";
    const SAVE = "/api/quick-commands/save";
    // Prompt placeholder replaced by the typed arguments on send (host side).
    const ARG_TOKEN = "$ARGUMENTS";

    const zh = {
      title: "快捷指令",
      subtitle: "管理输入框上方下拉菜单里的 prompt 指令，保存后立即生效。斜杠输入与快捷入口读取同一份配置。",
      dockLabel: "快捷指令",
      needArgs: "需参数",
      manageHint: "在「设置 → 快捷指令」中管理",
      menuEmpty: "还没有指令，去设置页添加",
      add: "添加",
      addTitle: "新增指令",
      editTitle: "编辑指令",
      edit: "编辑",
      delete: "删除",
      confirmDelete: "确认删除？",
      cancel: "取消",
      save: "保存",
      saving: "保存中…",
      name: "命令名称",
      nameHint: "小写字母开头，可含数字、-、_；输入 /名称 也能触发",
      aliases: "别名",
      aliasesHint: "逗号分隔，可留空",
      label: "显示名称",
      labelHint: "可留空。填了以后快捷指令和菜单上显示这个名称（例如「验收」），斜杠指令仍然是下面的命令名（例如 /ys）。",
      fieldLabel: "显示名称",
      description: "描述",
      prompt: "Prompt",
      promptHint: "发送时作为用户消息交给模型。点「插入参数」在光标处放一个参数占位；不写占位时，参数会自动追加在提示词末尾。",
      promptPlaceholder: "这里写指令要交给模型的话，需要参数时点右上角「插入参数」",
      insertArg: "插入参数",
      insertArgHint: "在光标处插入参数占位，发送时被替换成你输入的参数",
      insertArgMissing: "提示词里还没有参数占位：不插入也行，参数会自动追加在末尾；想放到指定位置就点上方「插入参数」",
      needsArgs: "需要参数",
      argHintLabel: "参数提示",
      argHintHint: "手敲 /名称 时，输入框浮层里显示的参数说明，如「工单号，例如 125609」",
      empty: "暂无指令，点上方「添加」创建",
      loadFailed: "加载失败",
      saved: "已保存",
      otherType: "exec / alias 类型，由其他插件管理",
      retry: "重试",
      draftBusy: "输入框正忙，未能预填，请稍后再试",
      mergedExternal: "合并了外部新增的 {n} 条指令",
      errAt: "第 {n} 条指令",
      fieldArgs: "参数标记",
      fieldType: "类型",
      errRequired: "不能为空",
      errPattern: "格式不合法（小写字母开头，可含数字、-、_）",
      errDuplicate: "已被其他指令的名称/别名占用",
      errEnum: "取值不合法",
      errType: "类型不合法",
      errRange: "超出限制",
      prefsTitle: "展示方式",
      prefsInline: "在输入框工具栏内平铺指令",
      prefsInlineHint: "按使用次数排列，放不下可横向滚动；末尾「⋯」进入本设置页",
      prefsModeHint: "两个入口可以同时开启",
      prefsVisible: "在输入框上方显示快捷指令按钮",
      prefsVisibleHint: "关闭后仍可通过输入 /名称 使用指令",
      prefsPosition: "按钮位置",
      posLeft: "输入框上方左侧",
      posRight: "输入框上方右侧",
      manage: "管理指令…",
      stats: "共 {n} 条指令 · 累计使用 {m} 次",
      usedTimes: "使用 {n} 次",
    };
    const en = {
      title: "Quick commands",
      subtitle: "Manage the prompt commands shown in the picker above the composer. Changes apply immediately; slash typing and the picker read the same config file.",
      dockLabel: "Quick commands",
      needArgs: "args",
      manageHint: "Manage in Settings → Quick commands",
      menuEmpty: "No commands yet — add one in Settings",
      add: "Add",
      addTitle: "New command",
      editTitle: "Edit command",
      edit: "Edit",
      delete: "Delete",
      confirmDelete: "Confirm delete?",
      cancel: "Cancel",
      save: "Save",
      saving: "Saving…",
      name: "Name",
      nameHint: "Lowercase letter first; digits, - and _ allowed. Also reachable by typing /name",
      aliases: "Aliases",
      aliasesHint: "Comma separated, optional",
      label: "Display name",
      labelHint: "Optional. Shown on the chips and the menu (for example 验收); the slash command still uses the name below (for example /ys).",
      fieldLabel: "Display name",
      description: "Description",
      prompt: "Prompt",
      promptHint: "Sent to the model as a user message. $ARGUMENTS is replaced with the arguments; otherwise they are appended.",
      promptHint: "Sent to the model as a user message. Use “Insert argument” to drop a placeholder at the caret; without one the argument is appended at the end.",
      promptPlaceholder: "What the command should say; use “Insert argument” when it takes one",
      insertArg: "Insert argument",
      insertArgHint: "Insert the argument placeholder at the caret; it is replaced by what you type",
      insertArgMissing: "No argument placeholder yet: without one the argument is appended at the end; use “Insert argument” to place it precisely",
      needsArgs: "Requires arguments",
      argHintLabel: "Argument hint",
      argHintHint: "Shown in the composer overlay while typing /name, e.g. “Issue id, such as 125609”",
      empty: "No commands yet — use “Add” above",
      loadFailed: "Load failed",
      saved: "Saved",
      otherType: "exec / alias type, managed by another plugin",
      retry: "Retry",
      draftBusy: "Composer is busy; prefill skipped — try again shortly",
      mergedExternal: "merged {n} externally added command(s)",
      errAt: "command #{n}",
      fieldArgs: "args flag",
      fieldType: "type",
      errRequired: "is required",
      errPattern: "invalid format (lowercase letter first; digits, - and _ allowed)",
      errDuplicate: "is already used by another command's name/alias",
      errEnum: "invalid value",
      errType: "invalid type",
      errRange: "out of range",
      prefsTitle: "Placement",
      prefsInline: "Show command chips in the composer tool row",
      prefsInlineHint: "Sorted by usage; scrolls sideways when they overflow. The trailing ⋯ opens this page",
      prefsModeHint: "Both surfaces can be enabled at the same time",
      prefsVisible: "Show the quick-command button above the composer",
      prefsVisibleHint: "Commands still work by typing /name when hidden",
      prefsPosition: "Button position",
      posLeft: "Left above the composer",
      posRight: "Right above the composer",
      manage: "Manage commands…",
      stats: "{n} commands · {m} uses total",
      usedTimes: "{n} uses",
    };

    // ── minimal shared store (module level, all slots see it) ─────────────
    function createStore(initial) {
      let value = initial;
      const listeners = new Set();
      return {
        get: () => value,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        set: (next) => {
          value = next;
          for (const listener of [...listeners]) listener();
        },
      };
    }
    const menuStore = createStore({
      open: false, sessionId: null, anchor: null, items: [], busy: "", actions: null,
    });
    const closeMenu = () => {
      const s = menuStore.get();
      if (s.open) menuStore.set({ ...s, open: false });
    };

    // ── UI prefs (localStorage; shared by dock + settings) ────────────────
    const PREFS_KEY = "quick-commands:prefs";
    function loadPrefs() {
      try {
        const raw = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
        // Both surfaces are independent: the inline chip row and the dropdown
        // button above the composer can be shown at the same time. Migrate the
        // older exclusive "placement" pref when it is present.
        const legacy = raw.placement;
        return {
          inlineVisible: raw.inlineVisible !== undefined
            ? raw.inlineVisible !== false
            : (legacy === undefined ? true : legacy === "inline"),
          dockVisible: raw.dockVisible !== false,
          dockPosition: raw.dockPosition === "left" ? "left" : "right",
        };
      } catch { return { inlineVisible: true, dockVisible: true, dockPosition: "right" }; }
    }
    const prefsStore = createStore(loadPrefs());
    // Per-command execution counts, maintained host-side (menu picks and
    // slash typing alike) and delivered with every config read.
    const usageStore = createStore({});
    // Every surface (inline chips, dock dropdown, settings list) reads the
    // command list from this one store, so a save in settings reaches the
    // composer immediately instead of waiting for a remount or a session switch.
    // null = not read yet; [] = read and empty.
    const commandsStore = createStore(null);
    function savePrefs(patch) {
      const next = { ...prefsStore.get(), ...patch };
      prefsStore.set(next);
      try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* private mode etc. */ }
    }

    // Jump to this plugin's settings section. The sidebar launcher seat is
    // occupied by the account menu (a Menu whose "Settings" row opens the
    // dialog), so walk: launcher -> settings menuitem -> nav row. When the
    // dialog is already open, just select the nav row.
    function openSettingsSection(label) {
      const clickNav = () => {
        const rows = document.querySelectorAll('[data-shortcut-modal="settings"] nav button');
        for (const b of rows) {
          if ((b.textContent || "").trim() === label) { b.click(); return true; }
        }
        return false;
      };
      if (document.querySelector('[data-shortcut-modal="settings"]')) { clickNav(); return; }
      const launcher = document.querySelector('button[data-signed-out][aria-haspopup="menu"]')
        || document.querySelector('button[aria-haspopup="dialog"][aria-keyshortcuts]');
      if (!launcher) return;
      launcher.click();
      setTimeout(() => {
        if (document.querySelector('[data-shortcut-modal="settings"]')) { clickNav(); return; }
        const items = document.querySelectorAll('button[role="menuitem"]');
        for (const b of items) {
          const txt = b.textContent || "";
          if (txt.includes("设置") || /settings/i.test(txt)) { b.click(); break; }
        }
        setTimeout(clickNav, 60);
      }, 60);
    }

    const isPrompt = (c) => c && typeof c === "object" && (c.type === undefined || c.type === "prompt");
    const msgOf = (e) => (e && e.message ? e.message : String(e));
    // Single execution path for the dropdown and the inline chips:
    // argument-taking commands prefill the composer so the user can type the
    // argument, others run immediately.
    function fireCommand(actions, cmd) {
      if (cmd.args === "required") {
        try { actions.prefill("/" + cmd.name + " "); }
        catch (e) { actions.notify("error", "/" + cmd.name + ": " + msgOf(e)); }
        return Promise.resolve();
      }
      return Promise.resolve(actions.run("/" + cmd.name)).then((res) => {
        let errText = "";
        if (!res || res.ok === false) errText = (res && res.error && res.error.message) || "execute failed";
        else if (res.value === undefined) errText = "unknown command";
        else if (res.value.result && res.value.result.kind === "error") errText = res.value.result.text;
        if (errText) actions.notify("error", "/" + cmd.name + ": " + errText);
      }).catch((e) => actions.notify("error", "/" + cmd.name + ": " + msgOf(e)));
    }
    async function fetchConfig() {
      const res = await fetch(READ, { headers: { accept: "application/json" } });
      const data = await res.json();
      if (!data.ok) throw new Error((data.errors || []).map((e) => e.message).join("; ") || "read failed");
      const usage = data.usage && typeof data.usage === "object" ? data.usage : {};
      usageStore.set(usage);
      const commands = Array.isArray(data.commands) ? data.commands : [];
      commandsStore.set(commands);
      return { commands, usage };
    }

    // Map host validation errors ({index, field, code, message}) to localized text.
    function describeErrors(errors, list, t) {
      if (!Array.isArray(errors) || errors.length === 0) return "save failed";
      const fieldKey = { name: "name", aliases: "aliases", label: "fieldLabel", description: "description", prompt: "prompt", args: "fieldArgs", argHint: "argHintLabel", type: "fieldType" };
      const codeKey = { required: "errRequired", pattern: "errPattern", duplicate: "errDuplicate", enum: "errEnum", type: "errType", range: "errRange" };
      return errors.map((e) => {
        if (e.code === "duplicate") {
          const m = /"([^"]+)"/.exec(e.message || "");
          return (m ? "「" + m[1] + "」" : "") + t("errDuplicate");
        }
        const cmd = typeof e.index === "number" && Array.isArray(list) ? list[e.index] : null;
        const who = cmd && cmd.name
          ? "「" + cmd.name + "」"
          : (typeof e.index === "number" ? t("errAt").replace("{n}", String(e.index + 1)) : "");
        const fieldName = fieldKey[e.field] ? t(fieldKey[e.field]) : "";
        const detail = codeKey[e.code] ? t(codeKey[e.code]) : (e.message || "");
        return who + (fieldName ? fieldName + " " : "") + detail;
      }).join("; ");
    }

    // ── dock entry: right-aligned toggle above the composer ───────────────
    function DockEntry(props) {
      const t = props.t || ((k) => k);
      const { sessionId, run, prefill, notify } = props;
      const btnRef = useRef(null);
      const menu = useSyncExternalStore(menuStore.subscribe, menuStore.get);
      const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.get);
      const commands = useSyncExternalStore(commandsStore.subscribe, commandsStore.get);
      const openHere = menu.open && menu.sessionId === sessionId;

      useEffect(() => {
        fetchConfig().catch(() => {
          if (commandsStore.get() === null) commandsStore.set([]);
        });
      }, [sessionId]);

      // Keep an open menu in step with edits made on the settings page.
      useEffect(() => {
        const prompts = commands === null ? null : commands.filter(isPrompt);
        const s = menuStore.get();
        if (prompts !== null && s.open && s.sessionId === sessionId && s.items !== prompts) {
          menuStore.set({ ...s, items: prompts });
        }
      }, [commands, sessionId]);

      // Close the menu when this dock unmounts or the session changes, so a
      // stale overlay can never fire actions bound to the previous session.
      useEffect(() => () => {
        const s = menuStore.get();
        if (s.open && s.sessionId === sessionId) closeMenu();
      }, [sessionId]);

      const items = commands === null ? null : commands.filter(isPrompt);
      if (!prefs.dockVisible || items === null || items.length === 0) return null;

      function toggle() {
        if (openHere) { closeMenu(); return; }
        const rect = btnRef.current ? btnRef.current.getBoundingClientRect() : { top: 200, right: 400 };
        menuStore.set({
          open: true,
          sessionId,
          anchor: { top: rect.top, right: rect.right },
          items,
          busy: "",
          actions: { run, prefill, notify },
        });
        // Re-read in the background: the file may have been edited elsewhere.
        fetchConfig().catch(() => {});
      }

      return h("div", { className: "qc-dock" + (prefs.dockPosition === "left" ? " qc-dock-left" : "") },
        h("button", {
          ref: btnRef,
          type: "button",
          className: "qc-toggle" + (openHere ? " qc-toggle-open" : ""),
          "data-qc-toggle": true,
          "aria-expanded": openHere,
          "aria-haspopup": "menu",
          "aria-controls": "qc-menu",
          onClick: toggle,
        }, h("span", { className: "qc-bolt", "aria-hidden": true }, "⚡"), t("dockLabel"),
          h("span", { className: "qc-caret", "aria-hidden": true }, openHere ? "▴" : "▾")));
    }

    // ── inline chips (composer tool row, left side) ───────────────────────
    // Flat command chips in the "+ / 自动审查" row: one click each, most-used
    // first, sideways scroll when the row runs out of space.
    function InlineChips(props) {
      const t = props.t || ((k) => k);
      const { sessionId, run, prefill, notify } = props;
      const [busy, setBusy] = useState("");
      const usage = useSyncExternalStore(usageStore.subscribe, usageStore.get);
      const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.get);
      const commands = useSyncExternalStore(commandsStore.subscribe, commandsStore.get);

      useEffect(() => {
        // A session switch re-reads the file; every later save publishes into
        // commandsStore, so the chips follow the settings page without a reload.
        fetchConfig().catch(() => {
          if (commandsStore.get() === null) commandsStore.set([]);
        });
      }, [sessionId]);

      const items = commands === null ? null : commands.filter(isPrompt);
      if (!prefs.inlineVisible || items === null || items.length === 0) return null;
      const actions = { run, prefill, notify };
      const sorted = [...items].sort((a, b) => (usage[b.name] || 0) - (usage[a.name] || 0));

      function pick(cmd) {
        setBusy(cmd.name);
        fireCommand(actions, cmd).finally(() => setBusy(""));
      }

      return h("div", { className: "qc-inline", role: "group", "aria-label": t("title") },
        sorted.map((cmd) => h("button", {
          key: cmd.name,
          type: "button",
          className: "qc-chip",
          title: cmd.label
            ? "/" + cmd.name + (cmd.description ? " · " + cmd.description : "")
            : (cmd.description || cmd.prompt || ""),
          disabled: busy !== "",
          onClick: () => pick(cmd),
        },
          h("span", { className: "qc-chip-name" }, cmd.label || "/" + cmd.name),
          cmd.args === "required" ? h("span", { className: "qc-chip-arg", "aria-hidden": true }, "…") : null)),
        h("button", {
          type: "button",
          className: "qc-chip qc-chip-more",
          title: t("manage"),
          "aria-label": t("manage"),
          onClick: () => openSettingsSection(t("title")),
        }, "⋯"));
    }

    // ── menu overlay (shell.overlay, fixed above the toggle) ──────────────
    function MenuOverlay(props) {
      const t = props.t || ((k) => k);
      const s = useSyncExternalStore(menuStore.subscribe, menuStore.get);
      const usage = useSyncExternalStore(usageStore.subscribe, usageStore.get);
      const menuRef = useRef(null);

      useEffect(() => {
        if (!s.open) return undefined;
        const onDown = (e) => {
          const el = e.target;
          if (el instanceof Element && (el.closest("[data-qc-menu]") || el.closest("[data-qc-toggle]"))) return;
          closeMenu();
        };
        const onKey = (e) => {
          if (e.key === "Escape") {
            closeMenu();
            const btn = document.querySelector("[data-qc-toggle]");
            if (btn) btn.focus();
          }
        };
        const onResize = () => closeMenu();
        // Scroll inside the menu itself must not close it; only outer scrolls do.
        const onScroll = (e) => {
          const el = e.target;
          if (el instanceof Element && el.closest("[data-qc-menu]")) return;
          closeMenu();
        };
        document.addEventListener("pointerdown", onDown, true);
        document.addEventListener("keydown", onKey, true);
        window.addEventListener("resize", onResize);
        window.addEventListener("scroll", onScroll, true);
        return () => {
          document.removeEventListener("pointerdown", onDown, true);
          document.removeEventListener("keydown", onKey, true);
          window.removeEventListener("resize", onResize);
          window.removeEventListener("scroll", onScroll, true);
        };
      }, [s.open]);

      // Move focus into the menu on open so Enter selects instead of re-toggling.
      useEffect(() => {
        if (!s.open) return;
        const first = menuRef.current && menuRef.current.querySelector(".qc-row");
        if (first) first.focus();
      }, [s.open]);

      if (!s.open || !s.anchor) return null;

      function onMenuKey(e) {
        const rows = menuRef.current ? Array.from(menuRef.current.querySelectorAll(".qc-row")) : [];
        if (rows.length === 0) return;
        const i = rows.indexOf(document.activeElement);
        let j = -1;
        if (e.key === "ArrowDown") j = i < 0 ? 0 : Math.min(rows.length - 1, i + 1);
        else if (e.key === "ArrowUp") j = i < 0 ? rows.length - 1 : Math.max(0, i - 1);
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = rows.length - 1;
        if (j >= 0) { e.preventDefault(); rows[j].focus(); }
      }

      function pick(cmd) {
        const actions = s.actions;
        closeMenu();
        if (!actions) return;
        if (cmd.args === "required") { fireCommand(actions, cmd); return; }
        menuStore.set({ ...menuStore.get(), busy: cmd.name });
        fireCommand(actions, cmd).finally(() => {
          menuStore.set({ ...menuStore.get(), busy: "" });
        });
      }

      const right = Math.max(8, window.innerWidth - s.anchor.right);
      const maxHeight = Math.max(120, s.anchor.top - 14);
      // Most-used first; stable sort keeps config order for ties.
      const sorted = [...s.items].sort((a, b) => (usage[b.name] || 0) - (usage[a.name] || 0));
      return h("div", {
        className: "qc-menu",
        "data-qc-menu": true,
        id: "qc-menu",
        ref: menuRef,
        role: "menu",
        onKeyDown: onMenuKey,
        style: {
          position: "fixed",
          top: s.anchor.top - 6,
          right,
          transform: "translateY(-100%)",
          maxHeight,
        },
      },
        s.items.length === 0
          ? h("div", { className: "qc-menu-empty" }, t("menuEmpty"))
          : sorted.map((cmd) => h("button", {
            key: cmd.name,
            type: "button",
            role: "menuitem",
            className: "qc-row",
            disabled: s.busy !== "",
            onClick: () => pick(cmd),
          },
            h("span", { className: "qc-row-top" },
              h("span", { className: "qc-row-name" }, cmd.label || "/" + cmd.name),
              cmd.label ? h("span", { className: "qc-alias" }, "/" + cmd.name) : null,
              cmd.args === "required" ? h("span", { className: "qc-badge" }, t("needArgs")) : null),
            h("span", { className: "qc-row-desc" }, cmd.description))),
        h("div", { className: "qc-menu-foot" },
          h("button", {
            type: "button",
            className: "qc-menu-manage",
            onClick: () => { closeMenu(); openSettingsSection(t("title")); },
          }, t("manage"))));
    }

    // ── settings section ───────────────────────────────────────────────────
    const emptyDraft = () => ({ label: "", name: "", aliases: "", description: "", prompt: "", needsArgs: false, argHint: "" });

    // Add/edit form as a modal: an inline form opened from a row near the
    // bottom of a long list used to appear far above the viewport.
    function EditorModal({ t, isNew, draft, setDraft, onCancel, onSave, saving, error }) {
      const firstRef = useRef(null);
      const cb = useRef({ onCancel, saving });
      useEffect(() => { cb.current = { onCancel, saving }; });
      useEffect(() => {
        if (firstRef.current) firstRef.current.focus();
        const onKey = (e) => {
          if (e.key !== "Escape" || cb.current.saving) return;
          e.stopPropagation();
          cb.current.onCancel();
        };
        // The settings panel is a native <dialog>: Esc would close the whole
        // settings modal, so swallow its cancel event while the form is open.
        const onDialogCancel = (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!cb.current.saving) cb.current.onCancel();
        };
        document.addEventListener("keydown", onKey, true);
        document.addEventListener("cancel", onDialogCancel, true);
        return () => {
          document.removeEventListener("keydown", onKey, true);
          document.removeEventListener("cancel", onDialogCancel, true);
        };
      }, []);
      const field = (label, hint, control) => h("label", { className: "qc-field" },
        h("span", { className: "qc-field-label" }, label),
        control,
        hint ? h("span", { className: "qc-field-hint" }, hint) : null);
      const set = (patch) => setDraft({ ...draft, ...patch });
      const title = isNew ? t("addTitle") : t("editTitle");
      // Insert the argument placeholder at the caret instead of making the
      // user remember the $ARGUMENTS spelling.
      const promptRef = useRef(null);
      function insertArgs() {
        const el = promptRef.current;
        const text = draft.prompt || "";
        const start = el && typeof el.selectionStart === "number" ? el.selectionStart : text.length;
        const end = el && typeof el.selectionEnd === "number" ? el.selectionEnd : start;
        set({ prompt: text.slice(0, start) + ARG_TOKEN + text.slice(end) });
        requestAnimationFrame(() => {
          const node = promptRef.current;
          if (!node) return;
          node.focus();
          const caret = start + ARG_TOKEN.length;
          try { node.setSelectionRange(caret, caret); } catch { /* detached */ }
        });
      }
      return h("div", { className: "qc-backdrop" },
        h("div", { className: "qc-modal", role: "dialog", "aria-modal": "true", "aria-label": title },
          h("div", { className: "qc-modal-head" },
            h("span", { className: "qc-modal-title" }, title),
            h("button", { type: "button", className: "qc-modal-close", "aria-label": t("cancel"), onClick: onCancel, disabled: saving }, "×")),
          field(t("name"), t("nameHint"),
            h("input", { ref: firstRef, className: "qc-input", value: draft.name, placeholder: "pm-exp", onChange: (e) => set({ name: e.target.value }) })),
          field(t("label"), t("labelHint"),
            h("input", { className: "qc-input", value: draft.label, placeholder: "验收", onChange: (e) => set({ label: e.target.value }) })),
          field(t("aliases"), t("aliasesHint"),
            h("input", { className: "qc-input", value: draft.aliases, placeholder: "pmexp, exp", onChange: (e) => set({ aliases: e.target.value }) })),
          field(t("description"), null,
            h("input", { className: "qc-input", value: draft.description, onChange: (e) => set({ description: e.target.value }) })),
          h("div", { className: "qc-field" },
            h("div", { className: "qc-field-row" },
              h("span", { className: "qc-field-label" }, t("prompt")),
              h("button", {
                type: "button",
                className: "qc-btn qc-btn-inline",
                onClick: insertArgs,
                title: t("insertArgHint"),
              }, t("insertArg"))),
            h("textarea", {
              ref: promptRef,
              className: "qc-input qc-textarea",
              rows: 10,
              value: draft.prompt,
              placeholder: t("promptPlaceholder"),
              onChange: (e) => set({ prompt: e.target.value }),
            }),
            h("span", { className: "qc-field-hint" }, t("promptHint"))),
          h("label", { className: "qc-check" },
            h("input", { type: "checkbox", checked: draft.needsArgs, onChange: (e) => set({ needsArgs: e.target.checked }) }),
            h("span", null, t("needsArgs"))),
          draft.needsArgs && !String(draft.prompt || "").includes(ARG_TOKEN)
            ? h("div", { className: "qc-field-hint" }, t("insertArgMissing"))
            : null,
          draft.needsArgs
            ? field(t("argHintLabel"), t("argHintHint"),
              h("input", { className: "qc-input", value: draft.argHint, placeholder: "工单号，例如 125609", onChange: (e) => set({ argHint: e.target.value }) }))
            : null,
          error ? h("div", { className: "qc-error" }, error) : null,
          h("div", { className: "qc-modal-actions" },
            h("button", { type: "button", className: "qc-btn", onClick: onCancel, disabled: saving }, t("cancel")),
            h("button", { type: "button", className: "qc-btn qc-btn-primary", onClick: onSave, disabled: saving }, saving ? t("saving") : t("save")))));
    }

    function SettingsSection({ t }) {
      const [list, setList] = useState(null);
      const [error, setError] = useState("");
      const [notice, setNotice] = useState("");
      const [editing, setEditing] = useState(null); // { index: number | "new", draft }
      const [saving, setSaving] = useState(false);
      const [confirmDel, setConfirmDel] = useState(-1);
      const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.get);
      const usage = useSyncExternalStore(usageStore.subscribe, usageStore.get);
      const loadedNames = useRef(new Set());
      const noticeTimer = useRef(0);
      const busyRef = useRef(false);
      busyRef.current = saving || editing !== null || confirmDel >= 0;

      function load() {
        setError("");
        fetchConfig().then(({ commands }) => {
          loadedNames.current = new Set(commands.map((c) => c && c.name));
          setList(commands);
        }).catch((e) => setError(String(e && e.message ? e.message : e)));
      }
      useEffect(load, []);

      // Re-read the shared file when the page becomes visible again, so an
      // external edit is not silently overwritten by the next save.
      useEffect(() => {
        const refresh = () => {
          if (document.visibilityState === "visible" && !busyRef.current) load();
        };
        document.addEventListener("visibilitychange", refresh);
        window.addEventListener("focus", refresh);
        return () => {
          document.removeEventListener("visibilitychange", refresh);
          window.removeEventListener("focus", refresh);
        };
      }, []);

      async function persist(next) {
        setSaving(true);
        setError("");
        try {
          // Merge with the latest file state: keep externally added entries,
          // apply local edits/deletions by name (local wins for known names).
          let merged = next;
          let externalAdded = 0;
          try {
            const { commands: remote } = await fetchConfig();
            const nextNames = new Set(next.map((c) => c && c.name));
            merged = [...next];
            for (const c of remote) {
              if (c && c.name && !nextNames.has(c.name) && !loadedNames.current.has(c.name)) {
                merged.push(c);
                externalAdded += 1;
              }
            }
          } catch { /* read failed — submit the local list as-is */ }
          const res = await fetch(SAVE, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ commands: merged }),
          });
          const data = await res.json();
          if (!data.ok) {
            setError(describeErrors(data.errors, merged, t));
            return false;
          }
          setList(data.commands);
          // Publish the saved list so the composer chips and the dropdown
          // rename/retitle themselves the moment the modal closes.
          if (Array.isArray(data.commands)) commandsStore.set(data.commands);
          loadedNames.current = new Set(data.commands.map((c) => c && c.name));
          setNotice(externalAdded > 0
            ? t("saved") + " · " + t("mergedExternal").replace("{n}", String(externalAdded))
            : t("saved"));
          clearTimeout(noticeTimer.current);
          noticeTimer.current = setTimeout(() => setNotice(""), 2500);
          return true;
        } catch (e) {
          setError(String(e && e.message ? e.message : e));
          return false;
        } finally {
          setSaving(false);
        }
      }

      function startEdit(index) {
        setConfirmDel(-1);
        if (index === "new") {
          setEditing({ index: "new", draft: emptyDraft() });
          return;
        }
        const cmd = list[index];
        setEditing({
          index,
          draft: {
            label: cmd.label || "",
            name: cmd.name || "",
            aliases: Array.isArray(cmd.aliases) ? cmd.aliases.join(", ") : "",
            description: cmd.description || "",
            prompt: cmd.prompt || "",
            needsArgs: cmd.args === "required",
            argHint: cmd.argHint || "",
          },
        });
      }

      async function commitEdit() {
        const d = editing.draft;
        const cmd = {
          name: d.name.trim(),
          aliases: d.aliases.split(",").map((a) => a.trim()).filter(Boolean),
          description: d.description.trim(),
          type: "prompt",
          prompt: d.prompt,
        };
        if (d.needsArgs) cmd.args = "required";
        if (d.needsArgs && d.argHint.trim() !== "") cmd.argHint = d.argHint.trim();
        if (d.label && d.label.trim() !== "") cmd.label = d.label.trim();
        const next = editing.index === "new"
          ? [...list, cmd]
          : list.map((c, i) => (i === editing.index ? cmd : c));
        if (await persist(next)) setEditing(null);
      }

      async function removeAt(index) {
        if (confirmDel !== index) { setConfirmDel(index); return; }
        setConfirmDel(-1);
        await persist(list.filter((_, i) => i !== index));
      }

      if (list === null) {
        return h("div", { className: "qc-settings" },
          error
            ? h("div", { className: "qc-error" }, t("loadFailed") + ": " + error, " ",
              h("button", { type: "button", className: "qc-btn", onClick: load }, t("retry")))
            : h("div", { className: "qc-muted" }, "…"));
      }

      const totalUses = list.reduce((sum, c) => sum + (usage[c && c.name] || 0), 0);
      return h("div", { className: "qc-settings" },
        h("div", { className: "qc-settings-head" },
          h("p", { className: "qc-subtitle" }, t("subtitle")),
          h("button", { type: "button", className: "qc-btn", onClick: () => startEdit("new"), disabled: saving || editing !== null }, t("add"))),
        h("div", { className: "qc-stats" },
          t("stats").replace("{n}", String(list.length)).replace("{m}", String(totalUses))),
        h("div", { className: "qc-prefs" },
          h("span", { className: "qc-field-label" }, t("prefsTitle")),
          h("label", { className: "qc-check" },
            h("input", { type: "checkbox", checked: prefs.dockVisible, onChange: (e) => savePrefs({ dockVisible: e.target.checked }) }),
            h("span", null, t("prefsVisible"))),
          h("div", { className: "qc-field-hint" }, t("prefsVisibleHint")),
          h("label", { className: "qc-check" },
            h("input", { type: "checkbox", checked: prefs.inlineVisible, onChange: (e) => savePrefs({ inlineVisible: e.target.checked }) }),
            h("span", null, t("prefsInline"))),
          h("div", { className: "qc-field-hint" }, t("prefsInlineHint")),
          h("div", { className: "qc-field-hint" }, t("prefsModeHint")),
          prefs.dockVisible
            ? h("label", { className: "qc-field" },
              h("span", { className: "qc-field-label" }, t("prefsPosition")),
              h("select", { className: "qc-input", value: prefs.dockPosition, onChange: (e) => savePrefs({ dockPosition: e.target.value }) },
                h("option", { value: "right" }, t("posRight")),
                h("option", { value: "left" }, t("posLeft"))))
            : null),
        notice ? h("div", { className: "qc-notice-ok" }, notice) : null,
        editing === null && error ? h("div", { className: "qc-error" }, error) : null,
        editing !== null ? h(EditorModal, {
          t,
          isNew: editing.index === "new",
          draft: editing.draft,
          setDraft: (draft) => setEditing({ ...editing, draft }),
          onCancel: () => setEditing(null),
          onSave: commitEdit,
          saving,
          error,
        }) : null,
        list.length === 0 ? h("div", { className: "qc-muted" }, t("empty")) : null,
        list.map((cmd, index) => {
          if (!isPrompt(cmd)) {
            return h("div", { key: (cmd.name || "") + index, className: "qc-card qc-card-readonly" },
              h("div", { className: "qc-card-top" },
                h("span", { className: "qc-card-name" }, "/" + (cmd.name || "?")),
                h("span", { className: "qc-badge" }, t("otherType"))),
              h("div", { className: "qc-card-desc" }, cmd.description || ""));
          }
          return h("div", { key: (cmd.name || "") + index, className: "qc-card" },
            h("div", { className: "qc-card-top" },
              h("span", { className: "qc-card-name" }, cmd.label || "/" + cmd.name),
              cmd.label ? h("span", { className: "qc-alias" }, "/" + cmd.name) : null,
              (cmd.aliases || []).map((a) => h("span", { key: a, className: "qc-alias" }, "/" + a)),
              cmd.args === "required" ? h("span", { className: "qc-badge" }, t("needArgs")) : null,
              (usage[cmd.name] || 0) > 0
                ? h("span", { className: "qc-badge qc-used" }, t("usedTimes").replace("{n}", String(usage[cmd.name])))
                : null,
              h("span", { className: "qc-card-actions" },
                h("button", { type: "button", className: "qc-btn", onClick: () => startEdit(index), disabled: saving || editing !== null }, t("edit")),
                h("button", {
                  type: "button",
                  className: "qc-btn" + (confirmDel === index ? " qc-btn-danger" : ""),
                  onClick: () => removeAt(index),
                  disabled: saving,
                }, confirmDel === index ? t("confirmDelete") : t("delete")))),
            h("div", { className: "qc-card-desc" }, cmd.description || ""),
            h("pre", { className: "qc-card-prompt", title: cmd.prompt || "" }, cmd.prompt || ""));
        }));
    }

    // ── styles (host theme variables) ──────────────────────────────────────
    const css = `
.qc-dock{box-sizing:border-box;display:flex;justify-content:flex-end;width:calc(100% - var(--dsh-composer-side-clearance,16px) - var(--dsh-composer-side-clearance,16px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px));max-width:calc(var(--dsh-composer-card-max-width,952px) - var(--dsh-composer-dock-inset,8px) - var(--dsh-composer-dock-inset,8px));margin:0 auto calc(0px - var(--dsh-composer-stack-gap,6px) - 1px);padding:0 var(--dsh-composer-dock-inset,8px)}
.qc-dock-left{justify-content:flex-start}
.qc-toggle{display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border:.5px solid var(--dsw-alias-border-l2,rgba(128,128,128,.3));border-bottom:none;border-radius:var(--dsw-radius-md,8px) var(--dsw-radius-md,8px) 0 0;background:var(--dsw-specific-input-major,#fff);color:var(--dsw-alias-label-secondary,#555);font:inherit;font-size:12px;line-height:20px;cursor:pointer}
.qc-toggle:hover{color:var(--dsw-alias-label-primary,#222)}
.qc-toggle-open{color:var(--dsw-alias-label-primary,#222)}
.qc-toggle:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:1px}
.qc-bolt{font-size:11px}
.qc-caret{font-size:10px;opacity:.7}
.qc-menu{z-index:1200;width:340px;max-width:calc(100vw - 16px);overflow-y:auto;padding:6px;border:1px solid var(--dsw-alias-border-l3,rgba(128,128,128,.3));border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-module-platform,#fff);box-shadow:0 8px 24px rgba(0,0,0,.16)}
.qc-menu-empty{padding:12px;font-size:13px;color:var(--dsw-alias-label-tertiary,#888)}
.qc-row{display:block;width:100%;padding:7px 9px;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;text-align:left;font:inherit;cursor:pointer}
.qc-row:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.1))}
.qc-row:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:-2px}
.qc-row:disabled{opacity:.5;cursor:default}
.qc-row-top{display:flex;align-items:center;gap:8px}
.qc-row-name{font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary,#222)}
.qc-row-desc{display:block;margin-top:2px;font-size:12px;line-height:17px;color:var(--dsw-alias-label-tertiary,#888);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.qc-badge{flex:none;padding:0 6px;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.14));font-size:11px;line-height:18px;color:var(--dsw-alias-label-secondary,#555)}
.qc-menu-foot{margin-top:4px;padding:6px 9px 2px;border-top:1px solid var(--dsw-alias-border-l3,rgba(128,128,128,.2));font-size:11px;color:var(--dsw-alias-label-tertiary,#999)}
.qc-menu-manage{display:block;width:100%;padding:0;border:0;background:transparent;text-align:left;font:inherit;font-size:11px;color:var(--dsw-alias-label-secondary,#555);cursor:pointer}
.qc-menu-manage:hover{color:var(--dsw-alias-label-primary,#222);text-decoration:underline}
.qc-settings{display:flex;flex-direction:column;gap:12px}
.qc-settings-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.qc-subtitle{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-tertiary,#888)}
.qc-muted{font-size:13px;color:var(--dsw-alias-label-tertiary,#888)}
.qc-stats{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#555)}
.qc-prefs{display:flex;flex-direction:column;gap:8px}
.qc-used{color:var(--dsw-alias-label-tertiary,#888)}
.qc-notice-ok{font-size:13px;color:var(--dsw-alias-state-success-primary,#2a9d4a)}
.qc-error{font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary,#d4380d)}
.qc-card{padding:10px 12px;border:1px solid var(--dsw-alias-border-l3,rgba(128,128,128,.25));border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-module-platform,#fff)}
.qc-card-readonly{opacity:.75}
.qc-card-top{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.qc-card-name{font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary,#222)}
.qc-alias{font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:12px;color:var(--dsw-alias-label-tertiary,#888)}
.qc-card-actions{margin-left:auto;display:flex;gap:6px}
.qc-card-desc{margin-top:4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#555)}
.qc-card-prompt{margin:8px 0 0;padding:8px;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.07));font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#555);white-space:pre-wrap;word-break:break-word;max-height:72px;overflow:hidden}
.qc-backdrop{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.42)}
.qc-modal{box-sizing:border-box;display:flex;flex-direction:column;gap:10px;width:560px;max-width:100%;max-height:calc(100vh - 48px);overflow-y:auto;padding:16px;border:1px solid var(--dsw-alias-border-l3,rgba(128,128,128,.3));border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-module-platform,#fff);box-shadow:0 24px 60px rgba(0,0,0,.28)}
.qc-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.qc-modal-title{font-size:14px;font-weight:600;color:var(--dsw-alias-label-primary,#222)}
.qc-modal-close{padding:0;width:24px;height:24px;border:0;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-tertiary,#888);font:inherit;font-size:18px;line-height:22px;cursor:pointer}
.qc-modal-close:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12));color:var(--dsw-alias-label-primary,#222)}
.qc-modal .qc-textarea{min-height:180px}
.qc-arg{width:420px}
.qc-field-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.qc-btn-inline{padding:1px 8px;font-size:11px;line-height:18px}
.qc-field{display:flex;flex-direction:column;gap:4px}
.qc-field-label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary,#555)}
.qc-field-hint{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary,#999)}
.qc-input{box-sizing:border-box;width:100%;padding:6px 9px;border:1px solid var(--dsw-alias-border-l3,rgba(128,128,128,.35));border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#222);font:inherit;font-size:13px}
.qc-input:focus{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:-1px}
.qc-textarea{resize:vertical;min-height:120px;font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:12px;line-height:18px}
.qc-check{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--dsw-alias-label-secondary,#555);cursor:pointer}
.qc-modal-actions{display:flex;justify-content:flex-end;gap:8px}
.qc-inline{display:flex;align-items:center;gap:4px;min-width:0;max-width:min(48vw,560px);overflow-x:auto;scrollbar-width:none}
.qc-inline::-webkit-scrollbar{display:none}
.qc-chip{display:inline-flex;align-items:center;gap:2px;flex:none;height:24px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.3));border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-secondary,#555);font:inherit;font-size:12px;line-height:20px;cursor:pointer}
.qc-chip:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.1));color:var(--dsw-alias-label-primary,#222)}
.qc-chip:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#247bbf));outline-offset:1px}
.qc-chip:disabled{opacity:.5;cursor:default}
.qc-chip-name{font-family:var(--ds-font-family-code,ui-monospace,monospace)}
.qc-chip-arg{color:var(--dsw-alias-label-tertiary,#999)}
.qc-chip-more{padding:0 7px;color:var(--dsw-alias-label-tertiary,#8a8a8a)}
.qc-btn{padding:4px 12px;border:1px solid var(--dsw-alias-border-l3,rgba(128,128,128,.35));border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-primary,#222);font:inherit;font-size:12px;line-height:20px;cursor:pointer}
.qc-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.1))}
.qc-btn:disabled{opacity:.5;cursor:default}
.qc-btn-primary{border-color:transparent;background:var(--dsw-alias-button-primary-fill,#247bbf);color:var(--dsw-alias-label-primary-foreground,#fff)}
.qc-btn-primary:hover{background:var(--dsw-alias-button-primary-hover,#1d6aa8)}
.qc-btn-danger{border-color:var(--dsw-alias-state-error-primary,#d4380d);color:var(--dsw-alias-state-error-primary,#d4380d)}
`;

    // Both composer slots (dropdown dock and inline chips) need the same
    // session-scoped actions.
    function makeInject(ctx, t) {
      return (sessionId) => {
        const actx = ctx.sessions.scope(sessionId);
        if (actx === undefined) throw new Error("quick-commands: session \"" + sessionId + "\" resolved no scope");
        const conversation = actx.get("conversation");
        if (conversation === undefined) throw new Error("quick-commands: conversation service unavailable");
        const input = () => conversation.input.for(actx);
        return {
          sessionId,
          run: (line) => ctx.remote.commands.execute(sessionId, line, []),
          prefill: (text) => {
            const facade = input();
            // The published input state is a snapshot store: read it with
            // getSnapshot() (there is no get()).
            const snap = facade.state && typeof facade.state.getSnapshot === "function"
              ? facade.state.getSnapshot()
              : (facade.state && typeof facade.state.get === "function" ? facade.state.get() : undefined);
            if (snap && snap.phase !== "plain") { facade.notify("info", t("draftBusy")); return; }
            // Keep an existing draft as the command's arguments instead of
            // silently wiping what the user already typed.
            const existing = ((snap && snap.draft) || "").trim();
            // Keep an existing draft as the command's arguments instead of
            // silently wiping what the user already typed.
            const composed = existing
              ? (/\s$/.test(text) ? text + existing : text + " " + existing)
              : text;
            facade.setDraft(composed);
            if (typeof facade.focus === "function") facade.focus();
          },
          notify: (level, text) => input().notify(level, text),
        };
      };
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), "quick-commands: dictionaries");
      const t = ctx.locale.bind(NS);
      if (typeof document !== "undefined") {
        document.querySelectorAll('style[data-plugin="quick-commands"]').forEach((node) => node.remove());
        const tag = document.createElement("style");
        tag.dataset.plugin = "quick-commands";
        tag.textContent = css;
        document.head.appendChild(tag);
      }
      // picker toggle above the composer (right-aligned)
      ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
        name: "conversation.input.dock",
        id: "quick-commands",
        order: 30,
        locale: NS,
        inject: makeInject(ctx, t),
      }, DockEntry));
      // inline chips in the composer tool row (left of + / 自动审查 controls)
      ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
        name: "conversation.input.left",
        id: "quick-commands-inline",
        order: 30,
        locale: NS,
        inject: makeInject(ctx, t),
      }, InlineChips));
      // floating menu
      ctx.slots.inject("shell.overlay", () => ctx.slots.register({
        name: "shell.overlay",
        id: "quick-commands-menu",
        order: 160,
        locale: NS,
      }, MenuOverlay));
      // settings page
      ctx.slots.inject("settings.section", () => ctx.slots.register({
        name: "settings.section",
        id: "quick-commands",
        order: 26,
        locale: NS,
        label: () => t("title"),
      }, SettingsSection));
    }

    return {
      inject: ["slots", "locale", "remote", "remote.commands", "sessions", "conversation"],
      apply,
    };
  },
});