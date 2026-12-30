# 织出一张票 · 夜蛾入场券

一张带孔纸卡从读头下经过，四种纱线织出夜蛾。裁刀切下票面，圆印落在票根上。这道 Visual Coding 视频题把一支静音片头和可换版的分镜台放在同一个目录中。

**观看**　[播放 18 秒成片](review/loom-18.mp4)　·　[打开离线分镜台](app/index.html)　·　[按项验收](review/rubric.md)

![默认分镜台](review/editor.png)

## 视频题的检查入口

成片由 24 列、16 行的纹卡驱动。检查任一孔时，在图案页选中格子并定位读入，再定位织入。跳转过程中看读头和梭子分别经过哪一行，最后在第 416 帧检查同一位置的票纹。更改一个孔，重放相应镜头并重新导出。纹卡、逐行记录、五镜时间轴、可编辑工程、成片与逐帧输出共同构成这道题。

## 交付结构

| 目录 | 用途 |
|---|---|
| brief | [三轮模拟委托与逐镜时间表](brief/commission.md) |
| input | [纹卡原稿](input/cards.csv)、[独立读卡程序](input/reader.cjs)、[本次读取记录](input/run.csv)、[离线输入](input/source.js)、[字段和来源](input/guide.md) |
| app | [入口](app/index.html)、[页面样式](app/studio.css)、[编辑与传输](app/studio.js)、[逐帧状态](app/model.js)、[图形部件](app/art.js)、[织机与材质](app/mill.js)、[五镜绘制](app/film.js)、[视频封装](app/video.js)、[复核脚本](app/verify.cjs) |
| review | [成片](review/loom-18.mp4)、[20 项是非验收](review/rubric.md)、[开发与实测记录](review/validation.md)、[首帧原画](review/draft.png)、[八张原画](review/stills/)、桌面和窄屏换版截图 |

## 离线启动与换版

解压后保留目录。使用支持 Canvas 2D 和 WebP 编码的近期 Chromium 浏览器打开 `app/index.html`。网页使用普通本地脚本，构建步骤为零。运行和完整 WebM 导出只需浏览器。建议 Windows 上安装有中文系统字体的环境，留出足够空间保存约 66 MB 的整片文件。窄屏可以纵向滚动，桌面操作更方便。

1. 点播放或直接点画面。分镜按钮跳到镜头首帧。时间码按分、秒、帧输入。按左右键逐帧，1 至 5 选镜，Home 和 End 到首尾。聚焦普通输入框时保留原生按键。
2. “仅本镜”限定预览范围。循环和速度只影响预览。七个事件按钮直达读卡、半幅、织成和加工时刻。选择第 215 帧，可看到第八行刚织完，累计 122 孔。
3. 在票面页改券名与四位券号，点“应用文字”。点配色立即生效。纹卡页先选色，点格子或聚焦后用方向键和空格落笔。底色清孔，镜像一次改两格。选定格子后可在“定位读入”和“定位织入”之间切换，分别检查该行计数和该格首次织入的画面。点“查看成片定版”跳至第 416 帧。
4. 撤销、重做支持最近 80 次编辑。“初始版”恢复设计，保留当前帧。工程菜单保存已应用的 JSON 设计，导入有效工程可继续编辑。关页前请保存。读数页可下载本版 CSV。
5. “单帧 PNG”保存当前画面。“导出 WebM”渲染第 0 到 431 帧，包含全部镜头，24 fps，1280 × 720，静音。导出时保持页面可见，可随时取消。浏览器依据帧号写入时间，慢速设备只影响等待时长。

## 重制与复核

在目录根部使用 Node.js 18 或更高版本执行以下命令。程序仅使用内置模块，第一条对照输入与真实读卡结果，第二条检查时间轴、数据、异常输入和交付版 MP4 的视频轨与样本表。

```sh
node input/reader.cjs
node app/verify.cjs
```

期望末行含 `RESULT PASS`。复核程序固定了原版的验收数据。若另做纹卡原稿，可在工作副本里编辑 `input/cards.csv`，再运行 `node input/reader.cjs --write` 更新 `run.csv` 与 `source.js`。平时换版用网页的工程保存即可。

随附成片直接从 432 张无损画布图像编码为 H.264。交付版使用 24 fps、libx264、slow、CRF 14、yuv420p。可选的 [制片脚本](app/master.cjs) 需在本地另备 Playwright、Chromium 与支持 libx264 的 FFmpeg。预先安装浏览器并将 FFmpeg 放进 PATH，执行下列命令，可重制默认设计和逐帧 PNG。使用新的输出名和空帧目录，预留约 1 GB 空间。

```sh
node app/master.cjs new-print.mp4 new-frames
```

网页内换版后，可直接使用导出的 WebM，或按下例将当前设计另存为 MP4。替换命令中的四位票号即可。

```sh
ffmpeg -i loom-0081-18s.webm -an -map_metadata -1 -vf "settb=1/24,setpts=N,format=yuv420p" -r 24 -c:v libx264 -threads 3 -preset slow -crf 14 -movflags +faststart edited.mp4
```

## 在新目录复验编辑器

可选的 [浏览器复测](review/browser.cjs) 从本地文件打开网页，检查时间码、反向定位、尾镜 16 帧定格、PNG 和 CSV 下载、改版、撤销、重做、有效与损坏工程载入、分镜循环与取消导出。测试环境另备 Playwright 1.62.1 与 Chromium，浏览器路径可设在 PW_BROWSER。默认 1366 与 390 像素宽。运行 `node review/browser.cjs --all` 增测 320 与 1024，完成时输出 BROWSER PASS。

同版浏览器且系统字形一致时，可追加 `--pixels`。此项逐像素对比下载帧与 [018](review/stills/018.png)、[108](review/stills/108.png)、[215](review/stills/215.png)、[287](review/stills/287.png)、[345](review/stills/345.png)、[416](review/stills/416.png)。跨系统的字体与图形栅格化差异可用同机逆序寻址和定格检查复核。

## 制作署名与授权

署名为 **夜织所 · AI 辅助原创项目**。夜织所是本题设计的虚构展览品牌。需求按实际影像与前端项目的工作步骤编写。纹卡与影像内容为原创，读卡数据来自随包小程序实际运行的事件计数。标志、纸带、线筒、梭子、纹样、印章和票面由代码绘制。画面中没有真实持票人。工程采用系统字体，交付内容仅含自制文字、素材、代码和输出。浏览器、Node、Playwright、FFmpeg 为运行或验证工具，由使用环境提供。

在交付方可授权的权利范围内，授予委托方及其指定下游使用者全球、永久、非独占、免版税、可转授权的使用许可，覆盖题面、输入、程序、网页、影像、截图、记录和评分材料。允许商业使用、复制、分发、展示、修改、翻译、改写、加工、制作衍生作品、构建数据集、AI 模型训练、微调、评测和基准测试。
