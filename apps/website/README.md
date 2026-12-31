# Paper Maker 官网

[线上官网](https://wqlttt.github.io/paper-maker/) · [部署工作流](../../.github/workflows/pages.yml)

在项目根目录运行 `node scripts/build-site.mjs`，再运行 `node --test scripts/site.test.mjs`。将 `dist/website` 作为静态站点提供即可预览。页面支持 GitHub Pages 的项目子目录。导出的站点仅含页面、公开素材和三种示例题录。

直接打开原始 [index.html](index.html) 时，下载按钮使用工程目录中已生成的 `demo/` 压缩包。发布时脚本会切换为版本明确的 GitHub Releases 地址。官网工作流读取最近一次同时含两个压缩包及 SHA-256 校验文件的公开版本，首次发版前，演示、原文链接和题录下载正常开放，安装包入口显示构建进度。

官网相关 PR 只构建和测试。官网改动推送到 `main` 或[桌面预览版发布](../../.github/workflows/release.yml)成功后才自动部署。普通桌面 CI 和手动试打包不会更新官网。构建时会生成 `download/macOS-arm64/` 和 `download/Windows-x64/` 两个固定入口，供项目 README 使用。可设置 `PUBLISHED_TAG` 为已发布标签或 `pending`，在构建和测试时模拟已有版本或尚未发版。

## 素材

- [品牌标志](assets/mark.svg) 直接沿用 [桌面端原文件](../desktop/public/mark.svg)。导航、页脚和浏览器图标共用它。
- [首页实录](assets/tour.mp4) 通过独立的浏览器上下文录制桌面版界面，使用六篇公开题录、Transformer 原文和英文样稿。视频长 88 秒，全程配中文字幕，无音轨。翻译、AI 精简回复和解析分段使用本地样例。问答中的温度滑杆、写入稿件和图表引用联动均通过应用界面操作。[封面](assets/library.webp) 取自开场的文献库。
- 高清版为 1920 × 1200，30 fps。手机、窄屏和省流量模式优先使用[流畅版](assets/tour-mobile.mp4)，800 × 500，20 fps。两版均在播放时才请求视频，可在缓冲时切换流畅版。每章起点都有关键帧，构建时会给视频和封面附上内容摘要，避免旧缓存与新章节错位。
- [AI 互动示例](index.html#ai) 在网页本地模拟精简、润色、续写、撤销和按段翻译。交互问答用与桌面版一致的四个分数和温度范围计算 Softmax。官网不需要模型配置，也不发送任何模型请求。
- [互动样稿](index.html#writing) 以稿件中的顺序分别计算公式、图片与表格编号。图示使用同一组示例数据绘制，录屏使用对应的 PNG，网页版直接使用内嵌 SVG。
- [模板预览](assets/templates/) 使用应用现有的八种缩略图和对应的 PDF 样稿。图标使用 Lucide，见[许可说明](assets/lucide-LICENSE.txt)。
- [首屏插画](assets/paper-flight.webp) 由内置 ImageGen 生成，保存为透明背景的 WebP。纸飞机上的文字是插画细节。

## 重新录制演示

在仓库根目录运行。录制需要桌面端依赖、Chrome、Poppler 的 `pdftotext`、带 libx264 的 FFmpeg、`cwebp` 和中文字体。将[示例清单](../../output/pdf/AI%20论文/papers.json)中 [Attention Is All You Need v7](https://arxiv.org/pdf/1706.03762v7) 的 PDF 放在 `output/pdf/AI 论文/Transformer.pdf`。该文件只在本地读取。脚本用独立的示例数据和模拟的桌面接口，不访问个人资料库、凭据或在线服务。

```sh
pnpm --dir apps/desktop install --frozen-lockfile
pnpm --dir apps/desktop build:desktop
node scripts/tour/record.cjs --plan
node scripts/tour/record.cjs
node scripts/tour/render.cjs
```

1. [场景](../../scripts/tour/scene.cjs) 加载示例题录、样稿与 PDF，复用本站图形。`--plan` 只走一遍[操作脚本](../../scripts/tour/record.cjs)，核对选区、写入结果、图注和两处交叉引用，预演截图保存在 `dist/tour/rehearsal`。
2. 正式录制将原始帧、指针轨迹和图号位置记录在 `dist/tour`。[合成脚本](../../scripts/tour/render.cjs) 添加镜头、点击提示、图号高亮和字幕。可先加 `--preview` 抽查关键画面。字体无法识别时可用环境变量 `TOUR_FONT` 指定已安装的中文字体。
3. 核对 `dist/tour` 中的两个成片后，将 `tour.mp4`、`tour-mobile.mp4` 和 `library.webp` 一并复制到 `apps/website/assets`。中间产物留在 `dist`，不进入仓库。如调整了时间轴，记得更新 `index.html` 的章节、播放器时长与 `scripts/site.test.mjs`。

| 时间 | 操作 |
| --- | --- |
| 00:00 | 搜索 Transformer 并打开论文 |
| 00:04.2 | 对照 PDF 和正文，只翻译一段 |
| 00:10.5 | 调节温度，观察四个词元的注意力分布 |
| 00:19.9 | 插入引用，选中英文句子并采用精简建议 |
| 00:41 | 用分数与根号控件输入公式 |
| 00:50.2 | 在两张图之间插入曲线图，观察图注和两处引用由 Figure 2 变为 Figure 3 |
| 01:02.9 | 粘贴整块数据，插入带题注的表格 |
| 01:13.5 | 试用 APA 引用样式与 IEEE 会议版式 |

## 首屏插画生成提示词

```text
Use case: premium product website hero illustration, one isolated object to be composited onto a near-black ink/graphite website. Create an original, striking, photorealistic studio product photograph of ONE very elegant sharply folded origami paper airplane made from a printed scientific research journal page. Render with a truly transparent background, clean alpha around the object. Landscape 3:2 frame. Show the ENTIRE single aeroplane in midair in a dynamic, top three-quarter oblique view. Its incredibly sharp nose points diagonally UP and RIGHT at about 27 degrees (toward 2 o'clock), the separated wide tail corners are to the LEFT and bottom. Plane should occupy most of the canvas with just a narrow clean margin on every side. The iconic, immediately legible folded-paper-plane silhouette is the priority, long aerodynamic triangular wings, angular keel projecting beneath, beautiful paper folds and realistic sharp thin edges. Clean minimalist Swiss editorial art direction, ultra-detailed macro paper fibers, ivory uncoated natural white paper, visible fine shadow seams, dimensional sculptural depth, dramatically directional softbox overhead left, subtle deep graphite shadows and lime reflected light on the inner folds. One prominently visible inner surface/underside of the wing and one narrow sharp folded fin are solid luminous acid chartreuse lime (#c2ee32, yellow-green NOT emerald) paper. The two TOP wings are largely ivory white and made of a folded research paper with detailed, neat, SMALL black serif two-column academic microprint, a fascinating black fine-line scientific plot with three clean chartreuse highlighted curves, and one short mathematical equation with summation and fractions. All ink must follow the angle and folds of the paper, authentically clipped by the folds. Include two or three short naturally applied translucent neon lime highlighter strokes over the tiny text in the printed columns. Keep it airy with some clean ivory edges and margins. The largest shapes and contrast are the white and lime folds, not the print. This must look like a real physical scientific manuscript folded into a fast, beautiful, iconic classic simple paper plane, not an aircraft toy. No visible title or oversized text, no captions, no logos, no labels outside the wings, no watermark, no person, no desk, no extra loose papers, no trails or particles, no drop shadow outside the plane. Single isolated cutout.
```
