# 批量重链接（保留 PDF 页码）

[![License](https://img.shields.io/badge/license-MIT-blue)](../LICENSE)
![Platform](https://img.shields.io/badge/InDesign-CC2018%2B-lightgrey)
![Type](https://img.shields.io/badge/type-ExtendScript%20(.jsx)-green)

配合 [批量置入 PDF（优化插件）](../batch-place-pdf/README.md) 使用：
那个脚本把一个多页 PDF **逐页**置入（InDesign 里每页都是**独立的一个链接**，各自记着自己的 PDF 页码）。
一旦源文件搬家或改名，InDesign 界面上的两条重链接路**都会把页码冲掉**：

| 界面做法 | 结果 |
| --- | --- |
| 勾选「在此文件夹中搜索缺失的链接」+ **关掉**「显示导入选项」 | 一次全接上，但每个链接都按 `app.pdfPlacePreferences` 重新置入 → **全部变第 1 页**，60 页的册子直接废掉 |
| **开着**「显示导入选项」 | 每接一个链接弹一次「置入 PDF」框，且默认停在第 1 页，要一页一页手填 |
| 缺失链接列表里勾「全选」 | 只是把这些行纳入本次处理，**不能给每行指定不同页码** |

本脚本走第三条路：`Link.relink()`。实测 InDesign 2024 里
**`relink()` 不会重置 `pdfAttributes.pageNumber`**，所以可以批量重指、页码原样保留，全程只弹一次文件夹选择框。

---

## 实测证据

InDesign 2024（19.5.0.84，中文界面 / Windows 10），临时文档，跑完即关：

```
逐页置入 6 页  : 1/OK 2/OK 3/OK 4/OK 5/OK 6/OK
删掉源文件后    : 1/MISS 2/MISS 3/MISS 4/MISS 5/MISS 6/MISS   ← 链接虽缺，页码属性仍在
对新文件夹重链  : 成功 6 个，页码发生变化 0 个
重链之后        : 1/OK 2/OK 3/OK 4/OK 5/OK 6/OK
```

对照实验（同文档先单独验证过）：把 `app.pdfPlacePreferences.pageNumber` 设成 1 再逐个 `relink()`，
页码依旧是 1/2/3/4/5/6 —— 也就是脚本路径不受那个默认值影响，这正是界面批量重链会塌成第 1 页的地方。

---

## 用法

1. 先 **`Ctrl+S` 存盘**（每个链接是一次独立撤销步骤，出岔子没法一键回退）
2. 双击脚本
3. 对话框三个选项：
   - **处理范围**：当前文档 / 所有打开的文档
   - **链接筛选**：只处理缺失的链接（默认，推荐）/ 处理全部链接
   - **匹配方式**：见下
4. 选新文件夹 → 跑完弹汇总：成功多少个、页码变动多少个（应为 0）、哪些文件名没匹配上

## 匹配方式

| 选项 | 含义 | 什么时候用 |
| --- | --- | --- |
| 文件名完全相同 | 区分大小写、一字不差 | 只是搬家，没改名 |
| 忽略大小写（默认） | `X.PDF` 也能匹配 `X.pdf` | 改名时大小写变过 |
| 忽略大小写 + 忽略开头的序号前缀 | `4.办法.pdf` 能匹配 `办法.pdf` | 你给文件加了 `1.` `2.` `4.` 这类编号前缀 |

**宁可少匹配也不猜**：第三种模式下，如果文件夹里同时有 `4.制度管理办法（128号）.pdf` 和
`5.制度管理办法（128号）.pdf`，去掉前缀就是同一个名字，脚本会判定**有歧义**、直接跳过并报「找不到」，
不会随便挑一个塞进去（挑错文件比留缺失更麻烦）。这种情况就改用前两种匹配方式，或先手工把其中一个改名。

---

## 救不回来的情况

如果已经用界面批量重链过、页码全塌成第 1 页了：

- `pdfAttributes.pageNumber` 是**只读**属性（实测报「"pageNumber"为只读属性」），脚本改不了
- 页码信息在塌掉那一刻就丢了，本脚本无从恢复

只能按顺序重建：同一源文件的那批链接，在文档里是按 PDF 页码顺序排的，
所以第 *n* 个链接就该指 PDF 第 *n* 页 —— 用
[批量置入 PDF 优化插件](../batch-place-pdf/README.md) 重新置入一遍最省事（置入前先删掉塌掉的那批页）。
**所以正确顺序是：文件要搬家 → 先跑本脚本重链，别先用界面。**

---

## 写脚本时踩到的 InDesign 2024 事实

1. `Link` 对象**没有** `linkStatus` / `file` / `linkFile` / `tryGetFile()`，这些名字全部报
   「Object does not support the property or method」。可用的是：
   - `Link.name` → **源文件名**（不含路径，想要路径得自己按文件夹扫）
   - `Link.status` → `NORMAL` / `LINK_MISSING` / `LINK_MODIFIED`
   - `Link.relink(file)` / `Link.update()`
   - `Link.parent` → 页面上的那个 `PDF` 图元
2. 页码要这样读：`link.parent.pdfAttributes.pageNumber`。直接 `link.pdfAttributes` 不存在。
3. **`relink()` 之后原来的 `Link` 引用会失效**，必须按 `id` 重新遍历取回对象再读属性，
   否则读到的是旧状态（我第一版就在这种地方读到假数据）。
4. **`File` / `Folder` 是宿主对象，`hasOwnProperty()` 一律返回 `false`** ——
   用它做存在性判断会把整个文件夹扫成 0 个文件。正确写法：`if(!(f instanceof File)) continue; if(!f.exists) continue;`
5. ExtendScript 是 ES3：**没有 `Array.prototype.indexOf`**（报「is not a function」），
   也没有 `forEach` / `trim`。去重要拿对象当哈希表用。
6. 正则 `getFiles(/\.(pdf|ai)$/i)` 可用，但 `getFiles()` 会把子文件夹也返回来（是 `Folder` 对象），必须按类型过滤。
7. 缺失状态下 `pdfAttributes.pageNumber` 仍然可读 —— 这是"重链前页码还活着"的依据。

## 注意事项

- **不要跟界面批量重链混着用**。先用脚本；界面那条路会把页码冲成第 1 页。
- 脚本只改链接指向，**不改位置、不改大小、不改裁剪**；`relink()` 也不会重排页面。
- 一次运行不是一条撤销记录，跑之前存盘。
- 「处理全部链接」会把本来正常的链接也重新指一遍（同名文件会自己指向自己，无害，但慢）。

## 许可

MIT，见 [../LICENSE](../LICENSE)。
