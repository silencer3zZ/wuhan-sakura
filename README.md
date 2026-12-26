# 花开的这一站 · 武汉樱花季

## 阶段三 · 樱花季候车杂志

用支持 WebGL 2 的 Edge 或 Chrome 打开 index.html。页面内嵌 Three.js、OrbitControls 和所有绘制逻辑，无需联网或启动服务器。拖动旋转模型，滚轮缩放。系统开启减少动态效果时会略过开场推近。

默认打开夜樱 22:00。可点选晴樱 09:00、暮樱 18:00、夜樱 22:00，或拖动樱花滑块连续改变时间。选中滑杆后可用方向键逐分钟调整，Home 和 End 跳转到起点和终点。开启减少动态效果时会直接切换至所选时间。

点击站亭内的竖版海报或木条长椅可进入「樱花季 · 候车杂志」。使用上一页、下一页、左右方向键或横向滑动翻页。点击返回站台或按 Esc，镜头会回到进入前的角度和距离。当前海报保留在站亭，重新加载页面从东湖篇开始。开启减少动态效果时会略过飞行和卷页动画。

四张水彩海报随页面在本机后台绘制，首次打开时可能需要几秒钟。推荐使用近期版本的浏览器，支持 WebGL 2、OffscreenCanvas 和 Web Worker。

## 文件

- index.html 为独立成品，可单独复制。
- posters 目录包含四张 1536 × 2400 的海报原图。shots 目录中 read 开头的文件为 1920 × 1200 的阅读界面截图。
- src/prints.js 和 src/print-worker.js 负责四幅水彩画及其排版。src/magazine.js 管理点击、镜头和翻页状态，src/paper.js 负责卷页与阴影。
- shots 目录内的 05-day、06-sunset、07-night 是同一视角的三时段截图，01 至 04 为阶段一留档。
- src/config.js 管理配色、树冠、巴士、花雨、时段光影及镜头参数。
- src/time.js 管理时间控件、灯组、天空、雾、车漆与花色的连续过渡。
- src/main.js 管理相机、场景及帧循环。src/finish.js 负责接触阴影和高光扩散。
- src/bus.js、src/stop.js 和 src/trees.js 构建模型，src/rain.js 管理花瓣对象池。
- src/art.js、src/kit.js 提供程序化绘图和建模方法，src/page.html 负责页面排版。

## 开发

使用 Node.js 22 或更高版本。首次开发运行 npm install，之后运行 npm run build。构建时会先检查本机已有的 esbuild，再使用项目依赖。使用已安装 Edge 的电脑运行 node test.js 可检查相机和页面排版。运行 node test-time.js 可检查时段按钮、过渡、滑杆、模拟触摸和离线运行。运行 npm run shots 会重拍三张时段对比图。运行 node test-magazine.js 会检测两处阅读入口、翻页、镜头还原、横向滑动和返回操作，并重拍四张阅读截图、导出海报原图。所有资源均在本地生成，花瓣随时间移动，重新拍摄时位置会有变化。

三个阶段的 Git 标签依次为 stage-1、stage-2 和 stage-3。可用 git archive stage-3 -o restore-stage-3.zip 导出本版本，也可将对应归档解压到新目录。
