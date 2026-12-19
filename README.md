# agh-reverse-skill

逆向工程、授权渗透测试与安全研究技能包，共 **88 个** `SKILL.md`（88 个技能）。

来源：`@dhicoc/reverse-skill` 1.2.2（MIT），把上游 `reverse-skill`（MIT）的全部技能原样封装为 AGH 插件。

## 内容

- `skills/`：43 个领域技能，含嵌套子技能（如 `pentest-tools/src-hunter`、`reverse-engineering/dsl-vm-reverse`）；
- `CTF-Sandbox-Orchestrator/`：42 个 CTF 赛道技能与编排技能；
- `index.mjs`：插件入口。`apply(ctx)` 时递归扫描上述两棵目录树，解析每个 `SKILL.md` 的前导 matter（`name` / `description`，支持 YAML 块标量），再通过 `ctx.skills.register({ name, description, body })` 逐个注册，正文按需返回。

新增或删除技能只需改动目录，插件自动同步，没有手写清单。

## 安装

```bash
agh plugins add ./agh-reverse-skill
```

`package.json` 声明 `agnes.plugins[0].inject: ["skills"]`，安装后重启或重载宿主即可在 `agh skills list` 中看到这些技能。

## 适用范围

内容仅用于**已获授权**的逆向工程、渗透测试与安全研究。使用者须确保对目标系统拥有合法授权。本包含双用途（dual-use）安全研究内容，完整说明见 `DISCLOSURE`。

## 已知限制

- 前导 matter 只读取 `name` / `description`；其余字段随正文一并返回，未做强制约束。
- 技能正文引用的外部 MCP 服务（如 burp-mcp）不在本插件范围内，需自行配置。
- 技能内的辅助脚本（`skills/**/scripts/*`）按原样分发，未被插件自动执行。

## License

MIT，见 `LICENSE`。
