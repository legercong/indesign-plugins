# InDesign 全角 ⇄ 半角 转换脚本

[![License](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)
![Platform](https://img.shields.io/badge/InDesign-CC2018%2B-lightgrey)
![Type](https://img.shields.io/badge/type-ExtendScript%20(.jsx)-green)

> 本脚本是 [indesign-plugins](../README.md) 里两个独立脚本之一，单独下载这个文件夹里的 `.jsx` 就能用。

InDesign 的 `.jsx` 脚本，把版面上的全角字符转成半角、或反过来。
**专门补 Adobe 自带「字符变换」漏掉的那一半**：中文标点 `。，、「」『』【】《》“”…—·` 它一个都不处理。

单文件、零依赖、不装插件、不改任何字符格式。

---

## 为什么自带功能不够用

InDesign 菜单 `文字 → 变换字符 → 半角/全角`（以及 GREP 的 `changeTransliterate`）只覆盖
**U+FF01–FF5E** 这一段，也就是全角的 ASCII。而中文排版里最常见的恰恰不在里面：

| 字符 | 自带「字符变换」 | 本脚本 |
| --- | --- | --- |
| `２０２５` `ＡＢＣ` `（）：；！？` | ✅ | ✅ |
| `。` `，` `、` | ❌ | ✅ |
| `「」` `『』` `【】` `《》` | ❌ | ✅ |
| `“”` `‘’` | ❌ | ✅ |
| `…` `——` `·` `～` | ❌ | ✅ |
| 全角空格 `　` | ❌ | ✅ |

GitHub 上也找不到能用的：搜 `indesign zenkaku / hankaku / full-width / half-width` 基本只有
一个日文的 [`romanSelectionHanToZen.jsx`](https://github.com/araiprepress/indesign_javascript)，
1KB、字符表写死、只能半角→全角、不含任何中文标点、没有选项界面。所以自己写了一个。

---

## 功能

| 选项 | 说明 |
| --- | --- |
| **全角 → 半角** | 默认方向。`２０２５，（）` → `2025,()` |
| **半角 → 全角** | 反向。`2025,()` → `２０２５，（）` |
| 数字 | `0-9` ⇄ `０-９` |
| 字母 | `A-Za-z` ⇄ `Ａ-Ｚａ-ｚ` |
| 标点 | `! " # $ % & ' ( ) * + , - . / : ; < = > ? @ [ \ ] ^ _ ` { \| } ~` 及全角形式 |
| 中文标点 | `。、「」『』【】《》“”…—·` 等 CJK 标点 |
| 空格 | 全角空格 `　`、em/en/thin 等各阶空格 ⇄ 半角空格 |
| 范围 | 选中内容/文本框、当前页、整个文档、所有打开的文档 |

半角 → 全角方向另有三个**默认关闭**的细项，避免误伤英文正文：

- `.` → `。`（中文句末句号）
- `<` `>` → `《》`（书名号）
- `"` `'` → `“”` `‘’`（弯引号，按出现顺序配对）

**跳过字符**：输入想保护的字符，例如填 `,.` 则逗号句号全免。输入任一变体，它的整条等价类一起被保护
——填半角 `,` 同时保护 `，` 和 `､`。

---

## 安装

把 `全半角转换.jsx` 放进 InDesign 的脚本面板目录，然后在 `窗口 → 实用工具 → 脚本` 里双击它：

- **Windows（用户级，推荐）**：`C:\Users\<你>\AppData\Roaming\Adobe\InDesign\Version 19.0-J\zh_CN\Scripts Panel\`
- **Windows（程序级）**：`<InDesign 安装目录>\Scripts\Scripts Panel\`
- **macOS**：`~/Library/Application Support/Adobe/InDesign/Version 19.0/zh_CN/Scripts Panel/`

> 版本号按实际安装调整（`Version 17.0` = InDesign 2022，`Version 19.0` = 2024）。
> 目录名可能带 `-J` 后缀，也可能不带，看你机器上实际生成的是哪个；
> 没有 `Scripts Panel` 文件夹就自己新建一个，InDesign 会自动识别。

不想装也可以：`文件 → 脚本 → 其他脚本…` 直接选中该文件运行一次。

> 改过脚本内容或新加了文件，脚本面板不一定立刻认——右键面板选「刷新」，
> 或切到别的标签再切回来。

## 用法

1. 选中文字、文本框或表格（选整个文档就不用选）
2. 双击脚本 → 弹窗里勾方向和范围
3. 确定。跑完提示「已转换 N 个字符（M 个文本对象）」
4. 不满意按一次 **Ctrl+Z** 整批回退（一次运行 = 一条撤销记录）

---

## 实测结果

在 InDesign 2024（19.5.0.84，中文界面）真机跑通：

```
输入   ＡＢ１２３，（）…《书》   ← 分别带 30pt / 下划线 / 删除线 / 字距+200 / 上移5pt
输出   AB123,()...<书>
```

12 个字符的字号、下划线、删除线、字距、基线偏移、字体逐项读取比对，**全部与转换前一致**。
双向互转、跳过字符、幂等性（转两次 = 转一次）均通过。

---

## 技术要点（给想自己写 InDesign 脚本的人）

踩过的坑都是真机撞出来的，写下来省别人时间：

1. **编码**：文件必须是 UTF-8 **带 BOM**，首行写 `//DESCRIPTION:`，**不要写 `#charset` 和 `#target`**。
   写了 `#charset` 会直接报「JavaScript 错误 8 Syntax error」。
   更稳的做法是正文 100% 纯 ASCII，中文界面文案一律用 `"\uXXXX"` 转义。

2. **UI 只能用原生 `app.dialogs`**。ScriptUI 在 InDesign 里三条路全是死的：
   - `new Window("panel")` → 错误 19，InDesign 不认这个窗口类型
   - `new Window("dialog")` → 模态，期间 InDesign 拒绝一切文档编辑（「模态对话框或警告启用」）
   - `new Window("palette")` → 从脚本面板运行时窗口根本不出现

   正确顺序：`app.dialogs.add()` → 建控件 → `show()` → 读值 → **`destroy()`** → 才动文档。

3. **DOM 对象没有 `.typename`**，而且这类宿主属性错误会**绕过 try/catch** 往外抛。用 `o.constructor.name`。
   同理不可用的还有 `app.activeWindow.page`（应为 `activePage`）、`Page.textItems`（应为 `textFrames`）、
   `Document.footnotes`（脚注文字本来就在 story 里，不用单独取）。

4. **`findGrep()` 不吃参数对象**。`findGrep({findString:...}, false, false)` 会报「reverseOrder 期望 Boolean」。
   正确写法是先设 `app.findGrepPreferences.findWhat`，再调无参的 `findGrep()`，用完清空避免污染用户的查找面板。

5. **单独的直引号、省略号返回的是枚举不是字符串**。`run.contents` 遇到 `"` 会返回
   `SpecialCharacters.DOUBLE_STRAIGHT_QUOTE` 这个对象，对它取 `.length` 抛的错同样不可捕获。
   必须先 `typeof === "string"` 判断，再把枚举名映射回真实字符。

6. **逐字符倒序写回，格式才不会塌**。整段替换会把不同格式的 run 压平成一段。
   而 `…` → `...` 这种长度会变的映射，还必须**从最后一个匹配段往前处理**——
   否则前面一扩长，后面所有段的索引全部错位，实测会把 `《书》` 写成 `>书》`。

7. **中文弯引号要按出现顺序配对**，不能只看前一个字符。`他说"你好"` 里前一个是汉字，
   按上下文判断会反向；正确做法是在 story 内数第几个直引号，奇偶决定 `“` 还是 `”`。

---

## 注意事项

- 选「整个文档」时表格、页眉页脚、注释里的文字都会一起转，不确定就先选「选中内容」。
- 遇到锚点对象、特殊字符导致逐字索引对不齐的段落，脚本会**跳过并在结果里报数量**，不会硬改。
- 只改字符本身，不碰段落样式、字符样式、文本框几何属性。
- 一次运行是一条撤销记录，Ctrl+Z 一次全回。

## 许可证

MIT，见 [../LICENSE](../LICENSE)。
