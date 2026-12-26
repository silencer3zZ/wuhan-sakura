# 花开的这一站 · 武汉樱花季

## 阶段一 · 夜樱微缩景观

用支持 WebGL 2 的 Edge 或 Chrome 打开 index.html。页面内嵌 Three.js、OrbitControls 和所有绘制逻辑，无需联网或启动服务器。拖动旋转模型，滚轮缩放。系统开启减少动态效果时会略过开场推近。

本版包含夜樱灯光、动态花瓣、微缩场景、标题及基础相机控制。候车亭内展示的是静态东湖海报。时段、杂志翻阅、车票与其余交互按后续阶段制作。

## 文件

- index.html 为独立成品，可单独复制。
- shots 目录包含全景、巴士、候车亭、树冠四张 1920 × 1200 的实时渲染截图。
- src/config.js 管理配色、树冠、巴士、花雨、夜景灯光及镜头参数。
- src/main.js 管理相机、场景及帧循环。src/finish.js 负责接触阴影和高光扩散。
- src/bus.js、src/stop.js 和 src/trees.js 构建模型，src/rain.js 管理花瓣对象池。
- src/art.js、src/kit.js 提供程序化绘图和建模方法，src/page.html 负责页面排版。

## 开发

使用 Node.js 22 或更高版本。首次开发运行 npm install，之后运行 npm run build。构建时会先检查本机已有的 esbuild，再使用项目依赖。使用已安装 Edge 的电脑运行 node test.js 可检查相机和页面排版。运行 npm run shots 会重拍四个机位。所有资源均在本地生成，花瓣随时间移动，重新拍摄时位置会有变化。

阶段一的 Git 标签为 stage-1。可用 git archive stage-1 -o restore-stage-1.zip 导出此版本，也可直接将归档解压到新目录。
