<p align="center">
  <img alt="Paper Maker" width="70" src="apps/desktop/public/mark.svg">
</p>

<h1 align="center">Paper Maker</h1>

<p align="center">在同一个窗口整理文献、对照阅读 PDF、用 AI 辅助写作和管理引用。</p>

<p align="center">
  <a href="https://wqlttt.github.io/paper-maker/">官网</a> ·
  <a href="https://wqlttt.github.io/paper-maker/#tour">88 秒实录</a> ·
  <a href="https://wqlttt.github.io/paper-maker/#ai">试试 AI 写作</a> ·
  <a href="https://wqlttt.github.io/paper-maker/#writing">试试自动改号</a> ·
  <a href="https://github.com/wqlttt/paper-maker/releases">下载预览版</a> ·
  <a href="docs/使用指南.md">使用指南</a> ·
  <a href="#许可证--license">非商业许可</a>
</p>

[![CI](https://github.com/wqlttt/paper-maker/actions/workflows/ci.yml/badge.svg)](https://github.com/wqlttt/paper-maker/actions/workflows/ci.yml)
[![Release](https://github.com/wqlttt/paper-maker/actions/workflows/release.yml/badge.svg)](https://github.com/wqlttt/paper-maker/actions/workflows/release.yml)
[![Website](https://github.com/wqlttt/paper-maker/actions/workflows/pages.yml/badge.svg)](https://github.com/wqlttt/paper-maker/actions/workflows/pages.yml)

[![Paper Maker 文献库、文件树与附件详情](apps/website/assets/library.webp)](https://wqlttt.github.io/paper-maker/#tour)

## 下载和试用

| 平台 | 系统要求 | 使用方法 |
| --- | --- | --- |
| [macOS 预览版](https://wqlttt.github.io/paper-maker/download/macOS-arm64/) | Apple 芯片，macOS 15 及以上 | 解压后打开 Paper Maker.app。本地签名，未经 Apple 公证 |
| [Windows 预览版](https://wqlttt.github.io/paper-maker/download/Windows-x64/) | Windows 11 x64，需 [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) | 解压后运行 Paper Maker.exe。便携版尚未签名 |

可在[版本页](https://github.com/wqlttt/paper-maker/releases)查阅发布说明和 SHA-256 校验值。预览期间请保留原始文献，定期导出重要稿件。

1. 打开「文献库 → 导入 → 导入 AI 示例」，核对六篇论文。可勾选从 arXiv 下载原文，也可离线导入题录。
2. 打开「论文写作 → 英文排版样稿」，点击正文，选择「公式」「图片」或「表格」。
3. 在图片上点右键，选择「在上方插入图片」。图号和指向它的正文引用会一起更新。[在线试一次](https://wqlttt.github.io/paper-maker/#writing)

## 写作与阅读

- **文献库**　用文件夹、标签、筛选和回收站整理本地文献。导入时核对相似项，合并重复条目后保留旧稿引用。
- **对照阅读**　连续滚动 PDF，选中文字存为带页码的摘录。导入解析结果或用 MinerU 批量解析，左右对照阅读原文件和 Markdown 正文。按需翻译，译文紧跟原文段落。
- **交互问答**　接入自己的 Chat Completions 兼容接口。回复支持公式、表格和[交互组件](docs/AI-交互回答.md)，可在示例中拖动滑杆观察注意力分布。
- **[AI 写作助手](docs/使用指南.md#用-ai-写论文)**　在文献库、阅读器或稿件中按 `⌘L` / `Ctrl+L` 打开。选中文字润色、精简或续写，确认后可将整条回复或选中的几句写入论文，支持一步撤销。
- **稿件**　多标签编辑，图形化输入公式、图片和表格，实时预览并自动更新交叉引用。可导出 Markdown、LaTeX 和 PDF。
- **样式**　内置 25 种引用样式和 8 种论文版式，支持导入 CSL。可[对照同一份稿件的不同版式](https://wqlttt.github.io/paper-maker/#templates)。桌面端首次生成正式 PDF 时会检查 Tectonic 和模板资源，缺少时可确认下载，也可在「设置 → 写作与引用」提前准备。暂不支持直接运行任意会议模板 ZIP。
- **迁移**　支持 Zotero 本机只读导入与 RDF 交换、RIS、PubMed NBIB、EndNote Tagged、CSL JSON 和 BibTeX 等。[兼容范围和迁移步骤](docs/Zotero-兼容与迁移.md)

文献、笔记和稿件保存在本机。基础功能无需配置 AI。提问和翻译仅在你发起时把问题、指定范围的文字和启用的对话历史发送到配置的模型。使用 MinerU 云端解析会上传你确认选择的 PDF。密钥可仅在本次会话使用，也可交给系统凭据存储。

## 六篇 AI 示例

[下载 RIS](output/compatibility/Zotero/AI论文.ris) · [BibTeX](output/compatibility/Zotero/AI论文.bib) · [CSL JSON](output/compatibility/Zotero/AI论文.json) · [示例清单](output/pdf/AI%20论文/papers.json)

| 主题 | 论文 | arXiv |
| --- | --- | --- |
| Transformer | [Attention Is All You Need](https://arxiv.org/abs/1706.03762v7) | [1706.03762v7 · PDF](https://arxiv.org/pdf/1706.03762v7) |
| BERT | [BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding](https://arxiv.org/abs/1810.04805v2) | [1810.04805v2 · PDF](https://arxiv.org/pdf/1810.04805v2) |
| RAG | [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401v4) | [2005.11401v4 · PDF](https://arxiv.org/pdf/2005.11401v4) |
| ResNet | [Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385v1) | [1512.03385v1 · PDF](https://arxiv.org/pdf/1512.03385v1) |
| DDPM | [Denoising Diffusion Probabilistic Models](https://arxiv.org/abs/2006.11239v2) | [2006.11239v2 · PDF](https://arxiv.org/pdf/2006.11239v2) |
| DeepSeek-R1 | [DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning](https://arxiv.org/abs/2501.12948v2) | [2501.12948v2 · PDF](https://arxiv.org/pdf/2501.12948v2) |

论文版权归各自权利人。项目提供题录、中文导读和原文入口。桌面端经确认后直接向 arXiv 请求指定版本，保存到本地。参见 [arXiv 许可说明](https://info.arxiv.org/help/license/index.html)。

## 本地开发

需要 Node.js 24、pnpm 11.5.2 和 Rust stable。macOS 安装 Xcode 命令行工具，Windows 安装 MSVC、Windows SDK 和 WebView2。

```sh
cd apps/desktop
pnpm install --frozen-lockfile
pnpm tauri dev
```

`pnpm dev` 启动浏览器预览。浏览器使用单独的本地存储。连接本机 Zotero、从 arXiv 下载附件、调用模型和正式 PDF 编译需要桌面版。

```sh
# 在 apps/desktop 下
pnpm test
pnpm build:desktop
cargo test --locked --manifest-path src-tauri/Cargo.toml -- --include-ignored --skip compile_offline --skip check_public_pdfs --skip check_pdf_download
# 回到仓库根目录，界面测试需要本机 Chrome
cd ../..
node scripts/build-site.mjs
node --test scripts/site.test.mjs
node scripts/check-ui.mjs --desktop
```

## 构建与发布

| 改动 | GitHub Actions 会做什么 |
| --- | --- |
| 仅更新 README 或文档 | 跳过构建和部署 |
| 桌面代码、打包脚本或发版工具 | [CI](.github/workflows/ci.yml) 在 Linux 检查版本和类型，运行单元测试与发版脚本测试 |
| 官网页面、视频、题录或录制脚本 | [Website](.github/workflows/pages.yml) 构建和测试官网，推送到 `main` 后部署到 [GitHub Pages](https://wqlttt.github.io/paper-maker/) |
| 新建并推送 `vX.Y.Z` 标签 | [Release](.github/workflows/release.yml) 核对版本，执行完整检查，构建 macOS arm64 和 Windows x64 便携包，发布预览版和 SHA-256 文件。成功后官网自动更新下载地址 |

面向 `main` 的 PR 按改动范围检查，不部署、不打包。混合改动和两边共用的样例会触发两组检查。仅改版本字段不会发布。需要临时测试包时，在 [Actions → Release](https://github.com/wqlttt/paper-maker/actions/workflows/release.yml) 选择 **Run workflow**，双端构建产物保留 7 天，不创建公开版本，也不更新官网。

### 发布桌面预览版

在仓库根目录运行 `pnpm release patch --dry-run` 可预览版本和文件清单。正式发版前先提交并推送日常改动，保持本地 `main` 与 `origin/main` 一致且工作区干净。根据发布范围**只选一条**命令执行。

```sh
pnpm release patch  # 修复版本
pnpm release minor  # 功能版本，修复号归零
pnpm release major  # 主版本，次版本号和修复号归零
```

脚本同步更新桌面端 `package.json`、`tauri.conf.json`、`Cargo.toml`、`Cargo.lock` 和官网本地预览链接，创建提交和带注释的版本标签，一次性推送两者。推送失败时按终端提示核对并重试，避免重复升版。官网与本页的下载链接始终指向最近一次同时包含两端压缩包和校验文件的公开版本。[官网本地预览说明](apps/website/README.md)

[技术选型与架构](技术选型与架构.md) · [Zotero 源码调研](docs/Zotero-文献管理源码调研.md) · [兼容性验证和截图](output/compatibility/README.md) · [CSL 和 citeproc 署名](apps/desktop/src/csl/credits.txt)

## 许可证 · License

Paper Maker 采用 [PolyForm Noncommercial License 1.0.0](LICENSE)。**源码公开，非商业使用免费。**

- **使用与修改**　欢迎出于非商业目的使用、研究和修改 Paper Maker。教育机构、公共研究机构等的使用范围见许可证中的 `Noncommercial Organizations` 条款。
- **分享与分发**　分发软件或其修改版时，请随附许可证全文或[官方链接](https://polyformproject.org/licenses/noncommercial/1.0.0)，并保留随软件提供的所有 `Required Notice:` 声明。
- **商业授权**　除许可证明确允许的情形外，将 Paper Maker 或其衍生版本用于商业目的前，须另行取得书面授权。可通过 [GitHub Issues](https://github.com/wqlttt/paper-maker/issues/new?title=商业授权咨询) 联系维护者。

第三方组件、引用样式、图标和论文等内容仍遵循各自的许可条款。参见 [CSL 与 citeproc-js 署名和许可](apps/desktop/src/csl/credits.txt)、[Lucide 图标许可](apps/website/assets/lucide-LICENSE.txt)和[示例论文版权说明](#六篇-ai-示例)。

## 致谢 · Acknowledgements

特别感谢 **[Zotero](https://github.com/zotero/zotero)** 团队和社区。Paper Maker 的文献管理设计深受 Zotero 启发。同一篇文献可以归入多个文件夹，合并重复条目后，旧稿中的引用依然有效。借助 Zotero 的本机 API，你还可以[以只读方式导入已有文献库](docs/Zotero-兼容与迁移.md)。

感谢 **[MinerU](https://github.com/opendatalab/MinerU)** 团队提供的文档解析工具。Paper Maker 可通过 MinerU 官方云端 API 或自建服务将论文 PDF 解析为 Markdown，供读者与原文对照阅读。

也感谢以下项目的开发者和贡献者。

- **[PDF.js](https://github.com/mozilla/pdf.js)**　PDF 渲染与阅读
- **[Tiptap](https://github.com/ueberdosis/tiptap)**　富文本编辑
- **[KaTeX](https://github.com/KaTeX/KaTeX)**　数学公式渲染
- **[Tectonic](https://github.com/tectonic-typesetting/tectonic)**　LaTeX 编译与 PDF 排版
- **[Citation Style Language](https://github.com/citation-style-language/styles)** 和 **[citeproc-js](https://github.com/Juris-M/citeproc-js)**　引用样式与参考文献排版
