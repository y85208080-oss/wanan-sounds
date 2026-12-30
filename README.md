# 晚安片刻

面向手机的中文自然声音馆，基于 [Moodist](https://github.com/remvze/moodist) 改造。

- 完整的 84 种中文声音，可自由组合、逐个调整音量。
- 收藏、保存混音、总音量与睡眠定时，结束前 10 秒渐弱。
- 单屏手机布局，首页、声音馆与混音三个页面。
- 静音风景视频背景、磨砂玻璃面板、小幅度滑动模糊。
- 支持暂停动效及系统减少动态效果设置。

## 本地运行

Node.js 24 或更高版本。

```sh
npm install --ignore-scripts
npm run dev
```

生产构建使用 `npm run build`，本地检查使用 `npm run preview`。

## 发布

仓库 Settings → Pages → Source 选择 GitHub Actions，再运行 Publish sleep app 工作流。工作流会自动处理 GitHub 项目路径。

预计地址为 https://y85208080-oss.github.io/wanan-sounds/ ，需工作流部署成功后才能访问。

## 修改入口

- `src/components/mobile/mobile-app.tsx`：中文界面、DIY 混音与计时。
- `src/components/mobile/scene-background.tsx`：视频播放与场景。
- `src/styles/mobile-app.css`：磨砂玻璃、布局和过渡。
- `public/videos/forest-lake.mp4`：静音背景视频。
- `src/data/sounds`：中文声音分类与资源映射。

## 来源与验证

原项目 MIT 许可证保留于 LICENSE；原说明和音频来源见 [README.upstream.md](README.upstream.md)。新增视频为 AI 生成的静音素材。参考界面仅用于视觉方向，不包含参考站点的媒体素材。

本地已检查 84 种声音入口、定时结束、视频帧变化和四种手机尺寸。实际手机表现和线上首屏加载仍需验收。构建会提示主脚本体积偏大；声音与视频不随页面一次性预缓存。
