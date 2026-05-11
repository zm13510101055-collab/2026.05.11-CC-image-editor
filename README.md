# 图片编辑工具

公司内部使用的在线图片编辑工具。支持调整图片尺寸、添加 LOGO 水印，所有处理均在浏览器本地完成，不上传服务器。

## 功能

- 上传图片
- 设置目标宽度 / 高度（按 cover 模式裁剪居中）
- 上传 LOGO 并选择位置（左上 / 右上 / 居中 / 左下 / 右下）
- 调整 LOGO 大小（占图片宽度的百分比）
- 调整 LOGO 透明度
- 导出 PNG / JPG 并下载

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:5173 即可使用。

## 构建

```bash
npm run build
```

构建产物在 `dist/` 目录。

## 部署

### Vercel

1. 把项目推到 GitHub
2. 在 Vercel 中导入仓库
3. Framework 选择 Vite，其它保持默认

### Cloudflare Pages

1. 把项目推到 GitHub
2. 在 Cloudflare Pages 创建项目并连接仓库
3. Build command: `npm run build`
4. Build output directory: `dist`

## 技术栈

React 18 + Vite 5 + 原生 Canvas，无任何图像处理服务端依赖。
