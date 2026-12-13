# InDesign 优化脚本集

[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
![Platform](https://img.shields.io/badge/InDesign-CC2018%2B-lightgrey)
![Type](https://img.shields.io/badge/type-ExtendScript%20(.jsx)-green)

针对中文版排版痛点写的 InDesign `.jsx` 脚本集合。
**每个脚本一个独立文件夹，互不依赖，按需下载其中一个即可**，不用整个仓库拉下来。

| 脚本 | 性质 | 用途 | 解决的是 Adobe 哪里没做好 | 文件 |
| --- | --- | --- | --- | --- |
| **全半角转换** | InDesign **没有**这个功能，本脚本补上 | 全角 ⇄ 半角互转：数字、字母、标点、中文标点、空格 | 自带「文字 → 变换字符 → 半角/全角」只覆盖 U+FF01–FF5E，`。，、《》「」“”…—·` 一个都不动 | [全半角转换.jsx](fullwidth-halfwidth/全半角转换.jsx) · [说明](fullwidth-halfwidth/README.md) |
| **批量置入 PDF（优化插件）** | InDesign **自带**这个脚本，本插件是它的**优化替换版** | 批量把一个/多个多页 PDF 的每一页各放到一页上 | 自带的「逐页置入多页 PDF 的每一页」默认选中新建文档、默认停在全书最后一页、点取消还会继续往书尾放，且页面列表只有页名分不清重名页 | [逐页置入多页PDF的每一页.jsx](batch-place-pdf/逐页置入多页PDF的每一页.jsx) · [说明](batch-place-pdf/README.md) |

| **批量重链接（保留 PDF 页码）** | InDesign **没有**这个能力，本脚本补上 | 源文件搬家/改名后，选一次新文件夹就批量重指全部链接，**每个链接各自的 PDF 页码保持不变** | 界面勾「在此文件夹中搜索缺失的链接」批量重链会把每页都重置成 **PDF 第 1 页**（实测）；开着「显示导入选项」又得一页一页手填 | [批量重链接保留PDF页码.jsx](batch-relink-pdf/批量重链接保留PDF页码.jsx) · [说明](batch-relink-pdf/README.md) |

三个都是**单文件、零依赖、免安装插件**。批量置入 PDF 那个是**同名替换** InDesign 自带脚本，
放上去就顶掉原来那份，用法不变，只是默认值和行为变正常了。

> **配套顺序要记牢**：逐页置入的 PDF 一旦源文件要搬家，**先跑「批量重链接」脚本**。
> 用 InDesign 界面的批量重链会把 60 页全塌成第 1 页，而且塌完救不回来
> （`pdfAttributes.pageNumber` 是只读属性）。

---

## 只想要某一个脚本

- 点上面表格里的文件名，在代码页里点 **Raw → 另存为** 即可
- 或者去 [Releases v1.0.0](https://github.com/legercong/indesign-plugins/releases/tag/v1.0.0)，脚本作为独立附件，想下哪个下哪个：
  - `FullWidth-HalfWidth.jsx` = 全半角转换
  - `Batch-Place-Multipage-PDF.jsx` = 批量置入 PDF（优化版）
  - `Batch-Relink-Keep-PDF-Page.jsx` = 批量重链接（保留 PDF 页码）

> Release 附件名用的是英文（GitHub 的上传接口会把非 ASCII 文件名里的中文剥掉），
> 内容和中文件名的版本完全一致（SHA-256 已比对）。下载后想改回中文名随便改，
> 脚本面板里显示的就是文件名。


---

## 安装（三个脚本通用）

把 `.jsx` 丢进 InDesign 的脚本面板目录，然后在菜单 `窗口 → 实用工具 → 脚本` 里双击它：

- **Windows（用户级，推荐）**
  `C:\Users\<你>\AppData\Roaming\Adobe\InDesign\Version 19.0-J\zh_CN\Scripts Panel\`
- **Windows（程序级）**
  `<InDesign 安装目录>\Scripts\Scripts Panel\`
- **macOS**
  `~/Library/Application Support/Adobe/InDesign/Version 19.0/zh_CN/Scripts Panel/`

要点：

- 目录里没有 `Scripts Panel` 这个文件夹就**自己新建一个**，InDesign 会自动识别。
- 版本号对应关系：`Version 17.0` = InDesign 2022，`Version 19.0` = InDesign 2024。
  中文版目录名是 `zh_CN`；某些安装会带 `-J` 后缀，看你实际生成的目录叫什么。
- **不想装**：`文件 → 脚本 → 其他脚本…` 直接选中该 .jsx 运行一次，用完即走。
- **改过脚本内容或新加了文件**，脚本面板不一定立刻认，右键面板选「刷新」，或者切到别的标签再切回来。
- 文件名可以随便改（比如改成中文名），面板里显示的就是文件名。

---

## 环境

在 **InDesign 2024（19.5.0.84，中文界面，Windows 10）** 上真机逐个功能跑通后发布。
只用到原生 `app.dialogs` 和基础 DOM，理论上 CC2018 及以上可用，但没有逐版本回归测试。

跑之前建议先 `Ctrl+S` 存一份，或先在副本上试。

---

## 目录结构

```
indesign-plugins/
├── fullwidth-halfwidth/          全半角转换（InDesign 没有的功能）
│   ├── README.md                 功能、选项、技术要点
│   └── 全半角转换.jsx
├── batch-place-pdf/              批量置入 PDF（InDesign 自带脚本的优化版）
│   ├── README.md                 优化点对照、用法、页码/章节说明、技术要点
│   └── 逐页置入多页PDF的每一页.jsx
└── batch-relink-pdf/             批量重链接（补齐 InDesign 缺的能力）
    ├── README.md                 为什么界面会塌成第 1 页、匹配规则、实测数据
    └── 批量重链接保留PDF页码.jsx
```

每个文件夹里的 `.jsx` 都是可直接运行的完整脚本，单独下载不影响其他插件。

---

## 常见坑（三个脚本都遵守同一条编码规矩）

InDesign 的 ExtendScript 引擎对源码编码很挑剔，这三个脚本都是：

1. **UTF-8 带 BOM**；
2. **首行写 `//DESCRIPTION:`**（面板 tooltip 用它）；
3. **正文 100% 纯 ASCII**，所有中文界面文案写成 `"\uXXXX"` 转义；
4. **不写 `#charset`、不写 `#target`** —— 写了直接报「JavaScript 错误 8 Syntax error」，
   而中文按 UTF-8 存又不带 BOM 时会报「错误 64」。

各脚本更具体的坑（原生对话框控件层级、`Page.index` 不是页序、`findGrep` 不吃参数对象等）
写在各自文件夹的 README 里。

---

## 许可

MIT，见 [LICENSE](LICENSE)。
