# 一点点治愈 · 微信小游戏原生移植预览版

基于 HTML5 v2.2.0 / 40 关现有项目制作。微信小游戏使用 game.js / game.json，编译类型 game。并非普通 WXML 小程序。

## 导入与审核

1. 解压 ZIP，在微信开发者工具选择「小游戏 → 导入项目」，项目目录为 minigame。
2. 将 project.config.json 的 touristappid 替换成个人小游戏账号的真实 AppID（也可以在导入界面选择真实 AppID）。
3. 确认开发者工具基础库版本及所有分包正确识别，运行并扫码预览 iOS 与 Android。
4. 真机核对触摸坐标、横屏安全区域、所有关卡、音量、振动、后台恢复、存档、首次加载及分包失败重试。
5. 产品资料、类目、备案及发行资质由微信公众平台实际账号决定；测试通过后通过开发者工具上传，然后在后台提交审核。

## 实现与测试边界

- 完整 40 关配置，原版背景、鲸鱼 SVG 分帧、清洁纹理和多数关卡道具来自原始项目，拆为主包及七个资源分包。
- 清除、分类、洗刷、马掌两阶段、肥皂切割；最后六关使用原版 workshop 函数，Canvas SVG 适配器渲染。
- 本地关卡解锁、声音开关、语言、上次关卡存档，离线游戏资源，背景播放与基础音效。
- 不依赖 Playgama/网页 DOM/WebView/外部游戏域名。广告、微信开放数据域、云存档未接入。
- 已使用 Node Canvas 兼容模拟运行全部 40 关首帧、清洁层及六个 workshop 的通关规则。本机缺少微信开发者工具与完整 Chromium，无法确认微信真机兼容或做逐帧视觉对照。
- 网页的部分 CSS 动画、角色脸部变化（除鲸鱼及原 workshop）、精细音效、拖动质感、引导和后期奖励表现尚未全部还原。该工程为可导入联调版本，不能视作已通过提审或 100% 效果还原的最终发布包。
- 文案默认简体中文，支持网页原有英文和俄文关卡名称；部分 workshop 动态提示仍使用中文。

## 音乐授权

Cattails by Kevin MacLeod (incompetech.com), CC BY 4.0.
https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100743
https://creativecommons.org/licenses/by/4.0/
