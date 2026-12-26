# 花开的这一站 · 武汉樱花季

## 阶段四 · 樱花车票

用支持 WebGL 2 的 Edge 或 Chrome 打开 index.html。页面内嵌 Three.js、OrbitControls 和所有绘制逻辑，无需联网或启动服务器。拖动旋转模型，滚轮缩放。系统开启减少动态效果时会略过开场推近。

默认打开夜樱 22:00。可点选晴樱 09:00、暮樱 18:00、夜樱 22:00，或拖动樱花滑块连续改变时间。选中滑杆后可用方向键逐分钟调整，Home 和 End 跳转到起点和终点。开启减少动态效果时会直接切换至所选时间。

点击站亭内的竖版海报或木条长椅可进入「樱花季 · 候车杂志」。使用上一页、下一页、左右方向键或横向滑动翻页。点击返回站台或按 Esc，镜头会回到进入前的角度和距离。当前海报保留在站亭，重新加载页面从东湖篇开始。开启减少动态效果时会略过飞行和卷页动画。

四张水彩海报在本机绘制，首次打开时可能需要几秒钟。浏览器不支持 OffscreenCanvas 时，页面会改用普通画布。

点击巴士，等信封打开后，按住粉色副券向右下方拉动。拉动不足 70% 时松开，纸张会弹回。达到 70% 时副券脱离，主票盖章。按 Esc 或点右上角的 × 返回，再点巴士可以重新领票。键盘用户可用 Tab 选中领票入口或副券，按回车操作。

纪念日期固定为 2026.03.25，时间取领票时的场景时间。票面在 16:00 前标注晴樱，16:00 起为暮樱，19:30 起为夜樱。

## 文件

- index.html 为独立成品，可单独复制。
- src/ticket.js 处理领取、拖动和回弹，src/ticket-stage.js 负责信封、纸张形变与花瓣，src/ticket-art.js 和 src/prints.js 绘制票面与印章。shots 目录内 ticket 开头的文件为车票截图。
- src/config.js 的 ticket 项设置车票尺寸、齿孔位置、检票阈值及开场时长。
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

运行 node test-ticket.js 可检测桌面拖动、反向拖动、临界点回弹、检票、触屏操作和重新领票，并重拍车票截图。附加 draft 参数可预览截图。运行 node test-ticket.js webkit 可用本机 Playwright WebKit 检测竖屏领票和键盘检票，非默认安装路径可通过 WEBKIT_EXECUTABLE 指定。

四个阶段的 Git 标签依次为 stage-1、stage-2、stage-3 和 stage-4。可用 git archive stage-4 -o restore-stage-4.zip 导出本版本，也可将对应归档解压到新目录。
