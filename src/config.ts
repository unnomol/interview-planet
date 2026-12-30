// 仅 GitHub Pages 构建启用浏览器演示，开发环境和容器继续连接本机后端。
export const isDemo = import.meta.env.MODE === 'pages'
export const logoUrl = import.meta.env.BASE_URL + 'planet.svg?v=2'
