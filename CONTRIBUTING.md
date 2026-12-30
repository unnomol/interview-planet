# 贡献指南

感谢你愿意改进面试星球。欢迎提交问题反馈、文档修正和 Pull Request。

## 开始之前

- 使用 Node.js 24 或更高版本。使用 nvm 时，请先在仓库根目录执行 `nvm use`。
- 提交 Issue 前请先搜索是否已有相同问题。较大的功能或行为变更，建议先开 Issue 讨论方案。
- 反馈问题时请尽量附上复现步骤、预期结果、实际结果、浏览器和 Node.js 版本；界面问题可附截图。

## 本地开发

```bash
npm ci
npm run dev
```

开发服务器会同时提供前端页面和 `/api` 接口。详细说明和环境变量见 [README](README.md)。

## 提交前检查

请在本地运行并确保全部通过：

```bash
npm run lint
npm run type-check
npm test
npm run build
```

## Pull Request

- 从最新的 `main` 分支创建新分支，每个 PR 尽量聚焦一个问题。
- 描述改动内容、验证方式以及关联的 Issue；界面改动请附截图或录屏。
- 遵循现有代码风格：前端使用 TypeScript 和 Vue，后端使用 ESM JavaScript，格式化配置见 `.prettierrc`。
- 新增或修改接口、环境变量、npm 脚本时，同步更新 README 中的相关表格。
- 不要提交 `node_modules/`、`dist/`、日志、SQLite 数据库、用户上传文件或本机路径配置（如 `.node-path`）。这些内容已由 `.gitignore` 忽略。

## 素材与许可

- 不要提交来源不明的图片。新增或替换示例封面时，请同步更新 [照片来源](docs/post-covers.md) 中的摄影者、作品页、拍摄信息和许可。
- 贡献内容默认按项目的 [MIT License](LICENSE) 授权；第三方照片仍遵循其原有许可。
- 刷新面经库时，接口账号、密码和 token 只通过环境变量传入，不要写进代码、文档或提交记录。
- 请勿在公开 Issue 中披露安全漏洞细节，优先私下联系维护者。
