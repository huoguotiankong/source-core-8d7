## 2026-12-28 · Stable 1.3.0 — 当前正式版基线
- 由 `1.3.0-beta8`（`f68882f`）原样晋升（`versionCode: 13000`），零运行时改动；SHA-256：`e666d8eaee67baad3e0545f7bdb9155ee0cbeed8a4139b50bd2bd235e4e8ceb2`。
- 汇总 Beta6..8：`beta6`（QQ段评章节防错配 + 诊断起点章/QQ章）、`beta7`（万相 `fallback_wx` 同章 `_N.html` 分页强校验）、`beta8`（可切换 QQ阅读主页 + 搜索同步 + 段评跟随主页 + `qq-direct`）。
- Beta 通道 `1.3.0-beta8` 严格未动，后续新功能继续先走 Beta 验证。

## 2026-12-27 · 1.3.0-beta5 — QQ段评楼中楼修复与 UI 统一
- 基线：`1.3.0-beta4`（`66e2faa`）；**Stable `1.2.9` 严格未动**。
- 仅升级 `review_qq` 弹窗：修复 `originalContent` 楼中楼正文、补齐头像/回复对象/时间/IP/复制原文/复制评论/收起展开与 SVG 点赞；其余 26 个模块字节级不变。
- SHA-256：`7407dd93ffab40ca6ee3b8a6cd4334585444f68f5a0caded8557791972c9974f`；待真机确认。

## 2026-12-27 · 1.3.0-beta4 — 修复 Rhino globalThis 与气泡点击缺 Meta
- 基线：`1.3.0-beta3`（`4a3b654`）；**Stable `1.2.9` 严格未动**。
- `review_qq` 移除 `globalThis`，新增多层书名/章名兜底与结构化 `{ok, reason}` 回退诊断；SHA-256：`bdb374f43bc9a54ad9027c4a7e009b6315b81137061532e157aaeb1c9221d0da`。

## 2026-12-27 · 1.3.0-beta3 — 段评首开修复 + QQ段评动态分流/中文章号 + 文案统一
- 基线：`1.3.0-beta2`（`cbd3958`）；**Stable `1.2.9` 严格未动**。
- 修复 `QF_AVA_PAL_V130` 初始化顺序、补齐 `showCmtV20` → `qqOpenFromQidianClickV130` 分流、支持中文章号与 `getLoginInfo()` JSON 兜底、统一「起点段评」/「QQ段评」文案。
- SHA-256：`d480efbdcbcab638cebf7a38d83bca5a983434aa3bb6aebd4671f10bcbbc60cd`；待真机复测。

## 2026-12-27 · 1.3.0-beta2 — 修复设置页中文 DOM ID 冲突与缓存即时失效
- 基线：`1.3.0-beta1`（`0e58fbe`）；**Stable `1.2.9` 严格未动**。
- 新增 `qfMKeyId423` 彻底修复全部子设置页中文键 DOM ID 冲突；保存设置立即清 `QF_CFG40_MAP` 与快照缓存；全部 27 个懒模块字节级不变。
- SHA-256：`50255c67d2c32e98214e490e0b1bc6a26032b5475a2c811b4672b32e73a94ad6`；待真机复测。

## 2026-12-27 · 1.3.0-beta1 — QQ阅读段评 + 段评弹窗升级（液态玻璃/诊断/防误拖/字母头像）
- 基线：Stable `1.2.9`（`55a8b99`）；**Stable `1.2.9` 严格未动**。
- 新增第 27 个懒模块 `review_qq`，仅修改 `review` 与 `review_local_ui`，其余 24 个懒模块字节级不变；默认 `段评来源=起点段评` 与 `段评皮肤=默认`。
- SHA-256：`e597d7644f581e260670c981a1bdea3ccecd3965ad81448b26c4ca42539b4e7a`；待真机确认后决定是否继续打磨气泡皮肤或晋升。

## 2026-12-27 · Stable 1.2.9 — 当前正式兜底基线
- 由 `1.2.9-beta11` 原运行代码直接晋升 Stable（`versionCode: 12900`），零运行时改动。
- SHA-256：`35f12aea35ac2952f5acdddfa77d0995aa3904cc38b31ad2c75aa181a6901afa`；`bookSourceUrl`：`https://m.qidian.com/?qf_source=qidian_next_8d7`。
- 后续 `1.3.0-beta1` 及之后 Beta 测试均不得修改 Stable `1.2.9` 文件。

## 2026-12-27 · 1.2.9-beta11 — 笔名变更章节指纹校验 + 新增小说迷优选源(26)
- 基线：`1.2.9-beta10`（真机反馈《全职法师》因起点将作者「乱」合并为「鱼的天空」导致仅 QQ 匹配，并要求新增小说迷源）；**Stable `1.2.8` 严格未动**。
- 本轮改动：新增 `qfResolvePenNameCandV129` 章节指纹校验引擎（全量接入各源阅读与探测，既匹配改笔名书又严防同名异书）；新增 `preferred_xsm`（小说迷，优选源 26）；升级为 12 源（6优选 + 6兜底）。
- 其余 15 个核心懒模块字节级不变；SHA-256：`a7cf05c6e5da53f1926b91ceda9bf0c9f576f940d2841c932b8a992152c7bd5b`。

## 2026-12-27 · 1.2.9-beta10 — 新增肥猫(36)/升级顶点(31) + 修复七猫/书旗/万相搜索与检测
- 基线：`1.2.9-beta9`；**Stable `1.2.8` 严格未动**。
- 本轮改动：七猫改直签（移除 404 tourist 登录，支持短篇/EPUB）、书旗补嵌套提取与高速 `SQ_openToc`、万相对齐 Donor `table tbody tr`/`a@title`/`td:eq(1)` 与目录翻页、顶点与新肥猫（`fallback_fm` / 36）同步 `yutinglu 261116` 修复与首条 IV 覆盖恢复；测活与一键查可用源升级为 **11 源（5优选 + 6兜底）**。
- 其余 20 个懒模块字节级不变；SHA-256：`545641567aca44f1057236597f49a2621a0b142fb49196b45bfc44e3560b1623`。

## 2026-12-27 · 1.2.9-beta9 — 查可用源 Rhino 正则与分步快检修复 + 按钮对齐 + 段评美化
- 基线：`1.2.9-beta8`（真机反馈按钮未对齐、查可用源无反应）；**Stable `1.2.8` 严格未动**。
- 根因与修复：移除 `\p{P}/gu` 改 ES5 正则、分步快检（5 优选先行 + 续检 5 兜底）、提速 4 个慢源单次探测；详情页 2×2 按钮统一 4 字对齐；`review_local_ui` 增加微胶囊复制/复制原文/神评论防遮挡。
- 19 个其余懒模块字节级不变；SHA-256：`9968c0b9485155a127f164ddfef14600adeb31c7f629ae35b8e0db3f2e201d9e`。

## 2026-12-27 · 1.2.9-beta8 — 阶段 6：查本书可用源/最新章对比 + 详情页/角色卡/书友圈美化
- 基线：`1.2.9-beta7`（用户真机确认功能正常）；**Stable `1.2.8` 严格未动**。
- 本轮新增：`qfCheckBookProvidersV129` + 10 个 Provider 导出 `qfProbeBookV129`（一键检测本书收录与最新章对比 + 一键锁定）；美化 `ruleBookInfo.intro`、`role`（氛围模糊+日夜间双主题）、`circle`（CSS 层次精修）。
- 12 个核心懒模块字节级不变；SHA-256：`22fa90369cbe0895ed18324dbcdeb48d4084cb2ca208b4b36faf04726fc245a1`。

## 2026-12-27 · 1.2.9-beta7 — 阶段 5：快捷设置去重、纯净链接复制与交互式测活
- 基线：`1.2.9-beta6`（用户真机截图确认一体化快捷面板正常可用，指出与「🎛 快捷面板」重复）；**Stable `1.2.8` 严格未动**。
- 本轮改动：合并去重为单一入口「⚡ 快捷设置」并清理 `qfReadQuickPanelV129` 重复代码、移除详情页失效限免行、接入 `clickCopyBookUrl/clickCopyTocUrl` 纯净链接复制、测活报告新增健康/冷却标注与一键处置、补全 `checkKeyWord` 与发现页万字格式。
- 全部 24 个懒模块字节级不变；SHA-256：`b5f21f179eecedf7e006fddedcb6883487148a07d6a27bf071fe08742a09c86d`。

## 2026-12-27 · 1.2.9-beta6 — 一体化快捷面板/正文设置热修
- 基线：`1.2.9-beta5`（真机已确认搜索标签修复与 `ajaxTestAll` 10源并发测活 10/10 可达 2137ms）；**Stable `1.2.8` 严格未动**。
- 根因：`Legado_Max` 对已入库/已打开书籍的 `book.intro` 保留 DB 快照，导致旧书详情页不显示新加的「🎛 快捷面板」按钮。
- 修复：直接升级旧书已有的「⚡ 正文设置」为一体化「⚡ 本书快捷面板 & 正文设置」；`ruleBookInfo.intro` 新按钮换行防溢出；修复 `qfBookInfoOpenRoleV20` → `V373` 与 3 处 WebView `<title>`。
- 全部 24 个懒模块字节级不变；SHA-256：`36248b51535a77fd5f167c5da0c3fa399ed485363e19c892f86a813d2da4fa91`。

## 2026-12-27 · 1.2.9-beta5 — MAX 专版优化第四阶段 + 搜索标签热修
- 基线：`1.2.9-beta4`；**Stable `1.2.8` 严格未动**。
- 本轮修复：`ruleSearch.kind` / `ruleSearch.wordCount` 展开 Java `ArrayList`，解决 `[玄幻 完结 446.77万字]` 中括号与字数重复问题。
- 本轮新增：详情页「🎛 快捷面板」直达按钮、`homepageModules` 首页 6 模块定义、`qfProbeAllProvidersV129`（`ajaxTestAll` 10 源并发测活）、`review_local_ui` 轻量一键「复制」按钮。
- 23 个其余懒模块字节级不变；SHA-256：`7b58746b355862753a7e974ac3178f151149cb9c4af0f3558d0992590ab90b78`。
- 下一步：待真机确认 `1.2.9-beta5` 各项功能后，再决定优选/兜底源增删及是否晋升 Stable。

## 2026-12-27 · 1.2.9-beta4 — MAX 专版优化第三阶段：快捷面板、清缓存联动与搜索/气泡打磨
- 基线：`1.2.9-beta3`（用户真机确认段评打开明显提速且整体正常，反馈原生气泡偏小）；**Stable `1.2.8` 严格未动**。
- 本轮新增：`longClickCustomButton` → `qfReadQuickPanelV129`、`clickClearCache` → `qfClearBookRouteCacheV129`、`ruleSearch.wordCount` 与纯净 `kind`、`兼容SVG` 气泡放大、`exploreUrl` 分组标题居中及设置保存自动刷新正文。
- 注：`MAX原生` 气泡大小由 MAX 端「段评气泡管理 → 缩放比例」统一控制（推荐 `1.25–1.35`）。
- 下一步：待真机验证后推进阶段 4（`homepageModules` 首页模块、并发源测活工具、热评复制增强）。

## 2026-12-27 · 1.2.9-beta3 — MAX 专版优化第二阶段：原生段评气泡与全链路主题自适应
- 基线：`1.2.9-beta2`（用户已真机确认正常）；**Stable `1.2.8` 严格未动**。
- 本轮新增：`bubble://paragraph` 原生气泡（`MAX原生` 默认 / `兼容SVG` 可切换）、`qfMaxThemeV129` 主题感知、热评/作者说/本章说/版权页 SVG 日夜间自适应、段评弹窗/书友圈/设置页应用内深浅色同步。
- 19 个其余懒模块及核心规则（搜索/发现/详情/目录/正文入口）字节级不变。
- 下一步：待用户真机验证阶段 2 后，推进阶段 3（`SourceCallBack` 长按快捷面板、点击作者/标签联动、清缓存联动、搜索字段补全）。

## 2026-12-27 · 1.2.9-beta2 — MAX 专版优化第一阶段：移除失效限免/STV/服务器评论
- 基线：`1.2.9-beta1`（含 Stable `1.2.8` 书旗修复 + 猫眼→顶点 API 迁移）；**Stable `1.2.8` 严格未动**。
- 目标阅读器：`Suml-1/Legado_Max`（SUM 版阅读 MAX）。
- 本轮清理：8 个失效懒模块（`limited_qw/sm/qt/tr/x`、`review_server_core/ui`、`review_sunny`）、STV 源（40/41）、历史静态审计 JSON、`shouldOverrideUrlLoading`、`loginUrl` 中全部失效账号函数及 `ruleContent.content` 的 `qfQwDecorateV1214` 残留。
- 兼容保护：24 个保留懒加载模块字节级不变；旧版 `限免源`/`STV源` 配置及旧书籍变量 `1/11-15/40/41` 自动回退；`段评来源=服务器` 强制走本地段评链。
- 后续路线：待真机确认第一阶段基础阅读、目录、本地段评无回归后，依次推进阶段 2（MAX 原生 `dp:` 气泡与主题自适应）、阶段 3（`SourceCallBack` 长按快捷面板与清缓存联动）、阶段 4（`homepageModules` 首页模块与并发测活工具）。

## 2026-09-24 · 1.2.8-beta1 — 书旗匹配测试

- 基线：Stable 1.2.7。用户真机发现书旗固定源可把正确书名绑定到错误作者的同名书，继而章节目录完全不对应。
- 当前 Beta 只修改 `preferred_sq`：书名+作者必须同时匹配；旧绑定缓存升级并二次校验。
- 章节匹配加入章节号硬约束，Hint/Window 缓存按绑定的书旗 bookId 隔离；低置信度放弃书旗并继续后续 Provider。
- 重点真机复测：《惊悚乐园》作者“三天两觉”，第079章《校园七不思议（八）》；不得再绑定“傀儡先生#8880120”。
- 未经用户真机确认不得晋升 Stable。

## 2026-09-15 · Stable 1.2.7 — 当前正式基线

- 用户真机确认 `1.2.7-beta11` 评论表情已恢复正常并明确要求晋升正式版。
- 当前评论基线：首屏10条、按需滚动分页、官方 TitleImage 标签、头像多字段兼容/失败兜底、配图/配音、楼中楼与回复分页。
- 表情基线：保留 `[fn]` 等 token 映射；对 U+F000..U+F8FF 私用区截断值加回 `0x10000`，恢复 U+1F000..U+1F8FF Emoji；真机已确认 U+F60D 可恢复为 😍。
- 目录继续保持 Stable 1.2.4 的 Argus v1 + QDSign/QDInfo 与轻量 `N/C/P/V/Vo/T` 输出，禁止重新接回旧大型目录主链。
- 版权继续使用已确认紧凑固定版式；正文、账号、搜索及 Provider 沿用既有稳定链。
- Stable 1.2.7 为后续新 Beta 的唯一正式基线。

## 2026-09-14 · 1.2.7-beta5 — 评论表情原始 Content 定点恢复

- beta4 真机仍有 `☒`，证实不是 Emoji 映射表缺失，而是部分评论在 UI 前已丢失 `[fn=N]`。
- beta5 对 U+2612/U+FFFD/PUA 异常行，通过现有 Argus 签名链按评论 ID 精确回查 `v2/chapterreview/getparagraphscomments` 原始 DataList。
- 只恢复 Content；TitleInfoList、头像、楼中楼结构、分页与其它业务域不变。

## 2026-09-14 · 1.2.7-beta5 — 妙想天开同款 Reader 7.9.378 评论请求

- beta4 证明仅调整 canonical Content 优先级不足，当前 7.9.394 Reader 响应本身可能已将起点自定义表情变成占位方框。
- beta5 将 `qfReaderSignedRequestV3245` 的 `reader_ext` 身份精确对齐妙想天开：7.9.378/1436、RMX3366/realme、每请求独立 qimei。
- 所有既有评论流继续复用原结构，只替换 Reader 主请求身份；legacy 仍保留为 fallback。
- 目标是让官方 `Content` 恢复字面 `[fn=N]`，再由已有映射渲染 Emoji。

## 2026-09-14 · 1.2.7-beta4 — 评论原始 Content 表情修复

- 参考妙想天开明文实现：评论/回复直接使用官方 `Content`，随后 `[fn=N]` 映射 Emoji。
- beta3 的 canonical 曾优先 `item.text/item.content`，可能已在前置 normalizer 丢失 `[fn]` token；beta4 改为 raw official Content 优先。
- TitleImage 标签、头像兜底、首屏10条/600px分页继续保留；其它业务域冻结。

## 2026-09-14 · 1.2.7-beta3 — 评论加载回归修复

- beta2 的 `review_local_ui` 因内联 `onerror` 引号转义错误导致 JS parse failure，真机表现为评论数量0、原文和列表永久加载中。
- beta3 仅修正该运行时解析问题，并增加 Node `--check` 构建门禁。
- beta2 的官方标签、表情、头像优化继续保留；其它业务域冻结。

## 2026-09-14 · 1.2.7-beta2 — 评论标签/表情/头像显示优化

- 基线：1.2.7-beta1 / Stable 1.2.6。
- 仅 `review_local_ui`：官方 TitleImage 标签优先、[fn] Emoji 显示增强、头像字段与失败兜底增强。
- beta1 的首屏10条和按需滚动分页保持不变；评论请求和其它业务域禁止修改。
- 等用户真机确认标签、表情和异常头像。

## 2026-09-14 · 1.2.7-beta1 — 评论按需分页继续优化

- 基线：Stable 1.2.6。
- 仅 `review_local_ui` 改动：首屏10条、取消后台预取、底部600px触发下一页、楼中楼完成态提示。
- 不修改评论接口/解析与其它业务域。
- 等真机确认后再考虑后续评论视觉细化。

## 2026-09-14 · Stable 1.2.6 — 当前正式基线

- 用户真机确认 `1.2.6-beta1` 功能均正常并要求晋升正式版。
- 目录：保持 Stable 1.2.4 的 Argus v1 + QDSign/QDInfo 与轻量 `N/C/P/V/Vo/T` 输出，不得重新接回旧大型目录主链。
- 版权：采用 1.2.5-beta3 紧凑固定版式。
- 评论：参考妙想天开，首屏10条、后续分页；结构明确时快通道，保留完整身份/媒体/楼中楼能力。
- Stable 1.2.6 为后续新 Beta 的唯一开发基线。

## 2026-09-14 · 1.2.6-beta1 评论页参考妙想天开优化
- 用户对 1.2.5-beta3 版权页表示“就这样吧”，当前 Beta 在此基础上转入 Review 域。
- 本版只替换 `review_local_ui`，donor 来自此前 1.2.4-beta3 中已经隔离准备的妙想天开参考实现。
- 目标：Reader 首屏10条、严格结构快通道、TitleInfoList 富身份、楼中楼/媒体完整、滚动自动翻页；结构不明时回退稳定 Web/mobile 骨架。
- Stable 1.2.4 目录主链、正文、账号/Provider 与 beta3 copyright 模块冻结。未真机确认评论页前不得晋升 Stable。

## 2026-09-14 · 1.2.5-beta3 版权页紧凑固定版式
- 真机证明普通 HTML 表格/float 不适合版权页：阅读正文 CSS 会重排。
- 当前 Beta 仅把 copyright renderer 改为 720×760 紧凑 SVG；保留 beta2 intro/tags 数据模型，不新增请求。
- Stable 1.2.4 目录主链严格冻结。未获真机确认不得晋升 Stable。

## 2026-09-14 · 1.2.5-beta2 — 版权信息参考图单页版

- 用户要求版权页参考真机第三张图：大标题、三列数据、正版声明、作者署名、简介+右侧小封面、标签、底部版权文案。
- beta2 从 Stable 1.2.4 重建，只修改 copyright 懒模块和 Beta 展示元数据；不继承其它未确认运行时改动。
- 关键修复：取消整页 SVG 大图，改普通 HTML，目标是消除 beta1 的 1/2 空白第一页。
- 官方数据获取仍为现有 bookDetail；只在同一响应上补分类/状态/简介/标签归一化，不增加请求。
- 未经真机确认不得晋升 Stable。

## 2026-09-14 · 1.2.5-beta1 — 当前活动 Beta：版权信息页

- Stable 基线仍为 1.2.4；目录主链不得修改。
- 本版只替换 `copyright` lazy module 的 `qfCopyrightRender`，官方数据获取逻辑保持原样。
- UI：大封面 + 书名/作者 + 四块作品信息 + 正版版权声明；图片继续内嵌 data URI。
- `ruleToc` / `ruleBookInfo` / `ruleContent` 与 Stable 1.2.4 精确相等。
- 等用户真机确认视觉与字段显示后再决定晋升。

## 2026-09-14 · Stable 1.2.4 — 当前正式基线

- 用户真机确认 `1.2.4-beta10` 可正常加载目录，并明确要求晋升正式版。
- 当前目录基线：Argus v1 + QDSign/QDInfo 请求时机沿用已通过的目录阶段方案；ruleToc 自包含输出 `N/C/P/V/Vo/T`，支持时间、字数、分卷和版权信息。
- 禁止重新接回 `qfTocNormalizeAppV70` 或旧 `CatalogService` 作为目录主链，除非后续有新的真机证据。
- Stable 1.2.4 为后续开发基线；新的未确认改动重新进入独立 Beta 文件。

## 2026-09-14 · 1.2.4-beta10 — 当前活动 Beta：X-QD 风格目录

- 新参考源 `起点X-QD` 的关键不是复杂 Legado 目录解析，而是把目录先整理成 `N/C/P/V/Vo/T` 扁平行再交给阅读。
- beta10 从已真机通过的 `qidian-next-toc-phase-diag.json` 出发，只重写 `ruleToc`；`jsLib`、`ruleBookInfo`、`ruleContent` 与通过版保持一致。
- 禁止在该路径重新调用 `qfTocNormalizeAppV70`/旧 CatalogService；它们在 beta8 的当前执行阶段导致目录再次失败。
- 分卷：优先 `Data.Volumes.VolumeCode` ↔ `Chapter.Vc`，兼容嵌套 volume.chapters；版权：首行手工构造旧 qfType=copyright URL；章节：T/W 直接输出时间+字数。
- 未经真机确认不得晋升 Stable。

## 2026-09-14 · 1.2.4-beta9 — 当前活动 Beta：身份 A/B

- 已通过对照：独立 `qidian-next-toc-phase-diag.json` 能加载目录并显示时间+字数。
- beta8 仅补目录结果层后再次失败，因此当前不能假定 `qfTocNormalizeAppV70` 在该执行阶段安全。
- beta9 业务运行代码与通过版逐字段一致，仅恢复正常 qidian-next `bookSourceUrl`。
- 若 beta9 失败而独立诊断源仍成功，下一步优先处理 Legado 身份/持久化状态，不再修改目录请求或解析。
- 版权信息/分卷暂缓。Stable 不变。

## 2026-09-14 · 1.2.4-beta8 — 当前活动 Beta

- 真机证据：`qidian-next-toc-phase-diag.json` 目录已正常，时间+字数均正常；缺失项只剩版权信息与分卷目录。
- 当前 Beta 基线直接使用该诊断源请求生命周期；不得再把 Argus 签名提前回 `ruleBookInfo.init`。
- beta8 仅替换 `ruleToc` 结果组织：调用 Stable `qfTocNormalizeAppV70` 恢复版权/分卷/VIP/章节 URL，再用当前 `Data.Chapters.T/W` 覆盖章节信息。
- 若真机只显示“正文”卷而非真实卷名，说明当前 Argus v1 响应没有暴露分卷数组；下一步只为分卷结构增加独立 donor，不动已通过的目录主请求。
- Stable 仍为 1.2.2，未获得用户确认前不得晋升。

## 2026-09-14 · 1.2.4-beta7 — 当前目录测试
- 真机证据：最小目录诊断源可正常显示目录。
- 当前 Beta：在 Stable 1.2.2 上仅集成已验证 Argus v1 目录链，关键是把 tocUrl 生成放入 `ruleBookInfo.init` 内，避免 init 后丢失原始 bookId 上下文。
- 目录输出：`N/C/V/T/W`；时间 + 字数。
- 冻结：正文、Review、账号、搜索、详情主体、Provider。
- 未真机确认前不得晋升 Stable。

## 2026-09-14 · 1.2.4-beta6 回滚结论

用户真机确认 beta1-beta5 目录实验连续失败，beta5 仍“还不如原来的”。当前活动 Beta 已逐字节恢复为用户确认过的 Stable 1.2.2，SHA256 与 Stable 完全一致。章节字数、评论加速、Argus v1 直连目录全部撤出活动主线。后续如继续研究，只能先使用独立实验文件验证，真机通过后再单模块移植。

## 2026-09-14 · 1.2.4-beta5 — 当前目录恢复测试
- 真机结论：beta4 与独立身份 Stable 1.2.2 诊断源都无法加载目录，因此不要继续把问题归因于旧 Beta 缓存或 review_local_ui。
- 当前 Beta 仅替换 Catalog：使用 Argus v1 chapterlist 直连并解析 N/C/V/T/W；正文及其它模块保持 Stable 1.2.2。
- 真机下一步：先确认目录恢复与章节完整度，再确认免费/VIP正文衔接；未确认前不得晋升 Stable。

## 2026-09-13 · qidian-next 1.2.4-beta4 — 目录恢复隔离版
- 真机确认 `1.2.4-beta3` 目录仍无法加载，因此停止在现有 Beta 上继续猜测式修补。
- 从已真机确认的 Stable 1.2.2 重新完整复制业务源；不继承 beta1 的目录 W 字段扩展，也不继承 beta2/beta3 的 `review_local_ui` 重打包。
- 强门禁：除 `bookSourceName` / `bookSourceComment` 外，所有书源字段与 Stable 1.2.2 精确相等，包括 `jsLib`、`ruleToc`、`ruleContent`。
- 本版只验证目录恢复；章节字数和评论优化全部暂缓，待恢复确认后再逐域重新引入。
- Stable 1.2.2 保持不变。

## 2026-09-13 · qidian-next 1.2.4-beta3 — 仓库详情缓存热修
- 真机反馈仓库详情仍显示 beta2；核对 main 后确认 Beta catalog 与 detail payload 已是 beta3，问题来自阅读本地持久化的旧 RSS 文章详情。
- 对 Beta 详情文章执行一次性 identity reset：`detailUrl` 固定改为 `qidian-next.json?article=2`，用于让刷新后的测试版分类删除旧 beta2 文章并重新抓取 beta3。
- 该 `article=2` 将作为新的长期固定文章身份保留，后续版本不得继续递增，避免重新进入版本化 detailUrl 循环。
- 书源 `bookSourceUrl`、Beta JSON、Stable 1.2.2 与所有业务代码均不修改。

## 2026-09-13 · qidian-next 1.2.4-beta3 — 目录空白回归紧急修复
- 用户真机反馈 `1.2.4-beta2` 目录整页空白，底部显示 `null(1/0)`；以真机结果为最高优先级。
- 立即撤销 beta1 的目录 `W` 字段底层 jsLib 扩展，目录业务代码完整回到已真机确认的 Stable 1.2.2。
- 仅从 beta2 保留 `review_local_ui`：首屏10条、Reader兼容快通道、真实 `TitleInfoList` 身份标签与评论排版优化。
- 章节字数功能暂缓，不继续和目录主链捆绑修改；后续先取证真实目录输出结构再单独实现。
- Stable 1.2.2、正文、搜索、账号、情无/小雨、`ruleContent`、Rhino loader、本章说及其它 Provider 均不变。

## 2026-09-13 · qidian-next 1.2.4-beta2 — 评论首屏快通道与身份排版优化
- 基于 1.2.4-beta1，仅修改 `review_local_ui`；继承目录 `W` 字数字段修复。
- 对照妙想天开“首屏 10 条 + 后续分页”思路，修正 qidian-next 虽声明 pageSize=10 但 Reader 富身份请求实际强制至少20条的问题。
- 新增保守 Reader 快通道：只有官方 v2 响应逐条带明确 `ReviewType/RefferCommentId` 结构时，才在一次请求内组织根评论和当前页回复并直接渲染；否则继续走原 Web/mobile 稳定结构链。
- UI 保留真实 `TitleInfoList` 身份/等级标签、头像、楼层、时间、IP、配图、语音和楼中楼；正文宽度、点赞对齐和回复纵向层级按参考页收紧。
- 正文、目录请求链、搜索、账号、情无/小雨、`ruleContent`、Rhino loader、本章说及其它 Provider 全部冻结；Stable 1.2.2 不变。

## 2026-09-13 · qidian-next 1.2.4-beta1 — 目录章节字数 W 字段兼容
- 从用户已真机确认的 Stable 1.2.2 重建 Beta，不继承 1.2.3 系列未确认的评论 UI 实验改动。
- 对照当前上传的 `妙想天开` 目录结构，确认章节字数可直接使用 `W` 字段；现有 qidian-next 已有“时间 + 字数”格式化，但字段别名缺少 `W`。
- 在目录 Schema 与直接章节解析两处补充 `W` 别名，保留 `cnt/cW/wC/wordCount` 等既有兼容字段。
- 不新增网络请求，不替换 APP v3 / getsimple / pager / Web fallback、多层缓存和完整度诊断。
- 正文、评论、搜索、账号、情无/小雨、`ruleContent`、Rhino loader、本章说及其它 Provider 全部冻结；Stable 1.2.2 不变。

## 2026-09-13 · qidian-next 1.2.3-beta4 — 段评点赞布局回归修复
- 用户真机反馈 `1.2.3-beta3` 改得更差；截图确认主评论点赞会脱离元信息行，跑到回复区域上方或评论卡片底部。
- 撤销 beta3 的点赞 absolute 锚定方案，恢复正常 flex 流；使用 `margin-left:auto` 将点赞保持在楼号/时间/地点同一行的最右侧。
- 继续保持 13px 点赞图标 / 10px 数字；保留 beta3 的正文列宽度扩展，不回退正文有效宽度。
- 仅修改 `review_local_ui`；楼中楼、回复加载、情无/小雨桥接、Argus、正文、目录、搜索、账号、`ruleContent`、Rhino loader、本章说及其它 Provider 全部冻结。
- Stable 1.2.2 保持不变，等待真机确认。

## 2026-09-13 · qidian-next 1.2.3-beta3 — 段评点赞锚定与正文宽度继续收口
- 根据用户真机截图，并参考目标页面布局，基于 `1.2.3-beta2` 继续微调，仅修改 `review_local_ui`。
- 点赞从元信息 flex 流中独立，固定锚定主评论元信息行右下角；保持 13px 图标 / 10px 数字，并按楼号、时间、地点底线对齐。
- 主评论 body 改为 `flex:1 + min-width:0`，主行 gap 收紧到 8px，评论右内边距收紧到 5px；content 明确占满 body 可用宽度。
- 目标是进一步减少右侧无效留白与过早换行，让文字占用区域更接近用户提供的参考图。
- 楼中楼结构与回复加载、情无/小雨桥接、Argus、正文、目录、搜索、账号、`ruleContent`、Rhino loader、本章说及其它 Provider 全部冻结。
- Stable 1.2.2 保持不变，继续等待真机确认。

## 2026-09-13 · qidian-next 1.2.3-beta2 — 段评点赞纵向对齐修正
- 基于 `1.2.3-beta1` 继续微调，只修改 `review_local_ui`。
- 保持 13px 点赞图标、10px 点赞数字及 beta1 的正文宽度优化不变。
- `metaLine` 改为统一垂直居中；点赞容器采用 `inline-flex + align-items:center`，固定 16px 行高/高度；SVG 改为 block，消除基线导致的整体上浮。
- 目标是让点赞与楼号、时间、地点处于同一视觉水平线。
- Stable 1.2.2 与其它业务模块保持不变，继续等待真机确认。

## 2026-09-13 · qidian-next 1.2.3-beta1 — 段评页面点赞与正文宽度优化
- 从用户已确认的 Stable 1.2.2 重新建立 Beta 基线，仅修改 `review_local_ui`。
- 楼主点赞图标缩至 13px、数字缩至 10px，视觉层级与楼号/时间对齐；元信息行间距同步收紧。
- 评论卡右内边距收紧，并解除 `mainRow/body/content` 的右侧宽度约束，使正文获得更多横向空间、减少过早换行。
- 楼中楼结构与回复加载保持不变；情无/小雨评论桥接、Argus 段评计数、正文、目录、搜索、账号、`ruleContent`、Rhino loader、本章说卡片及其它 Provider 全部冻结。
- Stable 1.2.2 不变，仅发布 Beta 等待真机确认。

## 2026-09-13 · qidian-next Stable 1.2.2
- 用户真机确认 `1.2.2-beta5` 本章说卡片优化正常，并明确要求晋升正式版。
- Stable 直接沿用 Beta5 业务代码，不新增业务逻辑；保留近白浅灰卡片、浅灰边框、珊瑚红标签及统一中性灰阶。
- 评论总数、两条真实评论预览、点赞/回复统计与点击进入本章说逻辑不变；沿用 1.2.2-beta4 功能链。
- `sources/novel/qidian-next/qidian-next.json`、Manifest、Stable/Novel Subscription、Stable Bundle、RSS Stable Detail 已同步；活动 Beta/Novel 重复项移除。
- Beta5 独立物理文件继续保留作历史/后续开发基线；Stable/Beta 继续共享同一 Legado `bookSourceUrl` 身份。

## 2026-09-13 · qidian-next 1.2.2-beta5 — 本地本章说卡片主题统一
- 延续 1.2.2-beta4 功能链，仅保留已完成的 `qdChapterTalkCardV20` 视觉改造；上一轮误写成 1.2.1-beta8 的版本序列在本版纠正为 1.2.2-beta5。
- 卡片由绿色/米黄改为近白浅灰底、浅灰边框和评论页同系珊瑚红标签；昵称、正文、点赞与回复统一中性灰阶。
- 评论总数、两条真实评论预览、点赞/回复统计及点击进入本章说逻辑不变。
- 情无/小雨服务器段评本轮冻结；正文、目录、搜索、账号、`ruleContent`、Rhino loader 与其它 lazy module 均不改。
- 修复 Beta 详情页发布元数据：恢复顶层 `sourceUrl` / `backupUrl` / `importUrl`，同时保留 links。
- Stable 1.2.1 不变，仅发布 Beta 等待真机确认。

## 2026-09-13 · qidian-next 1.2.1-beta8
- 本轮按真机反馈先冻结情无服务器段评，只处理本地段评章末“本章说”卡片。
- 视觉统一：绿色实心标签改为浅珊瑚红底 + 珊瑚红字；卡片改为近白背景、浅灰边框/分隔线，昵称、正文、回复与点赞统一中性灰阶。
- 功能保持：评论总数、两条真实评论预览、点赞/回复统计与点击进入本章说逻辑全部不变。
- 隔离门禁：仅 `review` lazy module 发生变化；`ruleContent`、Beta7 Rhino `Scanner + GZIPInputStream` 加载器及其它31个 lazy module 不变。
- Stable 1.2.0 不变，仅发布 Beta 等待真机确认。

## 2026-09-12 · qidian-next 1.2.2-beta4 — 情无头像 / 楼中楼桥接修复
- 真机确认 Beta3 已恢复情无/小雨段评气泡和主评论列表；剩余问题为头像空白、楼中楼显示“回复加载失败”。
- 对照当前“小雨的世界”实现确认：`list.php` / `reply.php` 与评论 UI 不同源且接口无 CORS 头，浏览器直接 `fetch` 会被拦；评论请求应由书源侧 `java.ajax` 代理。
- Beta4 仅替换情无段评点击后的 Viewer：主列表走 `list.php`、回复走 `reply.php`，均经 `java.ajax`；接口大整数 ID 在 JSON 解析前做字符串保护。
- 评论字段新增当前服务端 `avatarUrl/reviewId/nickname/createTime/replyCount/likeCount/isGod/imageUrl/audioUrl/quoteNickname` 适配；头像 URL 兼容协议相对/HTTP/相对路径并使用 no-referrer。
- Viewer 获取或打开失败仍回退原 `index.html`；Beta3 Argus 气泡快通道、正文、目录、搜索、账号和 Stable 1.2.1 冻结。
- 状态：Beta，等待真机确认头像与楼中楼。

## 2026-09-12 · qidian-next 1.2.2-beta3 — 妙想天开段评快通道借鉴
- 重新按用户当前上传的 `bookSource_妙想天开.json` 核对：该版段评计数实际走 `druidv6.if.qidian.com/argus/api/v1/chapterreview/getchapterrepagesummary`，读取 `Data.Getparagraphscommentcounts.DataList`；神评另用同端点 `strategy=3`，本章说用 `assembly/getchapteractivity`。
- Beta3 先吸收低风险且收益最大的“整章段评计数一次取回”思路：新增 Argus `getchapterrepagesummary` 快通道，归一化为 qidian-next 既有 `paragraphId/segmentId/count` 模型并写入 ReviewCache。
- 本地段评：官方快通道有非空计数时直接返回；接口空/失败继续走原 www/m/read 多镜像摘要链，不把空结果当权威。
- 情无/小雨：只把气泡位置/数量元数据改为官方快通道优先；完整评论点击 Provider 不变，快通道失败继续回退 `review.php`。
- 目录评估：妙想天开使用单一 v1 `chapterlist/chapterlist` 读取 `N/C/V/T/W`；qidian-next 当前已有 APP v3 + getsimple + pager + Web fallback + 多层缓存/完整度诊断，本版不替换目录，避免跨域回归。
- `strategy=3` 神评与 `getchapteractivity` 本章说暂不替换现有成熟链，待本版真机确认后再单域 A/B。Stable 1.2.1、正文、目录、搜索、账号及其它 Provider 不变。

## 2026-09-12 · qidian-next 1.2.2-beta2 — 情无/小雨段评气泡回归修复
- 真机确认 Beta1 选择情无服务器后连段评气泡都没有。
- 根因：Beta1 将 `CommentCount` 放在 `TextCount` 前；服务器行存在 `CommentCount=0` 时遮蔽有效 `TextCount`，从而把全部段评行过滤掉。
- Beta2 恢复 Stable/Beta7 已验证的 `TextCount` 优先语义，仅当 TextCount 无有效值时回退 CommentCount。
- 保留 Beta1 的 `ParagraphId - 1 + 图片补偿` 定位与原始 ParagraphId 点击参数；正文与 Stable 1.2.1 冻结。
- 状态：Beta，等待真机确认气泡恢复后再继续评论列表/楼中楼。

## 2026-09-12 · qidian-next Stable 1.2.1
- 用户真机确认 `1.2.1-beta7` 正文修复成功，并明确要求将这一版先晋升正式版。
- Stable 直接沿用 Beta7 业务代码，不新增业务逻辑；修复 `EvaluatorException: 不允许的字符：\`，恢复单一真实 JS 正文执行块。
- 懒模块解压使用已验证的 `Scanner + GZIPInputStream`，移除 Rhino 不兼容的 `java.lang.reflect.Array.newInstance`；Base64URL 兼容保留。
- `sources/novel/qidian-next/qidian-next.json`、Manifest、Stable/Novel Subscription、Stable Bundle、RSS Stable Detail、Release Log 已同步；活动 Beta/Novel 重复项移除。
- Beta7 独立文件继续保留作历史/后续开发基线；Stable/Beta 继续共享同一 Legado `bookSourceUrl` 身份。

## 2026-09-12 · qidian-next 1.2.1-beta7
- 真机确认 Beta6 仍有两类故障：正文 `EvaluatorException: 不允许的字符：\`；评论页解压时报 `java.lang.reflect.Array.newInstance` 不是函数。
- 根因一：Beta4 评论补丁已把第二个 `@js` 以字面量 `\n@js:\n` 拼入 `ruleContent.content`；Beta5/Beta6沿用了该字段。Beta7 改成单一真实 JS 块，正文主链仍调用 `qfContentEntryV38`，随后再执行原情无/小雨装饰逻辑。
- 根因二：Beta6 自行改写 GZIP 读取为反射 byte[]，与当前 Legado Rhino 不兼容。Beta7 恢复 Beta4 已验证的 `Scanner + GZIPInputStream`，只在 Base64 解码前做 URL-safe 标准化。
- 门禁升级：32 个 lazy module（31 压缩 + 1 明文）全部解包并按实际 factory 包装逐个 JS 语法检查；另校验 `jsLib` 与单块 `ruleContent`。
- Stable 1.2.0 不变，仅进入 Beta 真机验证。

## 2026-09-12 · qidian-next 1.2.1-beta6
- 紧急修复 Beta5 回归：正文出现 `EvaluatorException: 不允许的字符：\`。根因是 Beta5 热修脚本把字面量反斜杠+n 写进 `jsLib`。
- 恢复 Beta5 误删的 alpha84 lazy-module 并发运行时，补回 `qfModuleThreadIdV84` / `qfModuleWaitV84`，修复点击段评/本章说 `ReferenceError`。
- 修复基线改为已验证 Beta4；仅 `qfModuleUnpackV41` 做 Base64URL `-` / `_` 和缺失 `=` 兼容。
- 门禁：31 个压缩模块逐个 Base64+gzip 解压；`jsLib` JS 语法检查；loader 外与 Beta4 基线逐字节一致。
- Stable 1.2.0 不变，继续仅进入 Beta 真机验证。

## 2026-09-12 · qidian-next 1.2.1-beta5
- 修复点击段评/本章说时 `模块解压失败 / Illegal base64 character 5f`。
- `qfModuleUnpackV41` 统一兼容 Base64URL 的 `-` / `_`，并自动补齐 `=`。
- 情无/小雨评论接口、正文链、账号系统及其它 Provider 保持 Beta4 不变。
- Stable 1.2.0 不变，等待真机确认后再考虑晋升。

## 2026-09-12 · qidian-next 1.2.1-beta4
- 评论设置新增情无/小雨服务器适配：段评可走 `full.hnxianxin.cn/qd/review.php`。
- 章名评论优先使用服务器 `ParagraphId=-1`；服务器无章名评论时保留本地段评章名评论。
- 本章说改用小雨评论入口，修复只显示总数卡、不显示具体评论的问题。
- Stable 1.2.0 与其它功能域不变。
## 2026-09-11 · Current Beta 1.2.1-beta2 — Xiaoyu current auth

- Stable remains 1.2.0.
- Supersedes invalid 1.2.1-beta1 email/password attempt.
- Current Xiaoyu auth is source-author / feedback-group / temporary-password guest token or web registration/login, using X-Sec-Token + X-Android-Id.
- No-login content fallback remains the verified Stable behavior.

## 2026-09-11 · Current Beta 1.2.1-beta1 — 情无 optional account session

- Stable remains 1.2.0.
- Re-exposes Qingwu in the effective polished Account Management provider tabs.
- Qingwu auth helpers now target `https://full.hnxianxin.cn/qd`; successful Cookie / X-Content-Token are optional headers for `limited_qw`.
- Anonymous Beta41 catalog/content behavior remains the mandatory fallback and is not gated by login.
- Awaiting real-device verification.

## 2026-09-11 · Current Stable 1.2.0 — promoted from verified Beta41

- User explicitly requested Stable promotion after real-device confirmation that the new Qingwu content path works.
- Stable is a logic-preserving copy of Beta41 with Stable metadata/name only.
- Beta channel remains available separately for future development.

## 2026-09-11 · Current Beta 1.1.0-beta41 — 情无 fresh cache / native ajax diagnostics

- Stable remains 1.1.0.
- QW catalog cache key bumped to v41; catalog/content now mirror attachment java.ajax.
- Resolver failure now exposes real catalog/effective row counts and samples for device diagnosis.

## 2026-09-11 · Current Beta 1.1.0-beta40 — 情无 Hex→Base64 章节解码修复

- Stable remains 1.1.0.
- New 情无 backend follows the attachment exactly: catalog C is hex-decoded first, then Base64-decoded to chapter JSON.
- Account Management removes 情无; content Provider keeps 情无 as no-login source.
- Awaiting real-device verification.

## 2026-09-11 · Current Beta 1.1.0-beta39 — 情无免登录 / 章节匹配修复

- Stable remains 1.1.0.
- 情无 keeps its public/provider name but uses the user attachment 小雨的世界 free content backend. No account/token is required and 情无 is removed from Account Management.
- Chapter resolution now uses ID/title/chapter-number/index fallbacks before requesting content.php; source promo footer cleanup remains enabled.
- Awaiting real-device verification.

## 2026-09-11 · Current Beta 1.1.0-beta38 — 情无来源替换

- Stable remains 1.1.0.
- 情无 display/provider name stays unchanged, but its limited-content backend is replaced by the user-supplied 小雨 source (`full.hnxianxin.cn/qd`).
- Runtime resolves chapter `t/epub/vip` from the new catalog before content fetch; no old 情无 auth/token requirement is used for the default path.
- Two provider-added promotional footer paragraphs are stripped before returning chapter text.
- Beta37 review UI is preserved; unrelated domains are frozen. Awaiting real-device verification.

## 2026-09-08 · Current Beta 1.1.0-beta32 — X-QD limited Provider

- Stable remains 1.1.0.
- Added isolated X-QD limited-content Provider (`limited_x`) using only X `content.php` + independent Token auth.
- X is selectable in limited-provider settings, appended to auto routing, and mapped to book variable `15`.
- X does not take over review/purchase/AI/discovery/catalog domains. Awaiting real-device verification.

## 2026-08-26 · Current Beta 1.1.0-beta16 — Circle detail click hotfix

- Stable remains 1.1.0.
- Beta16 restores the proven compact post-detail button and moves multi-image transfer to an in-memory postId map seeded from initial and dynamic rows.
- Beta15 poll metadata cleanup is retained. Awaiting real-device confirmation.

## 2026-08-26 · Current Beta 1.1.0-beta15 — Circle detail multi-image

- Stable remains 1.1.0.
- Beta15 changes only the lazy `circle` module: preserve all list-card post images into detail and remove confirmed poll metadata leakage.
- Awaiting real-device confirmation before any Stable promotion.

# Qidian Next PROJECT HANDOFF

> Updated: 2026-08-25

## Current line

- Repository id: `qidian-next`
- Display name: `🌈 起点增强`
- Channel: Stable
- Current version: `1.0.0`
- Source path: `sources/novel/qidian-next/qidian-next.json`
- Permanent Legado identity: `https://m.qidian.com/?qf_source=qidian_next_8d7`
- SHA256: `d64937b9dc4e528795d3818834a6ddab1828df1af84bb483b16961a40d8286ec`

## Baseline

The first version intentionally keeps the existing v4.2.1-alpha2 business rules as a functional baseline. Only source identity/metadata and the login/settings architecture differ. This protects search, detail, catalog, content, review and Provider behavior while the new line is established.

## Login/settings architecture

User real-device testing established that the current Legado environment can open static `loginUi`, while the large dynamic `@js:` login UI path fails before the page is shown. The new line therefore uses:

- pure static first-level `loginUi`;
- two-column main navigation;
- `java.startBrowserAwait` HTML secondary settings pages;
- settings written back to existing login-info keys so runtime business logic stays compatible.

## Real-device status

Confirmed before repository publication:

- static login page opens;
- settings can be changed;
- two-column loginfix4 layout was selected by the user as the new-source UI baseline.

Still requires regression testing after repository import:

- secondary settings pages and persistence;
- search and book detail;
- catalog;
- free/VIP content;
- comments and author-say;
- Provider switching, including STV.

## Development rule

Continue new work on this independent source line. Do not overwrite the old `qidian-official` source by default. Promote to Stable only after explicit user real-device confirmation.
## Beta2 account/diagnostic fix

Real-device testing of Beta1 was broadly normal, but Account Management and Diagnostics were faulty. Root causes identified in the login HTML layer:

- Chinese setting keys were converted to underscore-only DOM ids, so same-length Chinese keys collided.
- account/diagnostic actions relied on returning mutated DOM state from `startBrowserAwait`, which is not reliable in the current Legado WebView path.

Beta2 uses Unicode-derived unique DOM ids and a `qfnext://` custom-URL bridge intercepted by `shouldOverrideUrlLoading`. Business reading modules are unchanged.
## Beta3 account/diagnostic fix

Beta2 proved that custom `qfnext://` navigation from a `data:` page opened by `startBrowserAwait` is handled as an Android external-app scheme rather than by the book source's `shouldOverrideUrlLoading`. Beta3 removes that bridge completely. Account and diagnostic actions are represented as normal select values inside the already-working HTML settings-return path; after the user taps the browser ✓ button, `loginUrl` reads the returned value and executes the native source action.


## Beta4 account UX

Beta3 removed the incompatible custom scheme but exposed an oversized Provider×action selector. Beta4 keeps the proven return-and-execute mechanism while splitting the UI into a short Provider selector and short action selector; only the active Provider card is shown. Diagnostics use the same compact return-and-execute pattern.

## Beta5 Shenmo account dependency repair

Real-device Beta4 exposed `ReferenceError: qfSmCtxV30 未定义` when executing Shenmo login. Historical working Qidian versions contained four account helper functions (`qfSmCtxV30`, `qfSmInputV30`, `qfSmTrimV30`, `qfSmSaveCredsV30`), while later source cleanup retained `qfSmLoginV30` / check / backend / logout callers but removed those dependencies. Beta5 restores the mature helpers unchanged.

The account action selector now follows the active Provider. Shenmo exposes only login/check/backend/logout; unsupported web-login is no longer shown. Reading business modules are unchanged.

## Secondary settings UI redesign plan

User approved a staged redesign on 2026-08-25. Keep the confirmed two-column static first-level login page. Secondary pages use one visual system: compact gradient header, grouped cards, direct controls, clear current state, and a unified footer explaining that the browser ✓ returns/saves and executes any chosen native action. Do not return to large dynamic `@js:` loginUi or custom-scheme bridges.

Phases:

1. Beta6: Account Management, Diagnostics, Content/Provider settings.
2. Next phase: Review/Display settings, Interface/Prompt settings, Book-variable guide and Help.
3. Final polish: spacing, typography, button states, consistent copy, then remove obsolete UI compatibility blocks after real-device confirmation.

## Beta6 secondary settings UI phase 1

- Content: strategy chips, Provider chips, live route summary, STV card shown only for STV.
- Accounts: four Provider tabs; only the active Provider card is shown; actions are direct two-column buttons and are executed only after ✓ return.
- Diagnostics: common tools are visible first; deep trace / reset are under an advanced disclosure; selected action is clearly displayed.
- Runtime reading modules are untouched.

## Stable 1.0.0 promotion

User explicitly requested promotion of the Beta6 baseline to the first Stable release. Display name changed to `🌈 起点增强`; permanent `bookSourceUrl` remains unchanged so Legado upgrades in place.

Distribution rule after Stable 1.0.0:

- `sources/novel/qidian-next/qidian-next.json` is the Stable file and must not be overwritten by an unconfirmed Beta.
- Future test versions must use `sources/novel/qidian-next/qidian-next-beta.json` (or another explicitly beta-only path) while preserving the same `bookSourceUrl`.
- Stable and Beta subscription entries may therefore point to different files but represent the same Legado source identity.
- RSS source detail is a current-state introduction, not a per-version history. Replace the current-version section on release; keep historical changes only in `docs/RELEASE_LOG.md`.

## Active Beta 1.0.1-beta1 — 情无 VIP 认证修复

Stable remains `1.0.0` at `sources/novel/qidian-next/qidian-next.json`. Beta path: `sources/novel/qidian-next/qidian-next-beta.json`.

Real-device trigger: 情无账号登录/检测成功，但固定情无读取 VIP 章节返回 `Service request failed. Reference: ...`. Historical working builds required an explicit 情无 User-Agent + Referer for `/qd/content.php`; the current lazy module had regressed to Accept-only headers. `/auth.php?action=me` validates the account session but does not prove that VIP content is accepted.

Beta changes: restore 情无-specific content headers; retry only authentication-like failures; mark VIP verification only after real paid content succeeds; keep service Reference visible on non-auth failures; keep Stable and all unrelated reading domains unchanged.
## Detail UI / performance Beta 1.1.0-beta1 (2026-08-26)

- Replaced the 61k-character blocking detail augmentation path with a fast first-paint path based on the already-downloaded Qidian response plus per-book cached values.
- No APP/Web/Atom/QidianTu/TuShuJun synchronous requests are allowed from the new `ruleBookInfo.init` first-paint path.
- Native Legado cover/title/author/latest-chapter area remains responsible for primary metadata.
- Custom detail HTML is reduced to a compact metric strip, on-demand interaction buttons, up to six tags, and synopsis.
- Book-circle, role-card and smart-source actions remain on-demand buttons and therefore do not block initial detail rendering.
- The 1.0.1-beta1 QW VIP-content authentication/request-header fix is a hard regression gate for all later Betas.
## Detail richness Beta 1.1.0-beta2 (2026-08-26)

- Real-device beta1 showed the metric `<table>` rendering vertically/misaligned and the overall detail information becoming too sparse.
- beta2 keeps the zero-extra-request first-paint architecture, but expands parsing/cached display for author metadata, status, update time, recommendation/month-ticket/reading/rating/collection/fans/leader/invest/first-subscribe metrics, tags and honors.
- The metric strip is replaced by plain HTML rows because Legado detail HTML/CSS support is device/version dependent; simple rows are the preferred compatibility baseline.
- Missing fields are hidden rather than synchronously fetched. Book circle, role card and smart source remain on-demand.
## Detail semantic cleanup Beta 1.1.0-beta3 (2026-08-26)

- Real-device beta2 exposed internal Qidian object keys/enums (`sectionCount`, `actionStatus`, `FININSHED`, `honorTypeName`) and numeric ids/timestamps as visible tags/honors.
- Add parser-side and renderer-side metadata sanitation; cached polluted values are also blocked at render time.
- Collection/fan metrics use stricter trust rules; an isolated tiny collection count beside a huge fan base is suppressed as likely nested-object noise.
- Normalize author level to `Lv.x` and common internal finished/serial states to Chinese display values.
- Keep the zero-extra-request detail first-paint invariant.


## Detail balance Beta 1.1.0-beta4 (2026-08-26)

- Real-device beta3 confirmed one title could show correct visible tags, while another still leaked structured fragments such as `:true` and `:50001`; works-data density also remained too low.
- Generic array-string extraction is no longer used for tags/honors. Tags now require visible human text (Chinese or a short explicit ASCII allowlist) and reject JSON/object punctuation, booleans, ids and internal field names.
- Current response/cache remains first priority. When reliable detail metrics are sparse, the detail path may issue at most one request to `https://www.qidian.com/book/<bookId>/` with a 2.6s timeout and reuse the existing `qdParseBookInfo(html, baseUrl)` parser.
- There is no second detail fallback and no APP/Atom/third-party enrichment chain. A per-book 30-minute attempt marker prevents repeated slow probes.
- Stable 1.0.0 and search/catalog/content/review modules remain unchanged.


## Detail single-request hardening 1.1.0-beta5 (2026-08-26)

- Static code review found beta4 called the generic `qfAjaxTextV20`, which can execute `ajax()` and then `get()` when the first transport returns empty; nominal one enrichment call therefore did not guarantee one physical request.
- Beta5 uses a detail-local mutually exclusive transport: one `get()` when available; only when the runtime has no `get` function is one `ajax()` used. A thrown/empty request does not trigger a second transport attempt.
- Single timeout remains 2.6 seconds; the per-book 30-minute attempt marker remains.
- Beta4 visible-human-text tag sanitation and sparse-enrichment policy remain unchanged.
- Source-level validation asserts only `bookSourceComment` and `ruleBookInfo.init` changed; `jsLib`, source identity, search/catalog/content/review/Provider and 情无 logic are byte-for-byte preserved in this patch.
- Status: Beta, pending real-device confirmation.


## Detail synopsis repair 1.1.0-beta6 (2026-08-26)

- Real-device beta5: custom 作品资料/月票/快捷入口/标签 render, but 内容简介 is completely absent.
- Root cause in the detail-local fast parser: `introFromCurrent()` scanned BookIntro/BookDesc/Introduction variants but omitted Qidian's `bookInfo` synopsis field; `qfDetailSparseV1104()` also did not consider a blank synopsis.
- Beta6 adds `BookInfo/bookInfo`, includes blank `info.intro` in the sparse decision, and fills `info.intro` from `rich.intro || introFromCurrent(pcHtml)` after the existing one official PC request. No additional endpoint/fallback chain is introduced.
- The attempt-cache key moves from V1104 to V1106 solely to prevent an earlier Beta's 30-minute marker from blocking immediate validation of the new parser. Request limit stays physically at most one with 2.6s timeout and 30-minute suppression thereafter.
- Source-level guard confirms only `bookSourceComment` and `ruleBookInfo.init` changed; `jsLib`, source identity, search/catalog/content/review/Provider and 情无 logic are preserved.
- Status: Beta, pending real-device confirmation.


## Synopsis official TTS fallback 1.1.0-beta7 (2026-08-26)

- Beta6 real-device result: synopsis still absent on `同时穿越：继承万界遗产`; other detail blocks remained functional.
- `bookInfo/BookInfo` must not be assumed to be a scalar synopsis field.
- Beta7 keeps the one-request network ceiling. If synopsis is blank, the sole enrichment request targets Qidian official `https://www.qidian.com/ttsbook/<bookId>/9/`, whose server-rendered page exposes `作品简介`; otherwise the existing PC detail enrichment URL is retained.
- Parser also checks intro DOM, meta description, JSON-LD and current-book-related script JSON. If all fail, `introDiag` temporarily shows only response length/structure/script count/hit length.
- Source guard: only `bookSourceComment` and `ruleBookInfo.init/intro` change; `jsLib`, source identity, search/catalog/content/review/Provider and 情无 logic remain unchanged.
- Status: Beta pending real-device feedback.

## Detail layout/performance 1.1.0-beta10 (2026-08-26)

- Beta9 real-device result is positive: synopsis and rich metrics are restored; user reports materially better speed than the older detail chain, though cold load still waits.
- Beta10 treats Beta9 data extraction as frozen and changes only detail presentation plus enrichment ordering.
- Core-richness check excludes synopsis-only incompleteness. QidianTu runs only when core metrics/tags/status are sparse; APP bookDetailInfo becomes a second-line fallback rather than the fixed first call.
- QidianTu timeout: 3.2s. Official mobile search timeout: 2.8s. Existing caches remain unchanged.
- UI: tighter section spacing, separated metric columns, separate tag/author-tag/honor blocks, indented synopsis.
- Search/catalog/content/review/community/account/QW-VIP domains remain frozen.
- Status: Beta pending real-device layout/performance confirmation.


## Detail time/alignment 1.1.0-beta11 (2026-08-26)

- Beta10 real-device result: rich metrics and synopsis remained correct, but update/publish dates could resolve to the same wrong timestamp.
- Unscoped full-page `UpdateTime/CreateTime` extraction is removed. Current-book time parsing is anchored to current bookId/title vicinity.
- Suspect update time may reuse the already-existing exact-book official mobile-search fallback; no new endpoint is introduced.
- Time book-variable cache keys are versioned to v1111 so old wrong values do not mask the fix.
- Works-data renderer uses two fixed-width inline-block cells instead of spacing or `<table>`, aligning the right column while preserving the compatibility baseline.
- Status: Beta, pending real-device confirmation.

### 1.1.0-beta12 真机修复（2026-08-26）
- 时间按语义分层：更新=latest chapter/当前 bookId 官方搜索；首发=明确 firstPublish；上架=listingDate。
- usehtml 双列不要依赖 inline-block 百分比宽度；当前改用预格式等宽文本。
- 详情“正文设置”快捷入口直接调用 qfMultiContentV423。
- 本版仍为 Beta。

## 2026-09-14 · 1.2.7-beta6 评论表情请求身份修复
- 真机：beta5 的“异常字符 → ID 回查原始 Content”仍有大量乱码，说明旧 QDReader 7.9.394/1526 请求身份可能已在服务端返回占位字符。
- beta6 仅修改 `review_local_ui`：主评论 signer 切到妙想天开同款 7.9.378/1436 + RMX3366/realme + 每请求 qimei；异常行回查也走同一 `reader_ext` signer。
- reader_ext 成功返回列表时直接采用，避免 richness 启发式替换为 legacy。reader_legacy 仍留作兼容兜底。
- 既有 `[fn=N]` Emoji 映射、TitleImage、头像、10条首屏、600px滚动分页、beta5 ID 回查均保留。
- 目录/正文/版权/账号/Provider 冻结；等待真机验证乱码表情是否明显消失。

## 2026-09-14 · 1.2.7-beta7 妙想天开 qdBuildReq 精确签名语义
- 真机：beta6 仍有大量乱码，说明固定 7.9.378/1436 + RMX3366/realme + 单次 qimei 不是 donor 的完整行为。
- 重新核对用户上传的妙想天开：`qdBuildReq` 对 QDSign/QDInfo/tstamp/UA 分别调用 `qdSign -> signByUrl`，而 `signByUrl` 每次都会重新生成 ts/qimei。
- beta7 只替换 `qfReaderSignedRequestV3245` 的 reader_ext：四个 Header 独立签名快照，并恢复 donor 的 8 组品牌/机型池。
- 评论主请求与 beta5 异常行 ID 回查都自动复用新 signer；旧 legacy 只作兼容 fallback。
- 其它评论 UI、[fn=N] 映射、目录、正文、版权、账号、Provider 冻结。若 beta7 仍失败，下一步不要再猜映射，直接做 raw Content 三段诊断。

## 2026-09-15 · 1.2.7-beta8 评论 Content 融合修复
- beta7 真机仍显示方框。复核 review_local_ui 发现：Reader 富身份包与 Web/mobile 结构包融合时，只复制 TitleInfoList；最终 `adapt()` 仍读取结构包的损坏 Content。
- beta8 在 qfReviewFusePackV502 的“已匹配同一评论”分支加入受限 Content 回填：仅结构 Content 可疑或 Reader 明确带 `[fn=N]` 时复制 Reader Content。
- 这条路径天然覆盖根评论及 embedded 回复，同时不改变 ReviewId/ReplyCount/Replies/分页。
- beta7 精确妙想天开签名继续保留；其它业务域冻结。

## 2026-09-15 · 1.2.7-beta9 评论执行层对齐
- beta8 真机仍无效。重新对照妙想天开确认其 `showQdCmt()` 会先在书源规则上下文执行 `fetchQdCmtData -> qdGetPageWithReplies -> qdBuildReq -> java.ajax`，然后把结果注入 Browser；而 qidian-next 旧架构把首屏请求放在 Browser/WebView 内。
- beta9 新增 outer donor seed，评论页优先使用该原始 DataList，现有 WebView 链作为兜底。
- 这是当前表情问题首次对“执行层”而不只是签名字段进行对齐。



## 2026-09-15 · 1.2.7-beta10 表情协议兼容
- beta9 真机仍有方框，但同时确认部分表情可以正常显示。后续不再优先怀疑 QDSign/请求执行层。
- 妙想天开公开的 replaceEmoji 仅有 fn=1..64；beta10 新增多格式 token、Emoji/Face/Expression/Sticker 元数据与图片 URL 支持。
- 对仍无法恢复的占位符显示真实 Unicode U+码点，用于下一轮建立精确映射，不再猜测。
- Stable 1.2.6 与目录/正文/版权/账号/Provider/评论分页请求链保持冻结。


## 2026-09-15 · 1.2.7-beta11 评论 Emoji 低16位截断修复
- beta10 真机明确暴露 `U+F60D`，由此确认至少一类乱码来自 supplementary-plane Emoji 的 16-bit 截断，而不是 fn=1..64 映射缺失。
- `U+F60D + 0x10000 = U+1F60D`（😍）。beta11 仅在最终评论渲染层将 `U+F000..U+F8FF` 恢复到 `U+1F000..U+1F8FF`。
- 不能确定的 `U+2612`/FFFD/其它未知码点仍保留诊断，不做盲替换。
- Stable 1.2.6 不变；未真机确认前不得晋升。
