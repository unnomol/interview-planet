# 面试星球

桌面端面经社区，前端使用 Vue 3、TypeScript、Pinia、Vue Router 4 和 Vant 4。Node.js、Express 和 SQLite 管理账号、公开面经、收藏和喜欢。用户上传的封面和头像保存在运行服务的电脑上。

## 桌面界面

深色宇宙主题的颜色、圆角、焦点样式和双栏宽度集中在 [全局样式](src/styles.css)。广场与个人主页共用星环背景，登录注册页使用独立的宇航员背景。十篇示例面经各自引用一张 [本地实拍照片](src/assets/posts)，列表与详情共用同一封面。详情页可点击封面放大，摄影署名和许可见正文下方。参见 [照片来源](docs/post-covers.md) 和 [背景及头像说明](docs/artwork.md)。

广场支持关键词搜索、岗位和招聘类型筛选，以及推荐、最新和热门排序。个人主页分为我的面经、我的收藏和我的喜欢。可用 Tab 键导航，按 Esc 可关闭账号菜单、写面经和更换头像弹窗。

## 本机启动

当前电脑已装好依赖。打开 PowerShell 运行以下命令。开发服务在同一端口提供页面和 `/api` 接口，无需另外启动数据库。

```powershell
Set-Location -LiteralPath 'F:\WebProject'
npm.exe run dev
```

通常可打开 [面经广场](http://127.0.0.1:5173/)、[注册页](http://127.0.0.1:5173/register) 和 [登录页](http://127.0.0.1:5173/login)。如果端口已占用，请以终端输出为准。

本机的 Nodist 会优先匹配循环调用的 `npm.cmd`，使用 `npm.exe` 可直接启动。项目根目录的 `.node-path` 仅在本机指定 `D:\node\node.exe`，用于运行带内置 SQLite 的 Node.js 24，不改变全局 Node 版本。其他电脑建议使用 Node.js 24，执行 `npm ci` 和 `npm run dev`。如果系统默认已是 Node.js 24，无需配置 `.node-path`。

## 发布和个人主页

- 登录后点击「写面经」，填写内容并从电脑选择相关实拍封面。可以预览、更换或移除图片。点「发布面经」后，所有访客都能在广场和详情页阅读。
- 在「个人主页 → 我的面经」或自己的面经详情页点击「删除」，核对标题后再点击「确认删除」。取消或按 Esc 可保留原帖。删除不可撤销，正文、上传的封面以及所有人对该帖的收藏和喜欢都会被清理。其他人的帖子和示例面经不提供删除入口。
- 登录后可独立收藏或喜欢任意一篇面经，再次点击可取消。个人主页按最近操作时间列出自己的记录。访客只看到总数，点击互动按钮会引导登录。
- 在「个人主页」点击头像上的相机图标，从电脑选择照片，核对圆形预览后点击「保存头像」。新头像会同时显示在导航栏、个人主页和该账号已发的面经上。
- 封面和头像支持 JPG、PNG、WebP，单张最大 12 MB，解码上限为 6400 万像素。服务端校验、按照片方向旋转并转存为 WebP。封面等比缩小至最长边 1920 像素以内，头像居中裁成 320 × 320 像素。电脑上的源文件保持不变。

## 账号与数据

- 用户名为 2–14 个字符，可用中文、字母、数字、下划线和短横线。服务端会去除首尾空白、执行 NFKC 规范化并转小写判断重名。
- 密码为 8–128 位，不能全为空格。注册时需确认密码。注册成功后自动登录，访问受保护页面时会在登录后返回原页面。
- 登录状态默认保留 7 天。刷新页面、重启本地服务后仍可恢复有效会话。点击头像菜单中的「退出登录」可立即结束当前浏览器的会话。
- SQLite 文件位于 `server/data/planet.sqlite`。启动时自动建表并为原账号补充头像地址字段。`users` 保存账号、密码哈希、默认头像编号和上传头像地址，`sessions` 保存会话，`posts` 保存帖子和封面地址，`reactions` 按用户、帖子和操作类型去重。退出登录只结束会话。
- 用户封面在 `server/data/uploads/posts/`，头像在 `server/data/uploads/avatars/`。数据库和上传目录都已排除在 Git 之外。改用 `PLANET_DB` 时，上传目录位于指定数据库文件旁的 `uploads/`。迁移或备份前先停止服务，再一起复制数据库、相关 SQLite 文件和整个上传目录。
- 删除后保留已使用的帖子编号，避免旧链接指向其他面经。若封面文件暂时被占用，接口会停止提供该图片，服务重启时会重试清理。
- 示例面经保留固定编号 1–10，正文和授权照片仍由前端提供。显示的互动总数由示例初始值和用户实际操作数相加得到。新发布的帖子从零开始计数。
- 如果旧版标签页中还留有同一账号的临时数据，个人主页会提示「导入收藏和喜欢」。原来的私有预览可以逐篇「继续编辑」，确认发布后才公开。旧预览关联的收藏和喜欢可在发布后导入。请在关闭旧标签页前处理，已经清空的浏览器临时数据无法恢复。

## 接口

前端通过 `src/api/auth.ts` 和 `src/api/community.ts` 访问同源 API。账号和互动请求使用 JSON，图片上传使用 `multipart/form-data`，密码不进入 URL。会话由浏览器通过 HttpOnly Cookie 携带。

| 请求 | 成功结果 |
| --- | --- |
| `POST /api/auth/register` | 接收 `username` 和 `password`，创建用户及会话，返回 201 |
| `POST /api/auth/login` | 接收 `username` 和 `password`，校验后返回 200 并设置会话 |
| `GET /api/auth/me` | 返回 `{ user: { id, name, avatar } }`，游客返回 `{ user: null }` |
| `POST /api/auth/logout` | 接收空 JSON 对象，注销当前会话并清除 Cookie，返回 204 |
| `GET /api/community` | 返回当前用户及本人的收藏、喜欢 ID 列表、公开帖子和各帖子互动计数，游客的 `user` 为 `null` |
| `POST /api/posts` | 登录后提交 `title`、`company`、`job`、`type`、`summary` 和文件 `cover`，返回 201 和新帖子 |
| `DELETE /api/posts/:id` | 仅允许登录作者删除自己的面经，成功返回 204，非作者返回 403，帖子不存在返回 404 |
| `POST /api/reactions` | 登录后提交字符串帖子编号 `id`、`kind`（`likes` 或 `favorites`）与布尔值 `active`，返回该类互动的实际总数 |
| `POST /api/profile/avatar` | 登录后提交图片文件 `avatar`，返回新头像 URL |
| `GET /api/media/:group/:name` | 读取上传目录中由服务生成的 WebP 封面或头像 |

接口错误通过 `message` 返回。输入不合法返回 400，账号或密码错误返回 401，用户名重复返回 409，超过频率限制返回 429。当前单进程服务按 IP 限制 15 分钟内的注册请求和失败登录请求。

密码用 Argon2id 加盐哈希，参数为 19 MiB 内存、2 次迭代、并行度 1，参考 [OWASP 密码存储指南](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)。会话随机生成，数据库中仅保存摘要。Cookie 使用 HttpOnly 和 SameSite=Lax，服务端还会校验请求来源，参考 [OWASP 会话管理指南](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)。

## 检查、构建与运行

| 本机命令 | 作用 |
| --- | --- |
| `npm.exe test` | 使用内存库和独立临时目录验证账号升级、帖子、图片、互动、重启持久化及旧版预览恢复 |
| `npm.exe run lint` | 检查代码规范 |
| `npm.exe run type-check` | 检查 TypeScript 和 Vue 模板类型 |
| `npm.exe run build` | 检查类型并输出前端静态文件到 `dist/` |
| `npm.exe start` | 构建后运行独立的 Express 服务，默认地址为 `http://127.0.0.1:3000/` |
| `npm.exe run preview` | 通过 Vite 预览构建产物及后端接口 |

本机服务默认只监听回环地址。部署时需要运行 Node.js 后端。可通过服务端环境变量 `PORT` 设置独立服务端口，通过 `PLANET_DB` 指向持久化 SQLite 文件。使用 HTTPS 反向代理时，请设置 `PLANET_ORIGIN` 为网站的完整来源（如 `https://example.com`，末尾不带斜杠）以启用 Secure Cookie，且不要公开数据库目录。

## 代码位置

| 位置 | 用途 |
| --- | --- |
| `server/db.js` | SQLite 连接与表结构 |
| `server/auth.js` | 注册、登录、会话与错误处理 |
| `server/index.js` | Express 提供 API、静态文件和前端路由回退 |
| `server/community.js` | 公开面经、头像和用户互动接口 |
| `server/images.js` | 文件上传、转码、落盘和读取 |
| `server/auth.test.js`、`server/community.test.js` | 账号与社区接口集成测试 |
| `src/stores/community.ts` | Pinia 账号状态、帖子与互动数据同步 |
| `src/router.ts` | 页面路由与登录跳转 |
| `src/views/AuthView.vue` | 注册、登录和表单提示 |
| `src/data/interviews.ts` | 广场示例数据 |
| `src/assets/` | [星球插画和头像的生成说明](docs/artwork.md) |
