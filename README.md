# dsh-quick-commands

输入框工具栏内平铺指令胶囊 + 输入框上方下拉按钮 + 设置页管理。

## 安装

**方式一：插件市场**（推荐）

DSH → 设置 → Discover（插件市场）→ 添加索引地址，搜索「快捷指令 / Quick commands」安装。

**方式二：直接从 GitHub 装**

在 DSH 里让 agent 执行（或直接调用 `plugin_manager`）：

```
install_bundle  git+https://github.com/LowProfile666/dsh-quick-commands.git#<40 位 commit>
```

也可以先克隆，再用 `file:` / `link:` 安装：

```powershell
git clone https://github.com/LowProfile666/dsh-quick-commands.git
```

然后在 profile 的 `package.json` 里把依赖写成 `"@lowprofile666/dsh-quick-commands": "link:D:/path/to/dsh-quick-commands"`，并在 `dsh.profile.bundles` 里加上同名条目（或者交给 `plugin_manager` 的 `install_bundle` 处理，它会正确写入）。

> 要求 DSH `>=0.2.2-rc.5 <0.3.0`（见 `package.json` 的 `engines.dsh`）。宿主包（`@deepseek-ai/dsh-*`）由 DSH 本体提供，本插件不打包、也不安装任何运行时依赖。

## 功能

- **两个入口可同时开启**（设置页「展示方式」）：
  - `conversation.input.left` 槽位：在 `+ / 自动审查` 那一行平铺 `/指令` 胶囊，按使用次数倒序；放不下可横向滚动，末尾「⋯」进入设置页。
  - `conversation.input.dock` 槽位：输入框上方右对齐「⚡ 快捷指令」下拉按钮，位置可切左/右。
- **执行语义**（两个入口一致）：
  - 无参数命令：点击直接发送到当前会话（走宿主 `commands.execute`，与手敲 `/名称` 完全等价）。
  - `args: "required"` 的命令：把 `/名称 ` 预填进输入框并聚焦，补上参数回车发送。
- **参数占位不用记写法**：设置页编辑 prompt 时，标题右侧有「插入参数」按钮，在光标处放入 `$ARGUMENTS` 占位，发送时会被实际参数替换；不插入时参数自动追加在末尾。
  - 勾选「需要参数」后还可填「参数提示」（`argHint`，≤200 字），手敲 `/名称` 时在输入框浮层里显示，告诉使用者该填什么。
- **使用次数统计**：宿主端累计（下拉点选、胶囊点击、手敲 `/名称` 都算），存 `$DSH_HOME/quick-commands-usage.json`，与指令配置分开，存指令不会清零；菜单与胶囊按次数倒序。
- **设置页**：设置 → 快捷指令，顶部显示「共 N 条 · 累计 M 次」；增删改命令（显示名称 / 名称 / 别名 / 描述 / prompt / 是否需要参数 / 参数提示），新增与编辑走弹窗，保存即生效（胶囊与下拉立即跟着变）。
- **中文显示名**：可给命令填「显示名称」，胶囊和下拉里展示这个名字（例如「验收」），斜杠指令仍然是 `name`（例如 `/ys`）。
- **斜杠输入照常可用**：命令同时注册进宿主命令目录，输入框里敲 `/` 依然能搜到。

## 配置

本插件的配置文件是 `$DSH_HOME/slash-commands.json`（默认 `~/.dsh/slash-commands.json`）：

```json
{
  "commands": [
    {
      "name": "ys",
      "label": "验收",
      "aliases": ["yanshou"],
      "description": "沉淀本次会话的 PM 回复经验",
      "type": "prompt",
      "prompt": "……$ARGUMENTS",
      "args": "required",
      "argHint": "会话范围，例如「本次会话」或「15:30 之后」"
    }
  ]
}
```

- 本插件只注册 `type: "prompt"`（缺省 type 也按 prompt 处理）；`exec` / `alias` 条目原样保留在文件里，设置页显示为只读，本插件不执行它们。
- `args: "required"` 为可选扩展字段：点击后预填输入框等参数；没有该字段时按无参数命令处理。
- `label`（可选，≤60 字）：胶囊与下拉菜单里显示的名称，可以写中文（如「验收」）；斜杠命令本身仍用 `name` / `aliases`。
- `argHint`（可选，≤200 字）：手敲 `/名称` 时输入框浮层里显示的参数说明，同时作为宿主斜杠面板的参数 hint。
- prompt 中 `$ARGUMENTS` 原位替换为参数；未出现时参数追加在末尾。
- 文件热重载（300ms 防抖），外部编辑器改文件也生效。

## HTTP 接口（本机 GUI 同源）

- `GET /api/quick-commands/read` → `{ ok, commands, usage }`
- `POST /api/quick-commands/save`（JSON `{ commands }`，校验后原子写 + 重载）

## 结构

- `lib/index.js`：宿主半区——命令注册、文件读写/监听、使用次数、HTTP 接口。
- `lib/client.js`：浏览器半区——胶囊（input.left）、下拉按钮（input.dock）、浮层菜单（shell.overlay）、设置页（settings.section，含「插入参数」与编辑弹窗）。
- `locale/*.json`：插件市场 / 插件管理页显示的标题与描述（`meta.title`、`meta.description`）。

## 注意

- 命令名不能与宿主内置命令重名；重名时该条会被跳过并在日志里告警，换个名字即可。

## License

MIT