# 面试星球

[![CI](https://github.com/unnomol/interview-planet/actions/workflows/ci.yml/badge.svg)](https://github.com/unnomol/interview-planet/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

一个适配手机、平板和电脑的面经社区。前端使用 Vue 3、TypeScript、Pinia、Vue Router 4 和 Vant 4，后端使用 Node.js、Express 和 SQLite（`node:sqlite`）。用户注册登录后可以发布面经、上传封面、收藏或喜欢帖子、上传头像。广场同时展示用户发帖、10 篇示例和面经库的收录文章。

[第四章学习笔记、项目对应代码与验收步骤](docs/chapter-4.md)

> 示例面经的故事为虚构内容；封面照片来自维基共享资源，摄影者与许可见 [照片来源](docs/post-covers.md)。项目插画与生成提示词见 [背景及头像说明](docs/artwork.md)。

## 在线演示

[打开面试星球演示版](https://unnomol.github.io/interview-planet/) · [查看示例面经](https://unnomol.github.io/interview-planet/#/interview/1) · [浏览面经库](https://unnomol.github.io/interview-planet/#/library)

[注册体验账号](https://unnomol.github.io/interview-planet/#/register) · [登录演示版](https://unnomol.github.io/interview-planet/#/login)

访客可浏览和搜索广场帖与面经库文章。在当前浏览器设置昵称和 8–128 位演示密码，注册后将自动登录。点击头像可切换账号或退出，重新登录时可选择已注册的本机昵称。不同昵称分别保存自己的发帖、收藏、喜欢和头像。同一浏览器里的其他昵称也可阅读已发的面经。

请使用专用测试密码。演示版在浏览器内使用 Web Crypto 和随机盐计算密码校验值，IndexedDB 仅保存校验值、盐和本机演示数据，不发送账号或照片到服务器。演示账号仅用于体验流程，不适合保存敏感内容。清除站点数据会移除这些记录，换浏览器或设备无法同步。浏览器禁用 IndexedDB 时只能临时体验。使用过原单人版的访客可以注册原昵称“体验用户”，设置演示密码并保留原来的记录。

本机开发和生产构建仍使用 Node.js、SQLite 和本地上传目录。两种模式的数据彼此独立。

## 功能

- 广场整合社区帖子和面经库文章，可一起搜索全文并按推荐、最新、热门排序。支持按来源、岗位和招聘类型筛选，收录文章的岗位和招聘类型通过原文匹配。
- 列表每次显示 10 篇，向下滚动自动追加，从详情返回时恢复位置。旧面经库地址会打开广场的面经库筛选，支持跳页。
- 手机沿用顶部导航。热榜和热门公司可在列表上方展开，收藏与喜欢从个人主页进入。登录失效后会引导重新登录并返回原页面。
- 注册、登录与会话保持。密码使用 Argon2id 加盐哈希，登录状态默认保留 7 天。
- 登录后可发布带封面的面经，仅作者可删除自己的帖子。删除会同时清理该帖的封面和所有用户的收藏、喜欢记录。
- 两种来源的面经都可喜欢或收藏，个人列表按操作时间倒序混排并标明来源。互动记录只保存在本站，不写回第三方面经接口。
- 可上传自定义头像，服务端会按照片方向旋转、裁剪并转存为 WebP。
- 兼容旧版页面留下的收藏、喜欢和私有预览数据，可在个人主页导入。

## 技术栈

- 前端：Vue 3、TypeScript、Pinia、Vue Router 4、Vant 4、Vite
- 后端：Node.js 24、Express 5、Node.js 内置 SQLite、Sharp、Multer
- 账号安全：Argon2id、随机会话令牌、HttpOnly Cookie、同源校验、请求限流
- 质量工具：Node.js Test Runner、ESLint、Prettier、vue-tsc

## 环境要求

- Node.js 24 或更高版本。项目使用 Node.js 内置的 `node:sqlite`，低版本可能无法启动。
- npm（通常随 Node.js 一起安装）。

## 快速开始

```bash
git clone https://github.com/unnomol/interview-planet.git
cd interview-planet
npm ci
npm run dev
```

打开 <http://127.0.0.1:5173/>，也可以直接访问 `/register` 和 `/login`。如果 5173 端口已被占用，请以终端输出的地址为准。

开发服务器同时提供页面和 `/api`，首次启动会自动创建 SQLite 数据库，不需要额外安装或启动数据库服务。使用 nvm 时，仓库根目录的 `.nvmrc` 指定了 Node.js 24，可先执行 `nvm use`。

构建并运行生产版本：

```bash
npm run build
npm start
```

默认地址为 <http://127.0.0.1:3000/>。`npm run build` 会先执行类型检查，再输出前端静态文件到 `dist/`。

## 配置

| 环境变量        | 默认值                      | 说明                                                                                                                                    |
| --------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`          | `3000`                      | `npm start` 启动的独立服务监听端口                                                                                                      |
| `HOST`          | `127.0.0.1`                 | `npm start` 的监听地址；容器或云平台中设为 `0.0.0.0`                                                                                    |
| `PLANET_DB`     | `server/data/planet.sqlite` | SQLite 数据库文件路径。上传文件保存在数据库文件同级的 `uploads/` 目录                                                                   |
| `PLANET_ORIGIN` | 未设置                      | 站点对外访问的完整来源，例如 `https://example.com`（末尾不加斜杠）。用于请求来源校验；以 `https://` 开头时，会话 Cookie 会启用 `Secure` |

项目不会自动读取 `.env` 文件，请通过 shell、进程管理器或容器注入环境变量。独立服务默认监听 `127.0.0.1`，由 `HOST` 控制；部署到服务器时，可先执行 `npm ci && npm run build`，再运行 `npm start`，并在同机配置 Nginx、Caddy 等反向代理提供 HTTPS，同时设置 `PLANET_ORIGIN`。也可以使用下方 Docker 方式部署。不要将 `server/data/` 或数据库文件暴露到 Web。

## Docker 部署

仓库提供 [Dockerfile](Dockerfile)，构建镜像时会安装依赖、执行类型检查并生成前端静态文件。容器默认设置 `HOST=0.0.0.0`、`PORT=3000` 和 `PLANET_DB=/data/planet.sqlite`。

```bash
docker build -t interview-planet .
docker run -d --name interview-planet \
  -p 3000:3000 \
  -v interview-planet-data:/data \
  -e PLANET_ORIGIN=http://localhost:3000 \
  interview-planet
```

打开 <http://127.0.0.1:3000/>。`/data` 卷保存 SQLite 数据库和上传文件；在云平台部署时，将持久卷挂载到 `/data`，并把 `PLANET_ORIGIN` 改成站点的实际 HTTPS 地址。

## 可用命令

| 命令                      | 作用                                                                                                   |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `npm run dev`             | 启动开发服务器，同时提供页面和 `/api`                                                                  |
| `npm run build`           | 执行类型检查，并把前端静态文件构建到 `dist/`                                                           |
| `npm run build:pages`     | 单独构建 GitHub Pages 演示版至 `dist-pages/`，不改动完整版的 `dist/`                                   |
| `npm run preview:pages`   | 预览刚构建的静态演示版，默认地址为 `http://127.0.0.1:4173/interview-planet/`                           |
| `npm start`               | 运行独立的 Express 服务，需先构建                                                                      |
| `npm run preview`         | 通过 Vite 预览构建产物及后端接口                                                                       |
| `npm run import:articles` | 从外部面经接口重新抓取数据，更新 `src/data/interviewLibrary.json`                                      |
| `npm test`                | 使用内存数据库和独立临时目录验证账号升级、帖子、图片、互动、重启持久化及旧版预览恢复，并检查面经库快照 |
| `npm run lint`            | 检查代码规范                                                                                           |
| `npm run type-check`      | 检查 TypeScript 和 Vue 模板类型                                                                        |
| `npm run format`          | 使用 Prettier 格式化代码                                                                               |

## 更新 GitHub Pages

发布源使用 `gh-pages` 分支根目录。运行 `npm run build:pages` 后，仅将 `dist-pages/` 内的静态文件（含 `.nojekyll`）部署到该分支。`main` 保留项目源码。若仓库改名，请同步调整 [Vite 配置](vite.config.ts) 中的项目子路径。演示版使用哈希路由，直接打开详情或刷新页面都无需服务端重写。

## 面经库数据

面经库的数据来自 [传智教育面经项目 h5 接口](https://s.apifox.cn/apidoc/docs-site/934563/api-20384521)，已保存为静态快照 [src/data/interviewLibrary.json](src/data/interviewLibrary.json)。接口列表本身需要 Bearer 登录；当前快照从接口返回的 545 条数据中保留了 193 篇有完整正文、通过标题和内容检查的面经。导入时会清理 HTML、筛选掉测试账号、重复标题、正文过短和明显被改乱的条目。

运行时不会请求这个第三方接口，登录 token 也不会进入浏览器，因此 GitHub Pages 和本机完整版使用同一份数据。需要刷新时：

```powershell
$env:INTERVIEW_API_USERNAME = '你的接口账号'
$env:INTERVIEW_API_PASSWORD = '你的接口密码'
npm run import:articles
```

也可以设置 `INTERVIEW_API_TOKEN` 跳过登录，或用 `INTERVIEW_API_BASE` 指向其他接口地址。脚本按接口的推荐顺序读取全部页，并更新静态快照。面经库文章版权归原作者所有；如要用于商业场景，请先确认授权。

## 数据与备份

- 默认数据库位于 `server/data/planet.sqlite`，用户上传的封面和头像位于 `server/data/uploads/` 下的 `posts/` 和 `avatars/`。修改 `PLANET_DB` 时，上传目录位于指定数据库文件同级的 `uploads/`。
- 数据库和上传目录都已排除在 Git 之外。迁移或备份前请停止服务，再一起复制数据库文件、相关 SQLite 文件和整个上传目录。
- 示例面经保留固定编号 1–10，正文和授权照片随前端代码分发；用户发布的新帖从新的编号开始，删除后不会复用旧编号。

- 收录文章的互动编号为 `library-原文编号`。完整版首次启动新版时自动增加 `library_reactions` 表，沿用已有账号和广场互动记录。

## 接口

前端通过 `src/api/auth.ts` 和 `src/api/community.ts` 访问同源 API。账号和互动请求使用 JSON，图片上传使用 `multipart/form-data`，密码不进入 URL。会话由浏览器通过 HttpOnly Cookie 携带。

| 请求                          | 成功结果                                                                                                 |
| ----------------------------- | -------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/register`     | 接收 `username` 和 `password`，创建用户及会话，返回 201                                                  |
| `POST /api/auth/login`        | 接收 `username` 和 `password`，校验后返回 200 并设置会话                                                 |
| `GET /api/auth/me`            | 返回 `{ user: { id, name, avatar } }`，游客返回 `{ user: null }`                                         |
| `POST /api/auth/logout`       | 接收空 JSON 对象，注销当前会话并清除 Cookie，返回 204                                                    |
| `GET /api/community`          | 返回当前用户及本人的收藏、喜欢 ID 列表、公开帖子和各帖子互动计数，游客的 `user` 为 `null`                |
| `POST /api/posts`             | 登录后提交 `title`、`company`、`job`、`type`、`summary` 和文件 `cover`，返回 201 和新帖子                |
| `DELETE /api/posts/:id`       | 仅允许登录作者删除自己的面经，成功返回 204，非作者返回 403，帖子不存在返回 404                           |
| `POST /api/reactions`         | 登录后提交字符串帖子编号 `id`、`kind`（`likes` 或 `favorites`）与布尔值 `active`，返回该类互动的实际总数 |
| `POST /api/profile/avatar`    | 登录后提交图片文件 `avatar`，返回新头像 URL                                                              |
| `GET /api/media/:group/:name` | 读取上传目录中由服务生成的 WebP 封面或头像                                                               |

接口错误通过 `message` 返回。输入不合法返回 400，账号或密码错误返回 401，用户名重复返回 409，超过频率限制返回 429。当前单进程服务会按 IP 限制注册请求和失败登录请求。

密码使用 Argon2id 加盐哈希，参数为 19 MiB 内存、2 次迭代、并行度 1，参考 [OWASP 密码存储指南](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)。会话令牌随机生成，数据库中仅保存摘要；服务端还会校验请求来源，参考 [OWASP 会话管理指南](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)。

## 项目结构

| 路径                          | 说明                                                       |
| ----------------------------- | ---------------------------------------------------------- |
| `server/`                     | Express API、SQLite 表结构、账号、社区、图片处理及接口测试 |
| `src/`                        | Vue 前端源码                                               |
| `src/api/`                    | 同源 API 封装                                              |
| `src/stores/community.ts`     | Pinia 账号、帖子和互动状态                                 |
| `src/views/`                  | 广场、详情、登录注册、个人主页等页面                       |
| `src/data/`                   | 示例面经、岗位与招聘类型目录，以及面经库快照               |
| `src/assets/`                 | 插画、头像和示例封面                                       |
| `docs/`                       | 第四章笔记、图片署名、许可和生成提示词                                 |
| `scripts/`                    | 运行时入口、旧版与演示数据测试、面经库导入脚本             |
| `Dockerfile`、`.dockerignore` | 容器镜像的构建配置                                         |

## 参与贡献

欢迎提交 Issue 和 Pull Request。开始前请阅读 [贡献指南](CONTRIBUTING.md)，并确保 `npm run lint`、`npm run type-check`、`npm test` 和 `npm run build` 全部通过。发现安全问题时请勿在公开 Issue 中披露细节，请先私下联系维护者。

## 许可

除特别注明外，本仓库的源代码与文档采用 [MIT License](LICENSE)。

`src/assets/posts/` 中的示例封面照片来自维基共享资源，分别采用 CC BY-SA 4.0 或 CC BY 2.0，署名、作品页和许可信息见 [照片来源](docs/post-covers.md)。这些照片不属于 MIT License 覆盖范围。其他第三方依赖遵循各自的许可证。
