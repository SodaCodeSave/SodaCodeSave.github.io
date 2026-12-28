# Soda 独立个人主页

原生 HTML/CSS/Canvas/JavaScript，所有字体、头像和 Hugeicons 图标均内嵌；无运行时 CDN。更改 `index.html.txt`、`field.js`、`main.js` 或样式后执行：

```
node personal-realm/build.cjs
pnpm build
```

生成 `home.html.txt` 供 Astro 根路由直接导入。原博客首页保留在 `/blog/`，文章、工具、语言版本、Beta 及既有 CI 不变。Hugeicons 官方免费描边图标版本和 MIT 许可证见 assets/hugeicons-LICENSE.txt；字体许可证同目录。
