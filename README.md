# 极简导航页

一个单文件的浏览器起始页：大时钟 + 居中搜索框 + 底部一句诗。电脑、手机（含横屏）都能用，支持浅色/深色主题。

## 特点

- **单文件**：整个页面只有 `index.html`，图标、字体、必应轮廓全部以 base64 内嵌，没有外链请求，断网也能正常显示。
- **静默即留白**：不点击时只有一个空胶囊，中间显示「搜索」二字；点击后「搜索」消失、底色加深、胶囊纵向增高 1.2 倍，左右两侧图标淡入。
- **三个引擎**：默认 Bing，点击左上角图标在 Bing → Google → Baidu 之间循环，选择记在 localStorage。
- **搜索逻辑**：直接输入 `github.com` 这类域名会补 `https://` 打开；输入 `https://...` 直接跳转；其余走当前搜索引擎。
- **快捷键**：`/` 聚焦搜索框，`Esc` 清空并失焦。
- **响应式**：手机竖屏时钟 56px、整组内容上移 17vh；手机横屏图标缩到 48px 并收紧间距；桌面端时钟 34–62px 随视口放大。

## 部署到 GitHub Pages

1. 新建仓库，把本目录下的文件全部传到仓库根目录（`index.html` 必须在根目录）。
2. 仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`，目录 `/ (root)`，保存。
3. 等 1–2 分钟，访问 `https://<用户名>.github.io/<仓库名>/`。

用命令行也可以：

```bash
git init
git add .
git commit -m "init: minimal start page"
git branch -M main
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

## 文件说明

```
index.html              页面本体（唯一必需文件）
assets/icon.png         左上角 logo 透明底·黑色版（源文件，页面已内联）
assets/icon-dark.png    左上角 logo 透明底·白色版（深色主题用）
assets/bing-mask.png    必应图标的轮廓蒙版（页面已内联）
assets/nunito-800.woff2 时钟字体 Nunito 800（页面已内联）
.nojekyll               告诉 GitHub Pages 不要跑 Jekyll 处理
```

`assets/` 里的四个文件只是留档，删掉也不影响页面运行。

## 想改哪里

| 想改的东西 | 位置 |
| --- | --- |
| 底部诗句 | HTML 里 `<p class="quote">「有情人好聚好散」</p>` |
| 默认搜索引擎 | JS 里 `var idx = 0;`（0=Bing，1=Google，2=Baidu） |
| 搜索引擎地址 | JS 里 `ENGINES` 数组 |
| 搜索框圆角/高度/颜色 | CSS 变量 `--pill`、`--pill-hover`、`--pill-focus`，以及 `form` 的 `height` |
| 主题色、暗色模式 | CSS `:root` 与 `@media (prefers-color-scheme: dark)` |
| 左上角 logo | `<link rel="icon">`、`<source srcset>`、`<img src>` 三处 base64 |

## 说明

字体 Nunito 以 SIL Open Font License 发布；各搜索引擎图标为对应品牌的商标，仅作识别用途。