## 2027-01-02 · 聚合阅读 1.4.3-beta1 · 书源瘦身与 Rhino 加载优化

- 基于 `1.4.2-beta12`（`437cf4a`，功能零删减，保留 103 枚七猫离线表情与 Stable `1.4.2` 不变），聚焦 Rhino 启动解析开销与单文件体积治理。
- **懒加载拆分（29 → 33 模块）**：将 `runtime_diag`（54KB/24KB gz）、`catalog`（73KB/28KB gz）、`ui_panels`（44KB/20KB gz）、`bookinfo_parse`（17KB/8KB gz）从外层 `jsLib` 移入 `QF_MOD38_PACK`，外层仅保留单行代理函数与轻量 `QF_CatalogReport` 存储代理（键 `qf_catalog_report_v41`）。
- **Rhino 热路径优化**：`qfModuleUnpackV41` 升级为 8KB `ByteArrayOutputStream` 缓冲解压（异常自动回退 `Scanner("\\A")`）；移除启动期 `QF_MOD85_MANIFEST` 遍历 IIFE，改为 `qfMod85ManifestEnsure()` 惰性构建并在模块释放前记录元数据；保持 `eval` 作用域不变以确保 Rhino 词法访问安全。
- **词法安全压缩**：在不重命名任何标识符、不合并 ASI 换行的前提下，去除外层 `jsLib`、32 个 JS 懒加载模块（排除 `qimao_emoji`）、`ruleBookInfo.init` 与 `loginUrl` 的注释、缩进与空行。
- **量化对比**：总 JSON `1,820,094 → 1,558,307 bytes`（`-14.4%`）；外层常驻 `jsLib` `590,037 → 337,122 chars`（`-42.9%`）；启动期顶层 IIFE `41 → 24`；`ruleBookInfo.init` `37,815 → 36,040 chars`；`loginUrl` `29,445 → 27,598 chars`。
- SHA-256 为 2b46ca6bd2975fb9e0608d8e9aff7a327d15d1c45910e0e768daf6c03d94103d，1558307 bytes，versionCode 14301。待阅读 MAX 安卓真机验证冷启动与各面板打开耗时。

## 2027-01-02 · 聚合阅读正式版 1.4.2

- 由 `1.4.2-beta12`（`437cf4a`）原样晋升，书源地址保持不变，正式版归入小说分组；全部 29 个懒加载模块字节级一致。
- 四主页评论 UI 全面升级：对齐起点三栏排版美化 QQ / 七猫 / 番茄评论页与章末入口，跨段/跨章记住原文开关偏好。
- 搜索与换源优化：主页限定当前平台，阅读搜索与换源聚合四平台并标注来源；修复七猫文字书漏搜与万相跨页缺文，加快切源和起点详情/章节/段评加载。
- 起点社区体验升级：书友圈按书动态生成分类与子分类、精华逐帖校验与独立翻页去重；修复「精选书评」直连按书独立官方 V2 书评分类并恢复置顶/打赏栏。
- 起点角色卡升级：新增档案、星耀守护与衍生作品三栏，支持目录补全、关系预览、大事记、卡牌及音视频衍生。
- SHA-256 为 4921b70bc2a5c0d76684bf22363894c18223cdced1b8e1898f82c04f7e090966，1820414 bytes，versionCode 14200。

## 2027-01-02 · 聚合阅读 1.4.2-beta12 · 起点角色档案、星耀守护与衍生

- 基于 beta11 更新 role 模块和角色弹窗只读请求桥接，保留其他 28 个模块及正式版。角色目录按需补全，支持关系跳转、大事记展开、标签折叠和角色卡牌预览。
- 星耀守护分列本周、历史、排名、最强助力、角色圈和守护规则。衍生支持分类、总热度与最新、翻页去重、图片预览及音视频控件。
- 联网验证《玄鉴仙族》李尺泾、陆江仙、李家、李渊修。浏览器移动视口实测目录由 20 位补至 45 位，陆江仙的 33 段关系返回 3 段预览。衍生首两页、配音播放、视频分类、切换排序及立绘大图通过检查。6 条视频分类记录中 5 条带视频地址，未核验视频实际播放。完整关系和标签受接口预览范围限制。未接入投稿、加入圈子、抽卡及送礼，阅读 MAX 真机待验证。
- SHA-256 为 4567aadeb5df088706d130a364c2b54b5b7f209ab545cbfae9e39d21ccf95c93，1820094 bytes，versionCode 14212。

## 2027-01-02 · 聚合阅读 1.4.2-beta11 · 精选书评接入按书书评分类

- 根因：外层 `jsLib` 的 `qfOfficialMapCircleSet(raw)` 映射圈子数据时漏掉了 `shuPingId`、`topPosts`、`donateMsgs`，导致 `qfCircleView` 读取 `legacy.shuPingId` 恒为空，所有作品点击「📖 精选书评」都误判为无独立官方 V2 书评分类（`ShuPingId=0`），且普通书友圈的置顶与打赏栏一并丢失。
- 修复：在 `qfOfficialMapCircleSet` 顶层与 `legacy` 中透传 `shuPingId`、`topPosts`、`donateMsgs`；`qfBookInfoOpenBookReviewV132` 的 `defaultFilter` 改为 `"书评"`；在 `circle` 模块新增 `qfCircleExtractShuPingId(d)`，优先取 `d.ShuPingId`，为空/0 时兜底从 `PostCategoryList` / `PostCategoryListV2` 的 `Name==="书评"` 项取精确字符串 `JsId`（并同步挂到 `categoryMeta.shuPingId` 与 `qfCircleView`/`qfCircleBookReviewHtmlV132` 取值链）；对齐 `fallbackMode` 分页参数为 `subCategoryId`/`pg`/`pz` 并增加新增条数 `added===0` 停止保护。
- 隔离保障：基于远端 `1.4.2-beta10`（`9ebafd8`），仅修改外层 `jsLib` 两处函数及 `circle` 1 个懒加载模块，其余 **28 个模块**与 Stable 正式版字节级未动。
- 校验：Node `vm` 跑通 `qfCircleApiProbe2970 → qfOfficialMapCircleSet → qfCircleView`，联网实测《诡秘之主》（`12284194304381320`）、《宿命之环》（`25717621709972840`）及 `1016572786`（奇数 17 位 ID `15091515905810275`），均精确透传 `shuPingId`（无舍入）、恢复 `topPosts`/`donateMsgs` 渲染，`v1/circle/getcirclepostlistV2` 的 `sortType=8` 两页各 20 条全部 `SubType=5000` 且无重复 ID，`sortType=6/7` 各 20 条；并在 `v1/circle/getcircledetail` 仅含 `PostCategoryList`「书评」项时验证兜底提取成功；未混入书友圈 `filters`。
- SHA-256 为 9a911ca40e3a20264e80f0e578b04799def17a86d5fc037298c730da55cebebd，1812386 bytes，versionCode 14211。待安卓真机复核。

## 2027-01-02 · 聚合阅读 1.4.2-beta10 · 起点书友圈动态分类与连续翻页

- 基于 beta9，仅替换 circle 模块，保留其他 28 个模块与正式版。按书生成动态、精华和同人分类，支持展开筛选、子分类、夜间模式与活动过滤提示。
- 首屏和续页统一使用 pg、pz、postCategoryId 和 subCategoryId。按书、圈、分类、子分类和排序独立去重。精华逐条检查 IsEssence，同人子类校验 SubTag。整页重复或请求失败保留已有帖子并显示原页重试。最近评论首屏返回 -999 时提示并切换到同类最近发布。
- 联网复核[前次核查](research/qidian-circle-category-audit-7.9.490.md)中的七本书。五个原先遗漏的分类均取得普通和精华帖。主测试 36 组共 74 页，收到 1458 条记录，其中 19 组连续三页，各组内无重复 ID。不同筛选之间允许同帖出现。
- 《诡秘之主》精华角色相关三页 60 条均为精华。另测两本书的四类同人精华首屏，135 条均符合精华及子标签。最近发布另测《诡秘之主》精华全部、精华角色相关、同人图各两页，每组各 40 个不同 ID。
- 打包后在 Edge 移动视口通过阅读器桥接适配联网检查切栏、切排序、分页和打开详情。模拟 -999、空响应、整页重复和普通帖混入精华。普通分类未返回逐帖分类时以请求 ID 为依据，未核对官方逐帖顺序。阅读 MAX 安卓真机待复核。
- SHA-256 为 ab84b57bc1f8fdccca5e06d91985b3b7690b86d889a01e2ec8599371d70acea9，1811661 bytes，versionCode 14210。

## 2027-01-02 · 聚合阅读 1.4.2-beta9 · 精简重建 QQ 评论样式与修复点赞图标
- 彻底清除 `review_qq` 内部 4 层历史冲突样式，重建单一清爽的「晴空星海蓝」三栏样式表（CSS 体积由 24.0KB 降至 10.7KB），修复吸顶栏、居中蓝色笔触下划线、引用卡片、连续细线列表、楼中楼与暗色/液态玻璃模式的层叠覆盖问题。
- 修复 `LIKE_SVG` 缺少 `fill="none" stroke="currentColor"` 导致点赞图标实心变黑的问题，补齐图片/灯箱 `referrerpolicy="no-referrer"` 与 `#qq-lb` 返回键逐级关闭。
- 隔离保障：仅修改 `review_qq` 1 个懒加载模块，其余 **28 个模块**及 Stable `1.4.1` 字节级未动。
- SHA-256 为 b300a3fc503759385e05d1c4e3603d40775f27f0f42ea79c17a5310c6b20d79e，1826927 bytes，versionCode 14209。待安卓真机复测。

## 2027-01-02 · 聚合阅读 1.4.2-beta8 · 对齐起点三栏排版美化 QQ / 七猫 / 番茄评论界面
- 参考起点 `.qdReader` 清爽阅读排版，将 QQ（`review_qq` · 晴空星海蓝）、七猫（`qimao_home` · 暖阳橘猫）、番茄（`fanqie_home` · 暖珊瑚红）评论页统一升级为：连续纸感细线列表、精简吸顶栏与方框「文」/半圆主题图标、品牌色渐变笔触下划线、左侧紧凑头像 + 中间正文与底行元数据 + 右侧竖排线性点赞三栏结构、左竖线缩进轻底楼中楼、内联回复展开按钮、长按 460ms 复制与底部悬浮提示及回到顶部按钮，同时保留各平台品牌标识与原有交互功能。
- 七猫补充 viewport 缩放锁定、头像加载失败首字兜底及灯箱返回键支持；QQ 支持长按状态栏查看诊断且保留液态玻璃模式与错误自动显现；番茄完整保留 HEIC 修复、图片重试、游标修复、作者赞过印章与原文偏好记忆。
- 隔离保障：仅修改 `review_qq`、`qimao_home`、`fanqie_home` 3 个懒加载模块，其余 **26 个模块**及 Stable `1.4.1` 字节级未动。
- SHA-256 为 ec1d2d384dbb3f6901b3c510cc47abdb178a0188723c9b65e3a6b1846ccfb6db，1830415 bytes，versionCode 14208。待安卓真机复测。

## 2027-01-01 · 聚合阅读 1.4.2-beta7 · 修复万相漏页并优化切源
- 修复万相跨页正文缺失，校验同章连续页码并复用目录。分档记忆近期成功源，短期后移失败源，部分相邻候选并发搜索。并发获取网页校验引用与作家说，保留原错章校验、段评对齐和多接口兜底。
- Node 桥接联网对照 beta6，测试《诡秘之主》前四章。移动网页返回 403，APP 接口返回实时段评。万相补齐 9 页正文，四章正文气泡 160 → 322，QQ 浏览器保持 324，抽查 5 处段评首屏无遗漏。未做安卓真机测试。
- 含实时段评的加载时间中位数，优选冷启动 7.71 → 8.10 秒、翻章 1.24 → 1.37 秒，兜底冷启动 7.44 → 6.15 秒、翻章 3.33 → 3.96 秒。每组冷启动 2 次、翻章 6 次，受网络波动影响。
- SHA-256 为 c0d3955eddb528b284d14dfc3b29ff155f00827461d8b2a6a6339fa5a1f1b12a，versionCode 14207。

## 2027-01-01 · 聚合阅读 1.4.2-beta6 · 加快切源后章节加载
- 阅读页切换优选或兜底源只刷新正文，保留各源近期缓存和冷却状态。正文校验和段评对齐分批并发读取引用，复用同章结果，保留错章校验和失败兜底。复用相邻目录条目，书旗同位精确匹配时免全目录扫描。
- Node 模拟阅读桥接，验证七猫与得奇切换、目录错位与重入、书旗 2000 章目录及错章拦截。样例中 8 次串行请求改为 3 批，部分失败时仍回退。未做安卓真机测试。
- SHA-256 为 7811a610f8d7a31809f51059b6c33f17611ea11415624c987752f52375f095db，versionCode 14206。

## 2027-01-01 · 聚合阅读 1.4.2-beta5 · 优化起点详情、章节和段评加载
- 起点详情复用页面解析结果，并发补充资料，减少慢请求等待。正文按章读取气泡样式，短时复用段评计数。推荐和热门段评首屏在内存保留30秒，最新排序不使用该缓存。
- 使用《诡秘之主》页面和模拟桥接对比详情规则，验证 100 段正文两种气泡输出一致。回放 26 页次段评，三种排序和回复数据与旧版一致。Edge 模拟桥接验证免费及 VIP 首屏重开。实时网页段评请求失败，未做安卓真机测试。
- SHA-256 为 20aa0554e158f9f073ee7c3d140509a2e26ee9a8b61110e8b9a35da888068bc4，versionCode 14205。

## 2027-01-01 · 聚合阅读 1.4.2-beta4 · 修复七猫文字书漏搜
- 修复七猫搜索和换源漏掉附带听书专辑的文字小说，继续过滤纯音频和短剧。
- 实测七猫《星辰大道》（随散飘风，1926983）搜索、详情及 1530 章目录，Node 模拟阅读桥接验证主页与聚合匹配，回放检查纯音频过滤。未做安卓真机测试。
- SHA-256 为 3b893329801c30205d60a381631f39dcd7c4022686dbf7084ccca8901e7e8847，versionCode 14204。

## 2027-01-01 · 聚合阅读 1.4.2-beta3 · 区分主页搜索和四平台搜索
- 主页搜索限定当前平台，阅读搜索和换源同时查询起点、QQ阅读、七猫、番茄。结果标注平台，保留同名同作者作品的各平台链接和原有书号直达功能。
- 实测四个平台的《千秋契》搜索接口，使用 Node 回放响应（模拟起点 DOM 和阅读桥接），验证主页隔离、聚合 57 条含相关推荐、分页参数、单源超时和同名换源链接。未做安卓真机测试。
- SHA-256 为 dd56fdd8c7b6dd615090a5d18a3ce7dda5cf4fc8a44bfd557ad06f04806f090b，versionCode 14203。

## 2027-01-01 · 聚合阅读 1.4.2-beta2 · 记住段评原文显示偏好
- 四个平台共用段评原文显示偏好，切换段落和章节后保留选择。QQ 阅读从章评切回段评时保留选择，起点补载原文时保留复制按钮。
- Edge 模拟书源存储，验证四个平台 16 次打开、切换及 QQ 页签往返。未做安卓真机测试。
- SHA-256 为 133edbd6f6d71eb011528b1052c34ed6b3c295a7e5aab4b1d9021fe904b0e2a3，versionCode 14202。

## 2027-01-01 · 聚合阅读 1.4.2-beta1 · 三平台评论界面
- QQ 阅读使用蓝色分段标签与对话卡片，七猫使用暖黄猫耳卡片和爪印，番茄使用珊瑚红与分隔线列表。重绘三个平台的章末入口，保留评论数、原有点击目标和深色模式。
- Edge 使用模拟评论检查 320、360、414 宽度及深浅主题。与 1.4.1 对比 24 组章末入口参数、评论页脚本及其余模块。未做安卓真机测试。
- SHA-256 为 461e48e18c07ab55d0b7afbf75bda7be84efcb6f1a93724622b4535849ace888，versionCode 14201。

## 2027-01-01 · 聚合阅读正式版 1.4.1
- 由 1.4.1-beta16 发布，书源地址不变，正式版归入小说分组。
- 段评随书籍主页切换，统一章名与正文气泡样式，精简章末入口和作品资料。优化起点段评连续翻页、去重、楼中楼回复和推荐评论，章名段评与章末本章说独立显示。更新起点书评、书友圈和角色档案，按需加载星耀守护数据。同作者作品和推荐书籍支持在阅读 MAX 内打开详情，调整推书弹窗底部布局。修复番茄评论图片、回复及分页问题。
- SHA-256 为 9aa20751a95dedbd521ded2032b04413cf6f52d2983fc0e63b59c8dad5ad70a1，versionCode 14100。

## 2027-01-01 · 聚合阅读 1.4.1-beta16 · 统一段评来源与气泡样式
- 段评固定跟随书籍主页，移除来源选择，忽略旧版强制 QQ 设置，QQ 加载失败不切到起点。章名与正文共用气泡样式，保留原点击目标。精简 QQ、七猫的作品资料标题和 QQ、七猫、番茄的章末卡片，保留章评数量与入口。
- 本地执行书源规则，对比六种气泡的普通和热评输出，验证四个平台来源、QQ 空响应、评论设置页和三种章末 SVG。未在安卓真机验证。
- SHA-256 为 679a4e387cac2390e77d395613d7082160151e2bb82c7938a9bd5c2fb317386e，1802889 bytes，versionCode 14116。

## 2027-01-01 · 聚合阅读 1.4.1-beta15 · 推书弹窗与角色档案
- 固定推书弹窗底部，窄屏两列，保留站内链接与复制操作。调整角色档案布局，星耀守护按角色单独加载，展示等级、星耀值、守护人数和可用的升级进度，失败可重试。
- 实测《千秋契》lookfor 和 v1/bookrole/starinfo，按字符串保留角色 ID。角色总值取 RoleStar.RoleStarValue 或 TotalNum，避免混用榜单数值、比心和总值。金绛云 661 星耀值、93 位守护者，慕寻真 2289151 星耀值、2709 位守护者，数值随时间变化。
- Edge 模拟触摸，回放接口响应验证跨角色切换、重复点击、错配重试及推书链接和复制操作。安卓原生弹窗与桥接仍待真机确认。
- SHA-256 为 7595ad32543bb73624d70f3d9039399039dde2c8ad809db50f328269324f1d48，1804918 bytes，versionCode 14115。

## 2027-01-01 · 聚合阅读 1.4.1-beta14 · 同作者推书使用 MAX 站内链接
- 推书卡片改用阅读 MAX 的 legado://import/addToBookshelf 协议，传入当前聚合阅读书源标识。移除 beta13 的原生跳转脚本，保留复制 ID、复制书名，不打开搜索或官方网页。
- 核对阅读 MAX 3.26.123121 的 [弹窗链接处理](https://github.com/Suml-1/Legado_Max/blob/fc6bc7a3b9477ecb237d289133b0c6cc71fd9e84/app/src/main/java/io/legado/app/ui/widget/dialog/BottomWebViewDialog.kt) 和 [详情打开流程](https://github.com/Suml-1/Legado_Max/blob/fc6bc7a3b9477ecb237d289133b0c6cc71fd9e84/app/src/main/java/io/legado/app/ui/association/AddToBookshelfDialog.kt)。已存在的书籍按地址打开，新书走详情解析和搜索记录保存，不自动加入书架。
- Edge 模拟触摸三组推书卡片及两个复制按钮，拦截链接检查 origin、书名特殊字符和书籍 ID，使用样例数据执行书源详情初始化。未在安卓真机验证页面跳转。
- SHA-256 为 f64c871415f30cc137ff49b9a6986bd4545d32678afff150ce5d254581372610，1802095 bytes，versionCode 14114。

## 2026-12-31 · 聚合阅读 1.4.1-beta13 · 推书直达站内详情
- 作者其他作品、书友还看过、同类精选优先使用当前聚合阅读书源打开阅读器原生详情。取消搜索和网页跳转，保留独立复制按钮，不支持原生跳转时在弹窗内提示。
- 对照 [阅读 R 原生详情传参](https://github.com/refgd/legado/blob/accef33f047d6b3236a9e4291fec4fee2a575fbb/app/src/main/java/io/legado/app/ui/book/SearchBookOpenHelper.kt)，使用当前详情页的弱引用和书源标识。通过 WebView run 桥接，限定本次列表内的书籍 ID。
- Edge 模拟阅读器和 Android 接口，点测三组卡片、复制、原页关闭及桥接缺失。未在安卓真机验证页面启动和返回。
- SHA-256 为 146d8592b14f923362b167e1a828226d6c3c92dcac18103443fc1dfe8e44eea0，1804671 bytes，versionCode 14113。

## 2026-12-31 · 聚合阅读 1.4.1-beta12 · 同作者与推书
- 点击作者作品、书友推荐或同类精选的封面与书名，优先按起点 ID 搜索。保留独立复制 ID 和复制书名按钮，增加操作提示和起点详情入口。
- Edge 模拟阅读器接口，点测三组卡片、独立复制、搜索失败及无接口时的提示。未在安卓阅读器实测。
- SHA-256 为 4ddaec1c5405459a89c5cdc03583496e771b1470a857885ca6d7f7756b6a197f，1802308 bytes，versionCode 14112。

## 2026-12-31 · 聚合阅读 1.4.1-beta11 · 起点角色卡
- 角色目录支持搜索名字、身份、阵营和标签，可按比心数排序并跳转。支持左右滑动、按钮切换、立绘放大与横屏分栏，缺图时使用封面或姓名首字。星耀守护只展示已有数据，移除不可用的互动入口。
- Edge 模拟触摸，使用样例验证目录排序、标签查找、跳转、滑动、放大、星耀信息、横屏及窄屏。未在安卓阅读器实测。
- SHA-256 为 f62cffb69ebca8199bd385471ae20c29383ba5e56c1ea1a5e16cc807cb05fd33，1800590 bytes，versionCode 14111。

## 2026-12-31 · 聚合阅读 1.4.1-beta10 · 起点书友圈排版
- 书友圈使用书名题头和吸顶导航，分类横滑，排序常驻右侧。区分打赏、置顶和精华，统一头像、正文、评论数与点赞数，点击帖子进入详情。适配深色模式和窄屏，沿用现有接口、筛选和翻页逻辑。
- Edge 模拟宽度 320、360、390、430 像素，使用样例帖子检查窄屏及吸顶，另测明暗配色、隐藏活动、切换精华、打开和返回详情。未在安卓阅读器实测。
- SHA-256 为 a2367368fcdcc59796a813a0f3455f43bc0481826ce1d2b059ff9aa9cb1c838b，1801127 bytes，versionCode 14110。

## 2026-12-31 · 聚合阅读 1.4.1-beta9 · 补齐推荐段评与章评 UI
- 修复加载入口隔页消失、重复页提前停止、楼中楼预览导致首批重试跳页。保留 beta8 段评样式并应用到章末本章说。
- 12 个样本按三种排序分别比较文字主评 ID。详见[对照记录及测试范围](research/qidian-paragraph-beta9-validation.md)。
- SHA-256 为 cd677ac6ca21cc73a91e801637603cbd0ea082bf8fd3a0765e7fdda86d3392da，1797606 bytes，versionCode 14109。

## 2026-12-31 · 聚合阅读 1.4.1-beta8 · 起点段评展示优化
- 仅更新 review_local_ui 的展示和交互。连续列表、红色标签下划线、右侧点赞、紧凑楼中楼，长按评论文字复制，长按排序栏左侧文字查看诊断。默认仍使用原推荐顺序。网页热门和最新仍按已加载数据排序。
- Edge 回放未登录 majax 实际响应，3489766 / 349523326 段 37 首屏 2 条，1010868264 / 414074529 章名两页共 22 条，三种排序主评 ID 顺序均与 beta7 相同。模拟样本检查明暗主题、320/390/430 像素宽度、长昵称和勋章、展开收起、长按及滑动取消。未在 Android 真机复测。
- SHA-256 为 98a7c42a3fc7af4de04b66350ce231710c5af0e99a081e26938b457e763da679，1796187 bytes，versionCode 14108。

## 2026-12-31 · 聚合阅读 1.4.1-beta7 · 精简起点段评分页按钮
- 移除「多加载 5 批」。网页短页已满足摘要与接口总数且无继续分页标志时收尾，保留滑动翻页、加载更多、重试和重复页补查。
- Edge 模拟数据回归覆盖 3 条段评切换三种排序、13 条跨页去重、滚动触底、接口低报总数、失败重试和重复页补查。未在 Android 真机复测。
- SHA-256 为 40012ab41a298cf7306e96262fbec441719a710f2d6d8c081141e46a35a96a3d，1793391 bytes，versionCode 14107。

## 2026-12-31 · 聚合阅读 1.4.1-beta6 · 分离章名段评与本章说
- 章名只使用独立段评摘要中段号 -1 的正计数，保留原段评多接口回退。更新快照版本。章末不借章名计数或列表，章末请求失败后重试章末接口。
- 未登录实测 App 与网页摘要，Edge 回放实际响应。《全职法师》3489766 第 1487、1488 章首次和重复打开均无章名气泡，章末分别显示 12、16 条主评。《诡秘之主》414074529 保留两个入口，majax 章名首屏返回 12 条，章末显示 23 条主评。
- 模拟 majax 失败后 4m 接续，章末重试成功和全部失败均未串用章名。未在 Android 真机复测，旧正文需刷新。
- SHA-256 为 321d0c1d8569ea018f19f16bed300e678c826e8cac2bdda2a1103cb4492726a2，1793743 bytes，versionCode 14106。

## 2026-12-30 · 聚合阅读 1.4.1-beta5 · 修复起点章名评论
- 独立章名段评使用 dp，章末预览生成的气泡使用 zp 打开本章说。快照保留来源，旧 dp 气泡在所有来源均无主评且有有效空响应时尝试本章说。
- 《全职法师》3489766 第 1487、1488 章（349523326、349601500）实测摘要均无 -1，网页章名列表为空。本章说接口上报章评与段评合计 27、22，计数并非独立主评数。
- Edge 回放脱敏接口响应，beta4 复现加载失败，beta5 推荐、热门、最新翻页后分别显示 12、16 条主评，重复页停止。对照《诡秘之主》第一章保留 dp。未在 Android 真机复测。
- SHA-256 为 4fbc3e046631fd92a662e8cda10bcb71a54d67e26850e07519edaf449bd21035，1794207 bytes，versionCode 14105。

## 2026-12-30 · 聚合阅读 1.4.1-beta4 · 起点段评兼容增强
- 免费章节优先 App V2，VIP 优先 majax。保留旧版网页及 App 兼容入口，增加独立分页、重复页保护和补查入口。
- 推荐保留服务端顺序，网页热门和最新按已加载内容排序。支持多加载 5 批及暂停，切换排序共享网页缓存。
- 楼中楼合并内嵌预览和接口结果。详见[三版对比与测试边界](research/qidian-paragraph-beta4-validation.md)。
- SHA-256 为 `2f2342171c765277a9fdad067313f627482526e1239f386e637fc9a0bfc56f87`，1793556 bytes，versionCode 14104。

## 2026-12-30 · 聚合阅读（qidian-next）1.4.1-beta3 — 修复番茄评论图片/回复/分页与起点章名气泡 999+
- **番茄评论（`fanqie_home`）**：评论/回复请求独立下发 `os_api=26`/`os_version=8.0` 避免返回 WebView 无法解码的签名 `.heic` 图片与头像；补齐多字段图片去重提取、`referrerpolicy="no-referrer"`、图片失败点击重试与头像首字圆标回退；段评/章末回复默认传 `comment_type=1`（空时兜底 `null`）修复带图评论丢楼中楼；章评有 `endIdx>=10000` 时优先走新版接口并修复游标第 2 页断链；严格校验 `hasMore && nextCursor` 移除假「加载更多回复」按钮；补齐 `cli.total` 真实总数并锁定 viewport 防误缩放。
- **起点章名气泡与全皮肤 999+（`review_common`）**：按方案 A 将章名暖金细框 SVG 改为统一紧凑 `viewBox="0 0 48 36"`，避免 3~4 位数字被拉宽压扁；数量超过 999 统一显示 `999+`；章名及全部 5 套 SVG 皮肤升级 `1~2 / 3 / 4位` 三档字号与居中基线防溢出。
- **热评条防重叠（`review`）**：`qdHotHtmlV20` 改为按全角/半角视觉宽度截断（上限 `18.5`），消除长热评与右侧 `♡ 999+` 重叠；快照升级 `b20`、热评视觉缓存升级 `hot-b20`。
- **隔离保障**：仅修改 `fanqie_home`、`review_common`、`review` 3 个懒加载模块，其余 **26 个模块**字节级未动；Stable `1.4.0` 严格未动。
- **SHA-256**：`6c66a31d3281be677c77a298f2ce3266190fd873cc7084d5e45d628a06c17345`（1787962 bytes）；`versionCode: 14103`。

## 2026-12-30 · 聚合阅读 1.4.1-beta2 · 起点段评

- 章名和正文段评改用服务端三排序，每页取 50 条，分批显示。配图单独分页，失败可重试原页。
- 《诡秘之主》首章最新时间恢复，配图总数和部分推荐名次仍与截图有差异。见[实测与交接](research/qidian-paragraph-beta2.md)。正式版未改。

## 2026-12-30 · 聚合阅读（qidian-next）1.4.1-beta1 — 升级起点官方 V2 独立书评与书友圈加固
- **官方 V2 书评流（`circle`）**：按研究文档接入 `getcircledetailV2` → 动态 `ShuPingId` → `getcirclepostlistV2`，支持「默认推荐(8) / 最新回复(6) / 最新发布(7)」三排序与逐页 `Cursor` 游标翻页；全量 16+ 位长整数 ID 按十进制字符串保留；同 ID 合并更新统计；移除 60 条硬截断，显示「已加载 N 条」；无 `ShuPingId` 时显式提示并提供独立「查看书友圈普通讨论」入口。
- **富卡片、V2 详情与楼中楼**：渲染 `FrameUrl` 头像框、`TitleInfoList` 徽章与 `BookReviewTagPage` 阅读凭证；长评/按赞/隐藏活动均设为默认关闭的可选本地筛选；详情改走 `v2/circle/getpostdetail`（V1 兜底）并支持 `v1/circle/getreviewdetail` 分页展开全部回复，关闭详情恢复列表滚动位置，返回键逐层回退。
- **书友圈加固与详情均衡**：动态顶部新增 `TopPostV2` 置顶与 `DonateMessage` 打赏条；增加 `feedGen` 防止切 Tab/排序旧响应覆盖；修复 `qfNextFeed` 异常误判到底与重复页未推进；新增可选「隐藏活动」；均衡 `ruleBookInfo.intro` 的 `dataColumnsV1114` 双列数据排布。
- **隔离保障**：其余 **28 个模块**（含 `fanqie_home` / `qimao_home`）与 Stable `1.4.0` 字节级未动。
- **SHA-256**：`313cf26efa4f53e9ea8b46336205a8fa2aefc739f53cdf6d223a1963e0cb9a44`（1785027 bytes）；`versionCode: 14101`。

## 2026-12-30 · 聚合阅读（qidian-next）Stable 1.4.0 — 由 1.3.1-beta21 原样晋升正式版
- **晋升基线**：由 `1.3.1-beta21`（`e40fc1f`）原运行代码直接晋升 Stable（`versionCode: 14000`），正式更名为「🌈 聚合阅读」并启用专属图标；全部 **29 个懒加载模块**与 `1.3.1-beta21` 字节级一致，`bookSourceUrl` 保持不变，Beta 通道文件严格未动。
- **核心里程碑**：四主页自由切换（起点 / QQ阅读 / 七猫 / 番茄小说）；新增仅小说部门的独立「番茄小说主页」（纯 JS 官方协议直读免替换源、锁定番茄书评/章评/段评/楼中楼、暖珊瑚红定制 UI 及 WebView 桥接修复）与独立「七猫主页」；10 自动替换源（含飘天、梦溪阁）+ 69 书吧手动终极兜底；起点详情 JSON 解析根治、暖金章名气泡、高还原版权页、独立去噪精选书评与返回键逐级回退。
- **SHA-256**：`89ce05709116f2b894cffda677347f36e218b5cfe88cd7afd19104e74b70866c`（1780104 bytes）；`bookSourceUrl` 保持不变。

## 2026-12-30 · 聚合阅读（qidian-next）1.3.1-beta21 — 修复番茄书评/章评/段评 WebView 桥接序列化 Bug
- **根因修复（`fanqie_home`）**：阅读端 `showBrowser` 的 `run` 桥接会将 Rhino 返回的 JS 对象强制转为字符串 `"[object Object]"`，导致 `JSON.parse` 报错 `SyntaxError: "[object Ob"`。现将 `qfFqCommentPageDataModV132` 与 `qfFqReplyPageDataModV132` 全部返回路径（含异常分支）统一改为 `JSON.stringify(...)`，并在前端 `parse(v)` 同时兼容对象与 JSON 字符串。
- **隔离保障**：其余 28 个懒加载模块与 Stable `1.3.0` 字节级未动。
- **SHA-256**：`7d540920e49ef84407ed197840b1d03fee3dc2311f80b00da81edb92b97570ca`（1779617 bytes）；`versionCode: 13121`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta20 — 新增独立「番茄小说主页」与番茄定制评论 UI
- **独立第 4 主页（`fanqie_home`，28→29 模块）**：纯 ES5/Rhino 官方协议直连（SM3/Simon/Speck/AES-128-CBC/GZIP + `X-Argus`/`X-Helios`/`X-Ladon`/`X-Khronos`），使用独立 `qf_fq_dev_v1`/`qf_fq_dir_*`/`qf_fq_sid_v1` 存储键，绝不触碰 `source.setVariable()`。
- **小说部专属发现与搜索**：14 个官方榜单 + 54 个小说分类（无短剧/漫画/听书）；双通道搜索（`novel.snssdk.com` 主路 + `search/tab/v` 兜底）及 `fq:ID` 直达。
- **免替换源 & 锁定番茄评论**：番茄书籍直读 `batch_full/v`，隐藏替换源设置、「查可用源」与跨平台段评切换；精确 `<p idx>` 段评气泡对齐，章末定制「🍅 番茄章评」矢量卡片。
- **定制番茄评论 UI**：暖珊瑚红主题与亮暗自适应、书评评分条与半星评分、「阅读X小时后点评」、段落原文引用卡、官方徽章与「作者赞过」印章、表情解码、楼中楼分页回复、图片灯箱支持返回键逐级回退。
- **隔离保障**：其余 28 个懒加载模块与 Stable `1.3.0` 字节级未动。
- **SHA-256**：`0dac0614ae1bc36ec95468bb24e9b819d41aff20d63dbc0a216dfb0dced45f9c`（1779642 bytes）；`versionCode: 13120`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta19 — 根治详情 JSON 解析失效、精修章名气泡与书评排版及返回键
- **详情 JSON 解析根治（`QF_OfficialClient.parseJson`）**：修复正则误改转义字符串内 `origin_logid` 长整数导致 `v3/bookdetail/get` 静默返回空对象的根因，并增加原始 `JSON.parse` 兜底，同步修复版权页与书籍详情页数据。
- **章名评论气泡（`review_common` + `review`）**：消除扁宽留白，按位数自适应 `44×36` / `52×36` 透明暖金细框并放大居中数字，升级 `b19` 快照。
- **版权信息页（`copyright`）**：`cat()` 清洗 `VIP`/`连载` 等噪音词，4 字分类自适应字号与 `92/280/468` 三列间距，图片抓取超时收敛至 `4.5s`（2 UA）。
- **书评与书友圈（`circle`）**：话题 JSON 转 `#话题#`、剥离图片元数据 JSON 并提取配图、全量解码 `[fn=xx]` 表情、修复横向溢出裁切；详情页与灯箱接入 `pushState`/`popstate`/`hashchange` 返回键逐级回退。
- **隔离保障**：仅更新 `review_common`/`review`/`copyright`/`circle` 4 个模块及外层 `parseJson`，其余 24 个懒加载模块与 Stable `1.3.0` 严格未动。
- **SHA-256**：`7d77f45bba96768b2389d62bcf56d9dc438fce66b256eb2c34b2da5624c6be38`（1716692 bytes）；`versionCode: 13119`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta18 — 精修章名气泡居中、高还原版权页与独立去噪精选书评
- **章名评论气泡（`review_common` + `review`）**：移除全部 5 种 SVG 气泡样式中被 AndroidSVG 忽略的 `dominant-baseline`，改用精确数值基线；章名默认气泡升级为透明底暖金细框（`viewBox="0 0 56 36"`、`fill="none"`），修复数字顶边偏移，升级 `b18` 快照。
- **版权信息页（`qidian_app` + `copyright`）**：修复 `qfAppBookDetailV57` 失败结果缓存 6 小时的根因并增加 `v2/bookdetail/get` 兜底；支持 `v2` 顶层字段及书架 `kind` 回退避免「作品」占位；收紧 `560` 宽全宽大字号高还原排版与 `#57BC84` 翡翠绿波浪线。
- **独立精选书评（`circle`）**：新增 `qfCircleBookReviewHtmlV132` 独立书评视图（「精选长评 / 全部书评 / 高赞书评」），自动过滤领称号、活动、签到、晒票等水贴并支持长评少时平滑回退；普通书友圈保持原三 Tab 视图不变。
- **隔离保障**：仅更新 `review_common`/`review`/`qidian_app`/`copyright`/`circle` 5 个模块，其余 23 个懒加载模块与 Stable `1.3.0` 严格未动。
- **SHA-256**：`1a05dab57edb2b4a52caa8c4114b03740356d9c39165c3027df4e479ebd643a4`（1713203 bytes）；`versionCode: 13118`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta17 — 修复版权页字段过滤与双标题、精选书评透传与章名气泡
- **版权信息页（`qfOfficialMapCopyright` + `copyright`）**：修复适配器剥离 `authorAvatar`/`intro`/`tags`/`publishLabel`/`authCopyRight`/`descCopyRight` 的根因；去除 SVG 重复「版权信息」标题并紧凑重排；修复「作品」占位与空作者简介兜底。
- **精选书评（`qfOpenQidianCircle` + `circle`）**：修复外层函数丢弃 `opt` 导致与书友圈相同的根因；SSR 直入「精华」长评 Tab 且空时自动拉取；补齐新版分类名。
- **章名评论气泡（`review_common` + `review`）**：修复默认 `MAX原生` 下 `chapter.putImgUrl` 不支持 `bubble://` 导致的章名气泡消失（章名固定走暖金 SVG，正文段内气泡保留 `MAX原生`）；兼容 `pid<=0` 与章末总数兜底，升级 `b17` 快照。
- **隔离保障**：仅更新 `copyright`/`review_common`/`review`/`circle` 4 个模块，其余 24 个懒加载模块与 Stable `1.3.0` 严格未动。
- **SHA-256**：`dce02e871fe2a381d7931004628defb8d056d423b3ac7a69d3f780f800fdc96f`（1698497 bytes）；`versionCode: 13117`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta16 — 参考起点助手全面优化版权页、详情页、段评、书评与同作者推书
- **版权页升级（`copyright`）**：修复万字换算除以 `1e6` 的旧 Bug；读取真实作者头像、`JoinTime` 上架时间、UGC 标签与正版文案；复刻波浪分割线、右上角肖像与《书名》翡翠波浪下划线。
- **详情页与同作者·推书（`qidian_app` + `ruleBookInfo`）**：修复将出圈指数误读为评分的 Bug；直读 `AuthorInfo`/`BookUgcTag`/`HonorTagList`/`FansInfo`/`RoleInfo`；快捷入口升级 3×2，新增「精选书评」与「同作者·推书」（复制 `qd:ID` 直达）。
- **段评弹窗与章名气泡（`review_local_ui` + `review_common` + `review`）**：支持 `TitleShowType=3` 彩色称号牌、深色徽章图与加载失败文本兜底、右侧竖排点赞栏、`M月D日 HH:MM` 时间格式、回复头像框及中文文本表情；章名气泡暖金主题。
- **书友圈与书评（`circle`）**：支持 `defaultTab`/`defaultFilter` 直达「书评」精选，补齐精华/书评徽章、IP 属地、全屏看图灯箱与一键复制。
- **隔离保障**：仅更新 `copyright`/`qidian_app`/`review_common`/`review`/`review_local_ui`/`circle` 6 个模块，其余 22 个懒加载模块与 Stable `1.3.0` 严格未动。
- **SHA-256**：`e2ea47180cc9f90ba3b0ce0accc5150d0dd7ce91d3e4fbc7c798300da0266432`（1697662 bytes）；`versionCode: 13116`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta15 — 全面优化章节替换匹配与起点/QQ段评智能对齐
- **章节替换匹配升级（`match` + `QF_ChapterMatcher`）**：剥离卷名前缀与求月票/加更/万字尾注；支持纯数字章号（如 `120. 标题`）；新增 `上/中/下` 与 `1/2·2/2` 分章防误配、Dice 模糊标题匹配及 `±15` 章号漂移容错。
- **起点段评对齐升级（`review` + `review_align`）**：智能对齐覆盖全部兜底源（含万相/飘天/梦溪阁），优选源段数偏差≥3 或越界时自动升级；跳过开头最多 3 行重复标题/卷名/站点头噪声；新增同行气泡碰撞去重。
- **锚点与外推加固（`review_align` + `review_qq`）**：按桶选最高热度段取锚、`span=1` 精确优先、单调性异常锚点剔除、`[0.45, 2.2]` 钳制斜率外推，防止尾段堆积。
- **隔离保障**：仅更新 `match`、`review_align`、`review`、`review_qq` 4 个模块，其余 24 个懒加载模块与 Stable `1.3.0` 严格未动。
- **SHA-256**：`e2b14dd0992e4d4100b51af14e9d77810e26b22fcd10745d5d576df0534146f5`（1677203 bytes）；`versionCode: 13115`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta14 — 新增梦溪阁自动兜底源（code 38）
- **新增自动兜底源**：新增 `fallback_mxg`（梦溪阁小说 `https://s.folongteng.com/`，代码 `38`），全源升至 **10 自动源（5 优选 + 5 兜底）+ 1 手动终极兜底（69书吧）**，懒加载模块 `27 → 28`，注册源 `10 → 11`。
- **免登录与双层解密**：仅接入小说部分（忽略漫画/登录），内置外层 AES-256-CBC 与内层 AES-128-CBC 解密；多采集站按 `updated_at` 降序优选最新站，缺章自动回退次新站；接入笔名变更章节指纹校验。
- **全链路同步**：更新快捷面板、10源并发测活、一键查可用源及 `tools/health_check_sources.mjs`；其余 27 个懒加载模块与 Stable `1.3.0` 严格未动。
- **SHA-256**：`0f1f5702bde3b748940b4b080c3b335ac1c5bb8db60137444af44dd4defb4425`（1672077 bytes）；`versionCode: 13114`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta13 — 差异化美化七猫与 QQ 段评页及章末章评入口图标
- **QQ阅读「晴空星海蓝」**：章末入口升级为蓝青渐变书本气泡矢量卡片 + 条数胶囊；热评卡换装橙红渐变徽标；段评弹窗改用冰蓝底圆角轻卡、胶囊分段 Tab、渐变左条引用卡，并修复空白原文仍显示空引用框的问题。
- **七猫「暖阳橘猫」**：章末入口定制猫耳暖橘气泡图标 + 爪印暗纹卡片；神评条升级暖金圆角卡片；段评/章评/书评页换装暖米白纸感底、猫耳顶栏徽标、紧凑胶囊热门/最新切换，新增段落原文引用卡片、一键复制与图片点击放大。
- **隔离保障**：仅修改 `review_qq` 与 `qimao_home` 两个模块，其余 25 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`00310277cc8164ab1f7f3ad043cfdbeeb42096914afc38a3dc15306cbce785e4`（1661563 bytes）；`versionCode: 13113`。

## 2026-12-29 · 聚合阅读（qidian-next）1.3.1-beta12 — 新增七猫主页（发现/搜索/官方直读/段评神评章评书评）
- **三主页切换**：新增 `🌙 七猫主页`（与起点 / QQ阅读并列），发现页支持男频 9 榜、女频 9 榜、分类与标签 12 项及出版图书 12 类；搜索自动同步并支持 `qm:ID` 直达。
- **官方直读免替换源**：七猫主页书籍正文直接通过官方接口 + AES-128-CBC 解密读取，绕开替换源路由，详情页与快捷面板自动隐藏替换源入口。
- **完整七猫评论**：默认跟随主页使用七猫官方评论，接入段评气泡（标准 `"style":"TEXT"` + 5 套 SVG 皮肤）、神评卡片、章评入口、七猫书友圈书评（热门/最新/标签筛选）、楼中楼回复及 103 个内嵌表情包；单击 `◎` 打开七猫书评。
- **模块化与隔离**：新增 `qimao_home` 与 `qimao_emoji` 两个 gzip 懒加载模块（`25 → 27`），其余 25 个模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`6cf2d372b44173baafc457ec5a6bba7c1446d0612339e0ead7bce3d7836f5765`（1656256 bytes）；`versionCode: 13112`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta11 — 新增 69书吧手动终极兜底源（code 33）
- **手动终极兜底**：新增 `fallback_69`（69书吧 `https://www.69shuba.com`，代码 `33`，`manualOnly: true`），全源为 **9 自动源 + 1 手动兜底**，懒加载模块 `24 → 25`。
- **零打扰隔离**：`qfTierProvidersV310` 默认过滤 `manualOnly`，严格不进入 `全源智能`、`兜底源·自动`、`9源并发测活` 与查可用源自动扫描；仅在快捷面板选「69书吧(手动)」、设置页选「69书吧」、书籍变量填 `33` 或在查可用源点「手动锁定 69书吧」时激活。
- **过盾与解析**：复用阅读 WebView UA 与 Cookie，遇 Cloudflare Turnstile 时弹出可见浏览器手动完成验证后接续解析；支持 `#catalog` 倒序目录自动纠正、笔名指纹校验及正文净化。
- **隔离保障**：其余 24 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`6cefb1212bf5b3b788f9610c2ddb9a706672e007e947261c4f43d9ed74ee1731`（1120690 bytes）；`versionCode: 13111`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta10 — 修复飘天文学搜索冷却误报「未匹配到本书」
- **根因修复**：`piaotia.com` 对单会话启用 20 秒搜索冷却（`jieqiVisitTime`），此前 `qfProbeBookV129` 命中后未缓存 `bind`，切回阅读页立即重复搜索触发冷却错误页并误报「未匹配到本书」。
- **缓存与流程优化**：`qfProbeBookV129` 命中后立即持久化 `qf_v131_bind_pt_` 绑定缓存（切回阅读页 0 次重复搜索）；`ptSearchBookV131` 优先在首次 `articlename` 结果上执行笔名章节指纹校验，避免冷启动多发作者搜索；真实触发冷却时准确提示「搜索冷却中（间隔需20秒）」。
- **隔离保障**：其余 23 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`000305b3ef36c15fa914ddb520d0391db102512a198882eaa0a45da817045056`（1111468 bytes）；`versionCode: 13110`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta9 — 修复「一键查可用源」无法锁定飘天文学（lock_37）
- **根因修复**：`qfCheckBookProvidersV129` 原硬编码正则仅放行 `lock_(?:2[12356]|3[125])`，导致选中飘天文学（`lock_37`）后返回未写入 `custom="37"`。现改为动态校验 `QF38_CODES[act.slice(5)]`，兼容全部已注册源。
- **文案与隔离**：同步修正空态文案「继续检测 4 个兜底源」；全部 24 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`b6d453b7b344cf48ed920bcff53a7c42daa2234fa76383b852a816b163c378af`（1110420 bytes）；`versionCode: 13109`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta8 — 新增飘天文学兜底源（code 37）
- **新增兜底源**：新增 `fallback_pt`（飘天文学 `https://www.piaotia.com/`，代码 `37`），兜底源增至 4 源，全源升至 **9 源**（5 优选 + 4 兜底），懒加载模块 `23 → 24`。主打补强老牌长篇大书干净单页正文。
- **协议与解析**：完整适配 GBK 搜索与转码，兼容多结果列表（`table.grid`）与单书直跳 302 双响应形态，支持作者检索兜底及笔名变更指纹校验；精准提取飘天无 `body`/`content` 容器章节正文，剔除顶部广告表及导航噪声。
- **全链路集成**：同步更新快捷面板、9源并发测活、一键查可用源及 `tools/health_check_sources.mjs` 每日定时巡检；其余 23 个懒加载模块字节级不变，Stable `1.3.0` 严格未动。
- **SHA-256**：`b87a441e9bde89a600475992468af4f5d4a19c05782db460d9624869aa0b6e16`（1110669 bytes）；`versionCode: 13108`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta7 — 修复段评气泡偏小（对齐阅读MAX标准 TEXT 宽度）
- **根因修复**：`Suml-1/Legado_Max` 的 `TextChapterLayout.kt` 对 `style` 区分大小写（`"TEXT"` 分配 `1.5556x reviewCharWidth`，小写 `"text"` 仅分配 `1.0x`）。已将 `review_common`（`qdBubbleDataV20`）与 `review_qq`（`qqQqBubbleDataV130`）全部 4 处气泡（起点/QQ 的 `MAX原生` 与 SVG 皮肤分支）统一改为 `"style":"TEXT"`，升级后请将阅读MAX全局气泡缩放恢复默认 `1.0x`。
- **SVG 皮肤比例微调**：按各自 `viewBox` 比例调整 5 套内置 SVG 皮肤尺寸（胶囊气泡 `180×110`、墨韵圆章 `168×148`、软萌猫耳 `180×150`、极简线框 `180×120`、兼容SVG `180×142`）。
- **文案与隔离**：更新设置与帮助提示文案（并清理帮助文本重复措辞）；其余 21 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`dcda1b83ab62af9245fa231cbb77f94495668d9db5dfdbc2fb180c23f2e95801`（1101964 bytes）；`versionCode: 13107`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta6 — 修复段评气泡点击延迟变长
- **移除全局限流瓶颈**：移除 `1.3.1-beta5` 新增的 `concurrentRate: "4/1000"`（后台预加载占满 4/s 队列导致前台点击段评气泡排队等待数秒），恢复与 Stable `1.3.0` 一致的秒开速度。
- **QQ 签名与对齐提速**：`qfQqSignedHeadersV130` 启用跨 Rhino 上下文内存缓存（`qf_qq_hdr_v131`，TTL 3 分钟），消除重复 bcrypt 签名耗时；`qfQqBuildAlignMapV131` 锚点上限收紧为 3 个、总预算 3s，锚点/热评单次超时收紧至 2.5s / 2s。
- **隔离保障**：其余 22 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`053254ce2f0827c83e82e96939b1b65c1bba444244ee6eea9a9eb0fbc21ed792`（1101830 bytes）；`versionCode: 13106`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta5 — 高级搜索指令 + 双主页自定义按钮 + 气泡安全净化 + 限流保护
- **高级搜索指令**：新增 `qfParseSearchCmdV131`，支持 `ID直达`（纯数字 / `qd:ID` / `qq:ID`）、`@条件筛选/排序`（`完本/连载/3更/7更/30更/免费/精品/30万~200万字` + `更新/收藏/字数/推荐/月票`）与 `@角色名`（如 `@萧炎`）；起点直连 `majax/search/list` JSON，QQ 支持 `cardtype=43` 角色卡提取及本地筛选/排序。
- **双主页按钮与净化**：`callBackJs` 自定义按钮单击改为 `qfReadCustomBtnClickV131`（起点书进书友圈，QQ 书进本章章评/段评）；`QF_ContentCleaner` 与 `ruleContent.replaceRegex` 增加气泡安全尾注净化（清除残留 `(本章完)/🎭` 且保护紧随的段评气泡）。
- **并发限流保护**：新增 `concurrentRate: "4/1000"` 防批量缓存触发风控；全部 23 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`2c97c26c37480de0dc4150c92f13ae09dbd0e7ebe619362670137c11fa1f7f90`（1101603 bytes）；`versionCode: 13105`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta4 — 死代码/注释瘦身 + 每日定时接口巡检 Action
- **安全瘦身**：书源体积 `1220836` → `1087672` bytes（减少 **130.0 KB**）；词法级清理块注释与多余空行（jsLib 360 处、loginUrl 10 处、exploreUrl 0 处），Gzip 压缩 `provider_common`（节省 4364 bytes，解压字节 100% 一致），移除 13 项零引用废弃存根/设置项（`setting:69验证时弹窗, qfCommentPrefV315, QF_COMMENT_ROUTE470, qfCommentRouteL1PutV470, qfCommentRouteL1GetV470, qfServerCoreFnV82, qfSmCommentApiV315, qfServerDataV319, qfQtAuthorSayV332, qfServerSummaryV315, qfServerChapterPackV315, qfShowServerCommentV315, QF_LegacyCompatibility`）。
- **定时巡检 Action**：新增 `tools/health_check_sources.mjs` 与 `.github/workflows/health-check-sources.yml`（每日 06:00 UTC+8 + 手动触发），巡检双主页 6 个核心接口（含动态签名 QQ 段评）、8 个替换源与离线完整性门禁；异常自动开/更新告警 Issue，恢复后自动关闭。
- **CI 同步**：`tools/sync_qidian_next_beta_detail.py` 默认标题/更新文案同步为「聚合阅读」；其余 22 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`8472fa517d1d02a03f0e00c34c18bf209eaeb63ebf1df712641e2848350fcb7a`（1087672 bytes）；`versionCode: 13104`。

## 2026-12-28 · 聚合阅读（qidian-next）1.3.1-beta3 — 品牌升级 + 专属图标 + 5 套气泡皮肤 + QQ热评预览
- **品牌与图标**：正式更名为 `🌈 聚合阅读 · Beta`（保留原 `bookSourceUrl` / `id` 无缝覆盖更新），新增专属双源聚合矢量图标 `assets/juhe-yuedu-icon.svg`；订阅源仓库升级 `UI Beta 21`，卡片支持渲染各源 `icon` 图标，快捷面板标题同步嵌入迷你图标。
- **气泡皮肤**：`review_common` 与 `review_qq` 共同支持 5 套内置轻量 SVG 皮肤（`兼容SVG` / `胶囊气泡` / `墨韵圆章` / `软萌猫耳` / `极简线框`，均适配亮暗与热评），默认仍为 `MAX原生` 零开销。
- **QQ阅读体验**：正文末尾新增可选 `QQ热评条预览`（受 `热评显示` 开关控制，6 小时缓存、非阻塞降级），QQ阅读书籍详情页新增 `💬 QQ章评` 快捷入口。
- **隔离保障**：仅更新 `review_common`、`review_qq`、`jsLib`、`ruleBookInfo`、`loginUi/loginUrl` 及订阅源 UI；其余 21 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`d7e04c3f556f380959fc68b2cce2ddc8c716ba8bc6825772d1bacd9693416985`（1220836 bytes）；`versionCode: 13103`。

## 2026-12-28 · qidian-next 1.3.1-beta2 — QQ段评智能对齐 + 双主页发现页多维筛选
- **QQ段评智能对齐**：在 `review_qq` 新增 `qfQqBuildAlignMapV131` 三层对齐引擎（官方/同段数保持 `1:1直连` 零额外请求；替换源按 `起点文本锚点`、`纯QQ原文/字数锚点`、`单锚点偏移/比例缩放` 逐级对齐）；跳过最多 3 行重复标题/卷名/头噪声，尾段不再丢失，同行冲突去重保留最高赞气泡，诊断面板新增「对齐方式与段数统计」。
- **发现页多维筛选**：起点与 QQ阅读双主页顶部新增 2×2 筛选栏（排序 / 状态 / 字数 / 付费），分类标题显示当前筛选标签并支持一键重置；QQ 状态按实测修正为 `0=完结`、`1=连载`；榜单 URL 保持纯净不受筛选影响。
- **隔离保障**：仅更新 `review_qq`、`jsLib` 与 `exploreUrl`，其余 22 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`0477d212d10e46beaf337c4403232a32f7469cd5f6f1d1247b9c9146daddb92e`（1216788 bytes）；`versionCode: 13102`。

## 2026-12-28 · qidian-next 1.3.1-beta1 — 替换源精简（12→8）+ 正文质量与分页字数护栏
- **精简替换源**：移除 4 个失效/重复源：得间（24，JS 验证墙）、69书吧（33，CF 403 墙）、速读谷（34，退化首页模板）、肥猫（36，与顶点完全重复的 yutinglu 后端），保留 5 优选（七猫/书旗/QQ浏览器/酷我/小说迷）+ 3 兜底（顶点/得奇/万相）；懒加载模块 27→23；旧码兼容 `24/33/34→自动`、`36/肥猫→顶点`。
- **正文质量护栏**：新增 `QF_ContentGuardV131` 并接入 `QF_ProviderExecutor.fetch`，支持每书近 6 章滚动中位数基线、防爬/占位拦截、异常偏短拦截（放行感言/请假/番外）、重复块自动去重、连章异常自动截断或拒绝（`GUARD_REJECTED`），拦截时立即清理 L1 与内存缓存，避免脏正文滞留 8 分钟。
- **万相加固**：`wxContentByUrlV527` 新增重复页前缀指纹停机与 18000 字累计上限，防同章循环与超长拼接；其余 22 个懒加载模块字节级不变；Stable `1.3.0` 严格未动。
- **SHA-256**：`e1118890a56f211069182eab513517bb3fa170f8d63192909fdf8bbc0ed634fb`（1203262 bytes）；`versionCode: 13101`。

## 2026-12-28 · qidian-next Stable 1.3.0 — 由 1.3.0-beta8 原样晋升正式版
- **晋升基线**：由真机确认通过的 `1.3.0-beta8`（`f68882f`）原运行代码直接晋升 Stable（`versionCode: 13000`），仅更新正式版名称与显示版本号，全部 27 个懒加载模块字节级一致；Beta 通道文件严格未动。
- **核心里程碑**：新增可切换「QQ阅读主页」（发现榜单/全量分类/细分 + 搜索同步 + 原生详情/目录/免费章直读 + VIP 走 12 源替换）；段评来源默认「跟随主页」并支持 `qq-direct` 免搜索直连；包含 QQ段评楼中楼与 UI 统一、章节防错配、设置页 DOM ID 冲突修复、段评首开修复、可选液态玻璃弹窗与万相分页连章修复。
- **SHA-256**：`e666d8eaee67baad3e0545f7bdb9155ee0cbeed8a4139b50bd2bd235e4e8ceb2`（1224637 bytes）；`bookSourceUrl` 保持不变。

## 2026-12-28 · qidian-next 1.3.0-beta8 — 新增可切换 QQ阅读主页（发现分类/榜单 + 搜索同步 + 段评跟随主页）
- **双主页切换**：发现页顶部新增 `主页` 选择（起点 / QQ阅读）及 QQ `频道` 选择（男频 / 女频），支持四大榜单与男频 15 大类 / 女频 11 大类全量细分；登录页新增「切换主页」按钮。
- **搜索与正文联动**：搜索自动随主页切换（QQ 走 `commontgw` 签名接口，起点保持原链）；原生 QQ 详情/目录/免费章直读，VIP 章无缝接入 12 源替换链（含已修复的万相）。
- **段评跟随主页**：`段评来源` 默认升级为「跟随主页」（起点书 → 起点段评，QQ书 → QQ段评且走 `qq-direct` 免搜索直连）；其余 26 个懒加载模块字节级不变，Stable `1.2.9` 严格未动。
- **SHA-256**：`4a646d9560351b97651079a0cde97e9f324231f595dcf2cb38ee2aa69fba09ce`（1224748 bytes）。

## 2026-12-27 · qidian-next 1.3.0-beta7 — 修复万相替换源连拼多章（3 千字变 1.2 万字）
- **根因**：`www.wwxsc.com` 章节分页末页把「下一页」换为「下一章」但复用 `i.fa-arrow-circle-right` 图标；`fallback_wx` 原先只取首个该图标链接，导致翻页循环连续抓满 8 页（约 4 章）。
- **修复**：新增 `wxChapterStemV527` / `wxIsSameChapterNextV527`，仅跟随含「下一页」（不含「下一章」）且 URL 为同章 `_N.html` 的链接，翻页循环增加硬终止保护，并清理首尾「上一页 / 下一页」。
- **SHA-256**：`b47a6c550929b52294609442d4db9f5bece513388ed5d527bd70c6ea70133c24`（1197769 bytes）；其余 26 个懒加载模块字节级不变，Stable `1.2.9` 严格未动。

## 2026-12-27 · qidian-next 1.3.0-beta6 — 修复替换源/VIP 章节 QQ阅读段评整章错位
- **根因**：起点书在 VIP 边界（如 `上架感言` / `一些话` / 分卷重置）后，QQ阅读自动给每条目录前加顺序 `第<cid>章 `（如《光阴之外》`第121章 第一百一十八 总有老实人`、《苟在初圣魔门当人材》`第97章 再冲筑基`）；旧版 `qfQqResolveChapterV130` 章号加分（`+60`）高于核心标题匹配（`+50`），导致偏移后永远错配到同章号的错误章节。
- **修复**：重构分层防错配算法（全标题 → 净核心 → 去括号核心 → 包含/Dice，纯章号仅无副标题时兜底）；修复「第X卷 第Y章」误取卷号与双章号前缀解析，保留（上/下）防串章；`qfContentEntryV38` 全路径透传精确书名/章名/章序，未命中时强制刷新一次 QQ 目录；「诊断」面板新增起点章 / QQ章 / 匹配模式 / 正文源。
- **SHA-256**：`17e6fb0948acf931497e267c789cf9983cdc15394f0617bbbba3fc97a2b8db8b`（1197624 bytes）；其余 26 个懒加载模块字节级不变，Stable `1.2.9` 严格未动。

## 2026-12-27 · qidian-next 1.3.0-beta5 — 修复 QQ段评楼中楼正文并统一头像/时间/复制按钮
- **楼中楼修复**：对齐 `userIdeaDetail` 真实字段 `originalContent` / `originalUser` / `replyOriginalUser` / `originalImages` / `createTimeStr`，解决真机回复正文为空的问题。
- **视觉与交互统一**：补齐 24px 回复头像（彩色字母兜底）、回复对象标注、配图灯箱、展开/加载更多/收起；新增「复制原文」与主评/回复一键「复制」按钮，统一底部时间/复制/SVG点赞行布局。
- **SHA-256**：`7407dd93ffab40ca6ee3b8a6cd4334585444f68f5a0caded8557791972c9974f`；其余 26 个懒加载模块字节级不变，Stable `1.2.9` 严格未动。

## 2026-12-27 · qidian-next 1.3.0-beta4 — 修复 Android Rhino globalThis 与气泡点击缺 Meta 导致 QQ段评静默回退
- **Rhino 兼容修复**：`review_qq` 移除全部 3 处 `globalThis`（改为局部 `_qqRoot` 对象）与 `require()` 分支，避免在 Android Rhino 1.7 懒模块闭包内抛错。
- **点击上下文补齐**：新增 `qfQqGetBookMetaV130` / `qfQqGetChapTitleV130` 多层兜底（对象 → 变量 → 内存/持久缓存 → 起点 m 站轻量获取），并在 `qfContentEntryV38` 持久化书名/章名缓存。
- **可观测回退**：`qqOpenFromQidianClickV130` 返回 `{ok, reason}`，回退时 Toast 提示并写入起点段评「诊断」面板（`QQ回退`）。
- **SHA-256**：`bdb374f43bc9a54ad9027c4a7e009b6315b81137061532e157aaeb1c9221d0da`；其余 24 个懒加载模块字节级不变，Stable `1.2.9` 严格未动。

## 2026-12-27 · 阅读书源仓库 RSS UI Beta 20（0.5.0-beta20）— 强一致性防缓存，杜绝卡片/导入版本错位
- **根因**：`UI Beta 19` 在手机网络下 `api.github.com/.../commits/main` 超时后仍复用 `localStorage` 旧 `S.sha`（如 `ae58198`），导致卡片展示主线 `1.3.0-beta3` 而点导入仍走旧提交 `beta2`。
- **修复**：停止持久化旧 `S.sha`；并发校验 `rawFresh` / `cdnFresh`，`!cdnFresh` 时自动清 SHA 并将主导入/复制按钮切换至主线；`fetchLatestSha` 超时放宽至 7s 并支持 `java.ajax` 回退。
- Stable `1.2.9` 与 Beta `1.3.0-beta3` 书源本体严格未动。

## 2026-12-27 · qidian-next 1.3.0-beta3 — 修复段评首开失败、QQ段评切换与来源文案
- **首开失败修复**：`review_local_ui` 将 `QF_AVA_PAL_V130` / `uiDiagBoot` 移至首次 `load()` 之前并内置调色板兜底，消除 `var` 提升导致的首次渲染抛错。
- **QQ段评切换修复**：`showCmtV20` 动态分流已缓存章节点击至 `qqOpenFromQidianClickV130`（未收录自动回退起点）；`review_qq` 支持中文数字章号（如「第一章」）；`qfSetting` 补充 `source.getLoginInfo()` JSON 兜底。
- **文案统一**：起点显示「起点段评」，QQ阅读显示「QQ段评」。
- **SHA-256**：`d480efbdcbcab638cebf7a38d83bca5a983434aa3bb6aebd4671f10bcbbc60cd`；其余 24 个懒加载模块字节级不变，Stable `1.2.9` 严格未动。

## 2026-12-27 · 阅读书源仓库 RSS UI Beta 19（0.5.0-beta19）— @CommitSHA 防缓存根治 + 按钮排版修复
- **防缓存根治**：`startJs` 自动拉取 `api.github.com/.../commits/main` 最新 SHA 锁定 jsDelivr 不可变地址（`@<sha>`），彻底消除 12h 分支缓存与清缓存限流；并发请求 Raw 与 CDN 并按 `updatedAt`/`versionCode` 单调保新，旧缓存永不覆盖新版；状态栏显示短 SHA；切线路自动刷新。
- **排版修复**：书源卡片按钮改为两行对齐（首行全宽「导入 / 更新」，次行均分网格「设置 / 复制 / 日志」），消除「日志 ▾」孤立换行。
- **CI 加固**：`tools/purge_jsdelivr_cache.py` 识别 `throttled: true` 自动跳过重试，避免触发长时间限流。
- Stable `1.2.9` 与 Beta `1.3.0-beta2` 书源本体严格未动。

## 2026-12-27 · qidian-next 1.3.0-beta2 — 修复多级设置页中文 DOM ID 冲突导致开关无法开启
- **根因**：`loginUrl` 原用 `key.replace(/[^A-Za-z0-9]/g, "_")` 生成控件 ID，导致同字数中文键全部碰撞为 `____`/`___`/`_____`/`______`；1.3.0-beta1 新增 4 字下拉项「段评来源」「段评皮肤」排在 4 字开关「起点段评」「热评显示」前，`getElementById("____")` 始终命中下拉框（`checked=undefined`），导致每次保存强制关闭起点段评与热评显示。
- **修复**：新增 `qfMKeyId423`（Unicode 十六进制唯一 ID）替换全部 6 处生成逻辑；`qfMSave423` 与 `qfBookInfoSettingsSaveV1114` 保存后立即清除 `QF_CFG40_MAP` 与章节装饰快照缓存；同步 `loginUi` 为 `v1.3.0-beta2`。
- **SHA-256**：`50255c67d2c32e98214e490e0b1bc6a26032b5475a2c811b4672b32e73a94ad6`；全部 27 个懒加载模块字节级不变，Stable `1.2.9` 严格未动。

## 2026-12-27 · qidian-next 1.3.0-beta1 — 新增 QQ阅读段评与段评弹窗升级（待真机确认）
- **基线**：基于已晋升的正式版 Stable `1.2.9`（`55a8b99`），**Stable `1.2.9` 严格未动**作为安全兜底。
- **QQ阅读段评（`review_qq`）**：新增可选「段评来源」（`起点段评` 默认 / `QQ阅读段评`），游客免登录直连 `commontgw.reader.qq.com` + `book.qq.com/api/book/detail/chapters`；接入笔名章节指纹匹配；支持本段/本章切换、游标翻页、楼中楼回复、图片灯箱；未收录自动回退起点段评。
- **段评弹窗升级（`review_local_ui`）**：新增可选「段评皮肤」（`默认` / `液态玻璃`，仅顶栏与浮动按钮启用 SDF 边缘折射）；固化半屏防误拖配置；新增可折叠「诊断」面板（默认收起、出错自动高亮）；升级确定性彩色字母头像兜底并统计头像加载结果。
- **SHA-256**：`e597d7644f581e260670c981a1bdea3ccecd3965ad81448b26c4ca42539b4e7a`；其余 24 个懒加载模块字节级不变。

## 2026-12-27 · qidian-next Stable 1.2.9 — 由 1.2.9-beta11 原样晋升正式版
- **晋升基线**：直接沿用 `1.2.9-beta11` 运行代码晋升正式版（`versionCode: 12900`），不新增业务修改，作为后续 `1.3.0-beta1` 升级的稳定兜底版本。
- **包含能力**：SUM 版阅读 MAX 深度适配（MAX原生段评气泡、全链路主题跟随、一体化快捷面板、12源并发测活）、12 源多正文引擎（6优选+6兜底，新增肥猫/顶点/小说迷并修复七猫/书旗/万相）、详情页一键查可用源对比与笔名变更章节指纹交叉校验引擎。
- **SHA-256**：`35f12aea35ac2952f5acdddfa77d0995aa3904cc38b31ad2c75aa181a6901afa`；`bookSourceUrl` 保持不变。
- **发布同步**：Stable Source、Manifest、Stable Subscription、Stable Bundle、RSS Stable Detail 与 `tools/purge_jsdelivr_cache.py`（新增 Stable 文件自动清缓存）。

## 2026-12-27 · qidian-next 1.2.9-beta11 — 笔名变更章节指纹校验 + 新增小说迷优选源(26) + 12源检测（待真机确认）
- **笔名变更 / 作者合并引擎**：新增 `qfResolvePenNameCandV129` + `qfVerifyChaptersMatchV129` + `qfGetQidianFingerprintsV129`，精确书名+作者未命中时，对完全同名候选拉取起点真实章节指纹进行交叉核对；确认同一本书（如《全职法师》起点「鱼的天空」↔ 各源「乱」/ 小说迷「阅文」）才绑定并标注 `笔名:xxx`，同名异书（如《惊悚乐园》傀儡先生）则 0 命中严格拦截并显示 `同名异作者(...)`。
- **新增小说迷优选源（`preferred_xsm` / 26）**：接入 `com.wbydq.txtreader` v2.2.2 官方签名接口（`novel/read.wowonongjia.com`），支持目录/正文读取与笔名校验，纳入优选源与默认首屏快检。
- **12 源检测与路由**：`🚀 12源并发测活` 与 `🔍 查可用源`（6 优选 + 6 兜底）全面支持 `lock_21..26` 与 `lock_31..36`；其余 15 个核心懒加载模块字节级不变；SHA-256：`a7cf05c6e5da53f1926b91ceda9bf0c9f576f940d2841c932b8a992152c7bd5b`；Stable 1.2.8 严格未动。

## 2026-12-27 · qidian-next 1.2.9-beta10 — 新增肥猫(36)/升级顶点(31) + 修复七猫/书旗/万相搜索与检测（待真机确认）
- **七猫（`preferred_qm` / 21）**：移除返回 404 的失效 tourist 登录，改为官方直签协议（`api-bc` / `api-ks`），支持短篇 `reader_agent=1` 与 EPUB 章节解压；测活探针改 `https://api-bc.wtzw.com/`。
- **书旗（`preferred_sq` / 22）**：兼容嵌套模块书籍提取与变体搜索（严格校验作者并过滤听书误配），移除详情页对 `source.get/put` 的硬依赖，查可用源优先走高速 `SQ_openToc` JSON。
- **万相（`fallback_wx` / 35）**：对齐 Donor 搜索表选择器（`table tbody tr` + `a@title` + `td:eq(1)` 作者）及目录/下一页选择器，精简搜索入口并补齐无作者行详情二次校验与 `og:novel:latest_chapter_name` 回退。
- **顶点（`fallback_my` / 31）+ 新增肥猫（`fallback_fm` / 36）**：同步 `yutinglu` `261116` 家族修复（`DPRE/DPATH` 短 ID、逗号前缀 `F()`、UTF-8 `D8` 搜索解密与首条 IV 覆盖恢复），修复无章节标题时多候选误抛异常；31 展示名更新为「顶点」并保留「猫眼」内部兼容键。
- **路由与检测面板**：「🚀 11源并发测活」与「🔍 查可用源（5优选 + 6兜底）」全量纳入肥猫(36)与顶点(31)，支持 `lock_31..36` 锁定；其余 20 个懒加载模块字节级不变；SHA-256：`545641567aca44f1057236597f49a2621a0b142fb49196b45bfc44e3560b1623`；Stable 1.2.8 严格未动。

## 2026-12-27 · qidian-next 1.2.9-beta9 — 修复查可用源卡死/Rhino 正则 + 详情按钮对齐 + 段评弹窗美化（待真机确认）
- **严重 Bug 修复**：移除 `qfCheckBookProvidersV129` 中 Rhino 不兼容的 ES2018 `/[s\p{P}]+/gu` 正则，改为 ES5 安全正则并增加外层异常提示。
- **速度优化**：默认先快检 5 优选源并立即出结果，支持一键续检 5 兜底源合并对比 / 刷新全部 10 源；提速 `preferred_dj / preferred_kw / fallback_69 / fallback_wx` 的 `qfProbeBookV129` 为单次轻量探测。
- **UI 精修**：详情页 2×2 快捷入口统一 4 字等宽对齐（起点书圈 / 角色档案 / 查可用源 / 快捷设置）；段评弹窗新增「复制原文」按钮、复制/回复胶囊化与神评论印章防遮挡。
- 19 个其余懒模块字节级不变；文件体积：1143859B → 1146557B；SHA-256：`9968c0b9485155a127f164ddfef14600adeb31c7f629ae35b8e0db3f2e201d9e`；Stable 1.2.8 严格未动。

## 2026-12-27 · qidian-next 1.2.9-beta8 — 阶段 6：查本书可用源/最新章对比 + 详情页/角色卡/书友圈 UI 美化（待真机确认）
- 面向 SUM 版阅读 MAX（`Suml-1/Legado_Max`）优化第六阶段：只更新 Beta 通道，Stable 1.2.8 严格未动。
- **核心新功能**：新增「🔍 查本书可用源」（`qfCheckBookProvidersV129` + 全部 10 个 Provider 新增独立 `qfProbeBookV129`），一键检测哪些源收录了当前书并对比各源最新章节与起点进度（`同步最新 / 仅差 N 章 / 落后 N 章`），支持 5 分钟缓存、69 书吧防 CF 弹窗及一键锁定此源。
- **UI 全面美化**：书籍详情页（分隔线、当前正文源状态、对称 2×2 按钮、配色与段落优化）、角色卡（氛围模糊立绘背景、日夜间双主题自适应、毛玻璃标签）、书友圈（渐变卡片、筛选胶囊、帖子层次与深色对比度精修）。
- 12 个核心懒模块字节级不变；文件体积：1121069B → 1143859B；SHA-256：`22fa90369cbe0895ed18324dbcdeb48d4084cb2ca208b4b36faf04726fc245a1`。

## 2026-12-27 · qidian-next 1.2.9-beta7 — 阶段 5：合并快捷设置、纯净链接复制与交互式测活（待真机确认）
- 面向 SUM 版阅读 MAX（`Suml-1/Legado_Max`）优化第五阶段：只更新 Beta 通道，Stable 1.2.8 严格未动。
- **合并去重**：详情页快捷入口收敛为单行 3 按钮（书友圈 / 角色卡 / ⚡ 快捷设置），`qfReadQuickPanelV129` 直接委托 `qfBookInfoOpenContentSettingsV1114`，同步移除详情页已失效限免信息行。
- **新增回调**：接入 `clickCopyBookUrl` 与 `clickCopyTocUrl`（`qfCopyCleanQidianUrlV129`），自动复制纯净起点书页/目录链接。
- **测活升级**：`qfProbeAllProvidersV129` 增加当前书源冷却与历史成功次数标注，并支持报告底部一键处置（重置健康记录 / 锁定首个畅通优选源）。
- **规则打磨**：补全 `ruleSearch.checkKeyWord = "诡秘之主"`，美化 `ruleExplore.wordCount` 纯数字万字格式；同步 `loginUi` 为 `v1.2.9-beta7`；全部 24 个懒模块字节级不变。
- 文件体积：1124940B → 1121069B；SHA-256：`b5f21f179eecedf7e006fddedcb6883487148a07d6a27bf071fe08742a09c86d`。

## 2026-12-27 · 阅读书源仓库 RSS UI Beta 18（0.5.0-beta18）— 全新应用商店交互首页 + 修复 ruleDescription 回归
- **回归修复**：确认 `Legado_Max` `ReadRssViewModel.kt:77` 会在 `article.description` 非空时跳过 `ruleContent`；将 `ruleDescription` 恢复为 `"@js:' '"`，彻底恢复经典 8 分类视图完整详情与置顶导入按钮。
- **全面升级**：新增 `startHtml` + `startStyle` + `startJs` 应用商店式交互首页（缓存秒开 + 双线路容错拉取、实时搜索、分类 Tab、GitHub Raw/jsDelivr CDN 一键切换与测速、卡片直装/设置直达/复制直链/展开日志、日夜间主题同步、右上角 📑 切回经典分类）。
- `qidian-next-beta.json`（`1.2.9-beta6`）与 Stable `1.2.8` 严格未动。

## 2026-12-27 · 阅读书源仓库 RSS UI Beta 17（0.5.0-beta17）— 防反转义丢失导入按钮 + 交互与主题全面升级
- **根因修复**：`Legado_Max` 的 `Rss.kt` / `AnalyzeRule.kt:401` 会对 `ruleContent` 输出执行一次 `unescapeHtml4`，导致日志里的 `&lt;title&gt;` 被还原为真实 `<title>` 标签，吞掉后续全部导入按钮。
- **双保险防护**：① 净化 `qidian-next-beta 1.2.9-beta6` 在 `manifest.json` / `subscription/*.json` / `rss/data/details/beta/qidian-next.json` 的更新日志（无 raw `<`/`>`）并在 `tools/sync_qidian_next_beta_detail.py` 增加自动净化（`qidian-next-beta.json` 本体与 Stable 1.2.8 严格未动）；② RSS `ruleContent` 的 `esc()` 升级为双重实体转义，反转义后依然安全。
- **体验升级**：导入/更新与备用 CDN 按钮置顶到首屏卡片正下方；新增一键「复制直链」按钮；文章列表补全版本号/短日期/摘要；更新日志自动按要点分条列表排版；联动阅读 MAX 应用内日夜间主题；补齐详情页 `<title>`。

## 2026-12-27 · qidian-next 1.2.9-beta6 — 一体化快捷面板/正文设置与角色卡/标题修复（待真机确认）
- 面向 SUM 版阅读 MAX（`Suml-1/Legado_Max`）热修：只更新 Beta 通道，Stable 1.2.8 严格未动。
- 升级 `qfBookInfoOpenContentSettingsV1114` 为一体化「⚡ 本书快捷面板 & 正文设置」，解决已缓存书籍详情页不刷新也立即可用单书固定源、全局路由、评论开关、气泡样式与 10 源并发测活。
- 将 `ruleBookInfo.intro` 的「🎛 快捷面板」移至第二行防溢出；修复 `qfReadQuickPanelV129` 角色卡回调（`V20` → `V373`）；为 3 个 WebView 弹窗补齐 `<title>`；同步 `loginUi` 版本号为 `v1.2.9-beta6`。
- 全部 24 个懒加载模块字节级不变；文件体积：1118756B → 1124940B；SHA-256：`36248b51535a77fd5f167c5da0c3fa399ed485363e19c892f86a813d2da4fa91`。

## 2026-12-27 · qidian-next 1.2.9-beta5 — 搜索标签修复、详情快捷面板、首页模块、10源并发测活与评论复制（待真机确认）
- 面向 SUM 版阅读 MAX（`Suml-1/Legado_Max`）优化第四阶段 + 第三阶段热修：只更新 Beta 通道，Stable 1.2.8 严格未动。
- 修复 `ruleSearch.kind` 未展开 Java `ArrayList` 导致搜索标签出现中括号与字数重复的 Bug（同步加固 `ruleSearch.wordCount`）。
- 书籍详情页快捷入口新增「🎛 快捷面板」直达按钮；快捷面板与「🩺 诊断工具」均新增「🚀 10源并发测活」（调用 MAX 原生 `java.ajaxTestAll` 并发探测 5 优选 + 5 兜底源，自动回退顺序探测）。
- 接入阅读 MAX 原生 `homepageModules` 首页 6 模块（三江推荐、热门分类、男频风云榜、新书强推、女频榜单、畅销完本）。
- 本地段评页（`review_local_ui`）仅做 3 处外科级改动，新增轻量一键「复制」按钮；其余 23 个懒模块字节级不变。
- 文件体积：1106503B → 1118756B；SHA-256：`7b58746b355862753a7e974ac3178f151149cb9c4af0f3558d0992590ab90b78`。

## 2026-12-27 · qidian-next 1.2.9-beta4 — 本书快捷面板、清缓存联动、搜索补全与气泡放大（待真机确认）
- 面向 SUM 版阅读 MAX（`Suml-1/Legado_Max`）优化第三阶段：只更新 Beta 通道，Stable 1.2.8 严格未动。
- 阅读页长按自定义按钮直开「⚡ 本书快捷面板」，支持可视化切当前书正文源、全局评论开关、气泡样式、清本书源缓存及自动刷新正文。
- 详情页「清理缓存」联动清理本书旧源绑定/健康/学习/快照缓存（保留手动 `custom`）；设置中心保存后自动 `refreshContent()`。
- 补全 `ruleSearch.wordCount` 并净化 `ruleSearch.kind`；放大加粗 `兼容SVG` 气泡并补充 `MAX原生` 缩放指引；发现页分组标题居中。
- 22 个其余懒模块字节级不变；文件体积：1095144B → 1106503B；SHA-256：`6ef4b4f26cdeefcd31b1c2103b0455fbc43a232441735489d6cd3336fdb1c213`。

## 2026-12-27 · qidian-next 1.2.9-beta3 — MAX 原生段评气泡与全链路日夜间主题自适应（待真机确认）
- 面向 SUM 版阅读 MAX（`Suml-1/Legado_Max`）优化第二阶段：只更新 Beta 通道，Stable 1.2.8 严格未动。
- 默认启用 MAX 原生 `bubble://paragraph` 段评气泡（带 `&_=1` 防尾部 JSON 污染），自动联动「设置 → 段评气泡管理」样式/缩放/四色配色；设置页新增「段评气泡样式」（`MAX原生` / `兼容SVG`）。
- 新增 `qfMaxThemeV129` 主题感知器，适配热评/作者说/本章说/版权页 SVG、段评弹窗、书友圈双视图、多级设置中心与详情页正文设置，确保应用内日夜间模式优先于系统深浅色。
- 章节装饰快照 key 纳入气泡样式与主题签名；19 个非展示懒加载模块字节级不变。
- 文件体积：1085718B → 1095144B；SHA-256：`38bb212d0166c99f4ad04aa8e71a3dc77a4ded444b21b95b07bc4dc389381b15`。

## 2026-12-27 · qidian-next 1.2.9-beta2 — 移除限免/STV/失效服务器评论与冗余清理（待真机确认）
- 面向 SUM 版阅读 MAX（`Suml-1/Legado_Max`）专版优化第一阶段：只更新 Beta 通道，Stable 1.2.8 严格保持不变。
- 移除 5 个已失效限免源（情无/神魔/晴天/同人/X）与 STV 源（40/41），清理对应懒模块、注册表、设置项及 70+ 登录/检测函数。
- 移除 3 个已关停服务器评论模块（`review_server_core`、`review_server_ui`、`review_sunny`）及 `qfQwDecorateV1214` 每章判定，统一走起点本地段评链。
- 清理主 `jsLib` 约 44 KB 历史静态审计 JSON 与无效字段 `shouldOverrideUrlLoading`，更新 `variableComment` 与多级设置页文案，补齐得间（24）/酷我（25）书籍变量说明。
- 默认正文类别改为 `优选源`，兼容旧版 `限免源`/`STV源` 配置与书籍变量自动回退；24 个保留懒加载模块（含本地段评/书友圈/角色卡/彩蛋/版权与全部 10 个优选兜底源及 1.2.9-beta1 顶点修复）字节级不变。
- 文件体积：1346780B → 1085644B（减少 261136B）；`jsLib`：1060180 → 912738；`loginUrl`：113396 → 27981。

## 2026-11-14 · qidian-next 1.2.9-beta1 — 猫眼→顶点接口迁移（待真机确认）
- 参考用户上传的「🐈 顶点小说」书源，将 fallback_my 从失效的猫眼 /search、/novel 旧接口改为顶点 s.yutinglu.com 加密搜索、d.yutinglu.com 线路、catalog.yutinglu.com 目录、chapter.yutinglu.com AES 正文。
- 书籍匹配严格校验起点书名与作者；目录逐章解密后按章节号+核心标题精确匹配，拒绝同名异作者与低置信度串章。
- 按用户选择率优先线路，章节不可用时尝试其他线路；独立缓存防止复用旧猫眼映射。
- 保留「猫眼」选项和书籍变量 31，保留已有 Provider 接口六个导出名；书旗与其它 Provider、起点官方搜索/目录/评论不变。
- JS 语法/导出静态检查及模拟接口功能（成功正文、错误作者、错章节、备用线路）已过；真实网络及阅读真机未验证，按规则只发 Beta。
- 同步 Beta source、Beta Subscription、Novel Catalog、Manifest、Beta Bundle、RSS Beta Detail 和本 Release Log；Stable 1.2.8 不变。

## 2026-11-08 · qidian-next Stable 1.2.8 — 书旗 APP 修复真机确认晋升
- 用户真机确认 1.2.8-beta2 书旗正文恢复正常，正式版直接沿用已验证代码，不新增业务修改
- 书旗使用 APP 加密搜索、H5 全量目录及 OpenAPI 回退，CDN JSONP 正文及 chapterinfo 备用链
- 书名+作者双重严格命中；章节号与标题核心严格校验，避免串书、串章
- 书旗 Provider 继续独立懒加载，使用新版独立缓存；起点官方搜索、目录、评论、账号及其它 Provider 不变
- 发布同步：Stable Source、Manifest、Stable Subscription、Novel Catalog、Stable Bundle、RSS Stable Detail、Release Log；从活动 Beta/Novel 目录与 Beta Bundle 移除该逻辑源，Beta JSON 与详情文件作为历史保留。

## 2026-11-08 · qidian-next 1.2.8-beta2 — 书旗 APP 接口修复
- 参考 2026-11-04 书旗 APP 接口书源重接官方 APP 加密搜索（native_v3），替换旧书旗接口链
- 书旗目录使用 H5 全量真章名，失败降级 OpenAPI chapterlist；按绑定 bookId 缓存，避免跨书复用
- 书旗正文优先 c1/c2 CDN JSONP 多线路，失败降级 chapterinfo ROT13+Base64
- 匹配继续要求起点书名+作者双重一致，章节号不一致拒绝；低置信度转交后续 Provider
- 仅替换 preferred_sq 懒模块，Stable 1.2.7、起点搜索/目录/评论、账号和其他 Provider 不变；待真机确认
- 静态验证：主 JSON/书旗 JS 语法、原有导出 ABI、非书旗字段一致性通过；接口是否真实可用仍以阅读真机测试为准。

## 2026-09-24 · qidian-next 1.2.8-beta1 — 书旗严格书籍/章节匹配
- 真机发现固定书旗把《惊悚乐园》（三天两觉）错误绑定为同名但作者为“傀儡先生”的书，随后目录只有1章/番外，导致第079章无法匹配。
- 书旗候选改为书名+作者双重严格校验；仅书名相同不再允许绑定。
- 绑定缓存升级为 v48，并在使用前二次校验书名/作者，避免旧错误绑定继续生效。
- 章节匹配增加章节号硬约束；可解析章节号不一致时直接淘汰，索引距离只作低权重 tie-break。
- Hint/Window 缓存加入已绑定书旗 bookId，避免换书后复用旧章节命中。低置信度直接失败并交给后续 Provider。
- 仅 preferred_sq 懒模块变更；Stable 1.2.7 与目录/评论/版权/账号/其它 Provider 不变。

## 2026-09-15 · qidian-next Stable 1.2.7
- 用户真机确认 `1.2.7-beta11` 已解决测试评论中的截断 Emoji 显示问题，并明确要求晋升正式版。
- Stable 直接沿用该 Beta 运行代码，不在发布阶段新增业务逻辑。
- 评论：首屏10条、按需滚动分页、官方 TitleImage 标签、头像兼容/兜底、配图/配音、楼中楼与回复分页继续保留。
- 表情：保留 `[fn]` 等 token 兼容；新增 U+F000..U+F8FF -> U+1F000..U+1F8FF 截断 Emoji 恢复，真机已确认 `U+F60D -> U+1F60D 😍` 正常显示。
- 目录继续冻结在 Stable 1.2.4 已确认的 Argus v1 + QDSign/QDInfo / `N/C/P/V/Vo/T` 主链；版权、正文、账号、搜索、Provider 不变。
- 发布同步 Stable Source / Manifest / Stable Subscription / Novel Catalog / Stable Bundle / Stable Detail；活动 Beta 条目与 Beta Bundle 中同逻辑源移除，Beta 物理文件保留作历史/后续开发基线。

## 2026-09-15 · qidian-next 1.2.7-beta11
- beta10 真机码点诊断抓到 `U+F60D`；这是 `U+1F60D`（😍）截掉最高 `0x10000` 后的低16位。
- 新增受限 PUA 恢复：`U+F000..U+F8FF -> U+1F000..U+1F8FF`，用 surrogate pair 输出，修复 supplementary-plane Emoji 的 16-bit 截断。
- 其它未知字符继续显示码点，不猜映射；评论请求链及其它业务域冻结。

## 2026-09-15 · qidian-next 1.2.7-beta10
- 真机表现为少数表情正常、部分表情仍为方框；停止继续修改签名/请求执行层，转向表情协议兼容。
- 保留旧 `[fn=N]` 映射，并增加 `[emoji=N]` / `[face=N]` / `[emot=N]` / `[expression=N]` token 支持。
- 递归识别 Emoji/Face/Expression/Sticker 等元数据；有官方图片 URL 时以内联图片渲染。
- 未识别占位符在 Beta 显示真实 U+码点，便于下一轮按证据补映射。
- 其它业务域冻结。

## 2026-09-15 · qidian-next 1.2.7-beta9
- beta8 真机仍有方框，确认妙想天开与当前实现最大的剩余差异是请求执行层：妙想天开在 showBrowser 前的书源规则上下文请求评论。
- 新增外层 donor seed：精确使用妙想天开的 DESede/createSymmetricCrypto、qdBuildReq 和 java.ajax 语义，pz=10，并发预取当前段落最多10页。
- 评论页优先消费外层原始 DataList；可疑回复按 ID 优先从 seed 恢复 Content；原 WebView 链仅作兜底。
- 其它业务域冻结。

## 2026-09-15 · qidian-next 1.2.7-beta8
- beta7 真机仍有乱码；代码核对确认富身份融合 `qfReviewFusePackV502` 只复制 Reader 的 TitleInfoList，没有复制 Reader 原始 Content。
- 新增受限 Content 融合：结构正文含占位字符，或 Reader 行明确带 `[fn=N]` 时，将 Reader Content 回填到同一结构行。
- 回复数、父子关系、ID、分页仍由 Web/mobile 结构骨架负责；embedded 楼中楼通过同一融合函数一起覆盖。
- beta7 donor signer 与 Emoji 表保持不变；目录、正文、版权、账号、Provider 冻结。

## 2026-09-14 · qidian-next 1.2.7-beta7
- beta6 真机仍有大量乱码；重新逐行核对妙想天开后发现此前“同款签名”仍漏掉 qdBuildReq 的关键语义。
- donor 对 `QDSign` / `QDInfo` / `tstamp` / `User-Agent` 分别调用 `signByUrl`，每次都会独立生成时间戳与 qimei；beta7 精确复刻。
- 同时恢复 donor 的 8 组品牌/机型随机池；评论主链与异常 ID 回查共用新的 `reader_ext` signer。
- 不修改评论 UI、Emoji 映射、目录、正文、版权、账号或 Provider；未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next 1.2.7-beta6
- 真机确认 beta5 仍有大量乱码表情，旧 7.9.394 身份的二次原始 Content 回查不足以恢复。
- 评论 `reader_ext` 与异常行 ID 回查统一切换为妙想天开同款 QDReader 7.9.378/1436 + RMX3366/realme + 每请求独立 qimei。
- 成功拿到 reference-profile 评论列表后直接采用，避免启发式退回 legacy 响应；仍保留 beta5 的精确 ID 回查安全网。
- 不再改 CSS/字体或猜方框编号；继续只对官方原始 `[fn=N]` 做 Emoji 映射。
- 目录、正文、版权、账号、Provider 冻结；未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next 1.2.7-beta5
- 真机确认 beta4 仍出现 `☒`：`[fn=N]` 在 UI formatter 前已损坏。
- beta5 仅对可疑评论按 ID 回查官方 Argus v2 原始 `Content`，再执行 `[fn=N]` 映射；禁止根据方框猜表情。
- 同上下文/页共享一次回查缓存，正常行不增加网络请求。
- 目录、正文、版权、账号、Provider 冻结；未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next 1.2.7-beta5
- 真机确认 beta4 `raw.Content` 优先后表情仍为方框，说明差异发生在请求返回阶段。
- 逐段对照妙想天开明文代码后，将评论 `reader_ext` 精确切换为 QDReader 7.9.378/1436 + RMX3366/realme + 每请求 qimei。
- 同一 signer 覆盖段评、作者说、本章说和楼中楼；旧 reader_legacy 只作兼容回退。
- 继续使用官方 raw Content 的 `[fn=N]`→Emoji 映射；评论 UI、标签、头像、10条首屏和600px滚动分页保留。
- 目录、版权、正文、账号、Provider 全部冻结；未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next 1.2.7-beta4
- 对照妙想天开明文评论实现，确认其直接使用官方 `Content` 后执行 `[fn=N]` 表情替换。
- 修正评论 canonical 内容优先级：`raw.Content/ReviewContent/...` 优先，`item.text/item.content` 降为末级兜底，避免表情 token 在前置 normalizer 阶段损坏。
- 表情映射收敛为官方原始 `[fn=N]` 字面替换；官方 TitleImage、头像优化和 beta1 分页策略全部保留。
- 评论请求链、目录、版权、正文、账号、Provider 全部冻结。
- 继续执行解包后 `node --check` 语法门禁；未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next 1.2.7-beta3
- 修复 beta2 评论页一直加载：根因为内联图片 `onerror` 的引号转义破坏了 `review_local_ui` JavaScript 解析。
- 图片失败处理改为统一 capture error 监听，避免生成 HTML 字符串中的嵌套引号风险。
- 官方 TitleImage 标签、表情、头像优化与 beta1 按需分页全部保留。
- 评论请求链、目录、版权、正文、账号、Provider 全部冻结。
- 新增 Node `--check` 语法门禁；未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next 1.2.7-beta2
- 用户真机截图要求评论标签继续向妙想天开靠拢，并修复表情、少量头像显示失败。
- 仅修改 `review_local_ui`：TitleInfoList 优先官方 TitleImage；表情增加参考映射/Emoji 字体兜底；头像扩展字段、URL规范化和首字兜底。
- 完整继承 beta1 首屏10条、取消后台预取、近底600px分页与楼中楼完成态。
- 评论请求/签名、媒体/楼中楼数据链、目录、版权、正文、账号、Provider 全部冻结。
- 未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next 1.2.7-beta1
- Stable 1.2.6 晋升后继续开新 Beta，仅优化 `review_local_ui`。
- 参考妙想天开的按需翻页：首屏固定10条，取消后台默认预取2页；近底部600px再加载下一页。
- 楼中楼继续按钮收紧，并增加“已加载全部回复”完成分隔提示。
- 评论请求/解析、TitleInfoList、媒体、目录、版权、正文、账号、Provider 全部冻结。
- 未经新一轮真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next Stable 1.2.6
- 用户真机确认 `1.2.6-beta1` 功能均正常，并明确要求先晋升正式版后继续优化。
- Stable 直接沿用该 Beta 运行代码，不新增业务逻辑。
- 目录继续冻结在 1.2.4 已确认基线：Argus v1 + QDSign/QDInfo，自包含 `N/C/P/V/Vo/T`，支持时间、字数、真实分卷与版权信息。
- 版权页沿用 1.2.5-beta3 紧凑固定版式。
- 评论页参考妙想天开：首屏 10 条 + 后续分页；官方 v2 结构明确时走快速组织，保留 TitleInfoList、头像、时间/IP、点赞、配图、配音、楼中楼与回复分页。
- 发布同步完成 Stable Source / Manifest / Stable Subscription / Novel Catalog / Stable Bundle / Stable Detail；活动 Beta 条目与 Beta Bundle 中的同逻辑源移除，Beta 物理文件保留作下一轮开发基线。

## 2026-09-14 · qidian-next 1.2.6-beta1 — 妙想天开评论页参考优化
- 用户接受 1.2.5-beta3 版权页后，开发域切换到 Review；本版从当前 Beta 继续，但严格只替换 `review_local_ui`。
- 复用此前以“妙想天开”为参考准备的评论模块：Reader 富身份首屏10条、严格结构快通道、真实 TitleInfoList、楼中楼/媒体与滚动分页。
- 快通道仅在 `ReviewType/RefferCommentId` 明确时启用；否则继续走成熟 Web/mobile 骨架，保护回复结构。
- Stable 1.2.4 目录/正文/账号/Provider 均冻结；当前 Beta 保留 beta3 版权页。

## 2026-09-14 · qidian-next 1.2.5-beta3 — 版权信息页真机排版修复
- beta2 真机截图确认阅读会重写普通 HTML 表格、字号与 float：三列信息被拆成纵向，封面被放大并单独分页。
- beta3 将版权页改为 720×760 紧凑 SVG，固定大标题、三列信息、正版声明、作者署名、简介/标签及右侧小封面。
- 与 beta1 不同，本版 SVG 高度显著压缩，避免高图在章节标题后无法容纳而整体推到下一页。
- 目录、正文、评论、账号及 Provider 全部冻结，Stable 1.2.4 不变。

## 2026-09-14 · qidian-next 1.2.5-beta2 — 版权信息阅读原生单页版
- 根据用户真机参考图，将版权信息从“大白卡 + 整页 SVG 大图”改为阅读原生 HTML 排版。
- 顶部大标题；中部三列显示类型 / 上架或首发日期 / 字数与连载状态；下方为正版声明、作者署名。
- 作者/作品简介与标签从现有官方 bookDetail 同一次响应提取；简介右侧使用小封面，不新增网络请求。
- beta1 的空白第一页风险来自不可拆分的大 SVG 图片，本版移除整页 SVG，仅保留小封面。
- Stable 1.2.4 及目录/正文/评论/账号/Provider 不变，等待真机确认。

## 2026-09-14 · qidian-next 1.2.5-beta1 — 版权信息页视觉优化
- 基于已真机确认的 Stable 1.2.4，仅修改 `copyright` lazy module 的 renderer。
- 新版版权页使用全宽大封面、居中书名/作者、类型/状态/日期/字数信息卡和独立正版版权声明。
- 数据 Provider 与 `qf.copyright/1` 模型保持不变；目录、正文、评论、账号、Provider 全部冻结。
- 新版继续在模块内将封面转为 `data:image`，避免正文页外链封面加载不稳定。
- 未经真机确认不得晋升 Stable。

## 2026-09-14 · qidian-next Stable 1.2.4
- 用户真机确认 `1.2.4-beta10` 目录已恢复正常，并明确要求晋升正式版。
- Stable 直接沿用 beta10 业务运行代码：参考起点X-QD，以自包含 `N/C/P/V/Vo/T` 扁平结构输出目录，不再调用旧大型目录转换模块。
- 已确认支持章节时间、字数、真实分卷和版权信息；保留已通过的 Argus v1 + QDSign/QDInfo 目录请求时机。
- 正文、评论、账号、搜索、详情主体、情无/小雨及其它 Provider 不新增改动。
- 发布同步完成 Stable Source / Manifest / Stable Subscription / Novel Catalog / Stable Bundle / Stable Detail；活动 Beta 条目与 Beta Bundle 中的同逻辑源已移除，Beta 物理文件保留作历史基线。

## 2026-09-14 · qidian-next 1.2.4-beta10 — X-QD 风格自包含目录结果层
- 用户提供 `起点X-QD` 作为参考：其目录规则直接消费服务端已整理好的 `N/C/P/V/Vo/T` 行，分卷与版权信息都作为普通目录行返回。
- beta10 保留已真机通过的“目录阶段诊断” Argus v1 请求生命周期与签名链；不再调用 `qfTocNormalizeAppV70` 或旧 CatalogService。
- `ruleToc` 自包含构造版权信息、分卷、章节行；章节 T/W 直接形成时间+字数，分卷优先按 `Data.Volumes.VolumeCode` ↔ `Chapter.Vc` 映射。
- 版权信息沿用 qidian-next 原 `qfType=copyright` 内容入口；不依赖 X-QD 的服务器。
- Stable 1.2.2 不变，等待真机确认目录、分卷、版权信息与正文衔接。

## 2026-09-14 · qidian-next 1.2.4-beta9 — 目录身份 A/B
- 真机：独立“目录阶段诊断”可正常加载目录且时间/字数正常；beta8 恢复版权/分卷后再次无法加载。
- beta9 撤销 beta8 的结果层补丁，业务代码完整回到已通过的目录阶段诊断源。
- 唯一关键变量：`bookSourceUrl` 切回 qidian-next 正常身份，验证阅读对该身份的持久化状态/旧书籍记录是否导致失败。
- 本版不补版权信息和分卷；等身份 A/B 结论明确后再单独处理。
- Stable 1.2.2 不变。

## 2026-09-14 · qidian-next 1.2.4-beta8 — 目录结果层恢复
- 用户真机确认独立“目录阶段诊断”可以正常显示目录，且章节时间、字数均正常；目录请求时机问题已定位。
- beta8 直接沿用该诊断源的 `ruleBookInfo.init → tocUrl` 生命周期与 Argus v1 签名请求，不再修改请求层。
- 仅恢复目录结果层：版权信息、分卷行、VIP 标记、Stable 章节 URL 结构；T/W 继续从同一响应回填。
- 优先读取 Argus 的 `Volumes/VolumeList/vs`；若只返回 `Chapters`，保守生成“正文”卷，避免重新引入旧 CatalogService。
- Stable 1.2.2 不变，等待真机确认版权信息、分卷及正文衔接。

## 2026-09-14 · qidian-next 1.2.4-beta7 — 目录生命周期修复
- 用户真机确认独立最小目录源可以正常显示目录，证明 Argus v1 + QDSign/QDInfo 当前可用。
- 根因进一步收敛到 qidian-next 的 `ruleBookInfo.init → tocUrl` 生命周期；此前 beta5 在 init 后生成直连 tocUrl，和最小源执行上下文不同。
- 本版在 `ruleBookInfo.init` 已解析出 `bid` 时生成 Argus v1 目录请求，`ruleBookInfo.tocUrl` 仍保持 `$.tocUrl`。
- `ruleToc` 直接解析 `Data.Chapters` 的 `N/C/V/T/W`，并显示时间 + 官方章节字数。
- 正文、评论、账号、搜索、详情主体、Provider 全部冻结；Stable 1.2.2 不改。

## 2026-09-14 · qidian-next 1.2.4-beta6 — 完全回滚到 Stable 1.2.2
- 用户真机确认 beta5 目录仍不可用，并明确反馈“还不如原来的”。
- 停止继续叠加目录修补；Beta 书源文件直接逐字节复制已真机确认的 Stable 1.2.2。
- 撤销本轮 W 字数、评论首屏、Argus v1 直连目录等全部实验改动。
- SHA256 与 Stable 1.2.2 完全一致；Stable 正式版文件本身不修改。
- 后续新增优化必须先在独立实验文件真机验证，不再污染活动 Beta。

## 2026-09-14 · qidian-next 1.2.4-beta5 — Argus v1 目录主链恢复
- 独立身份、全量复用 Stable 1.2.2 的目录诊断源仍真机失败，排除 Legado 旧身份/旧目录缓存为主要原因。
- 目录主链改为 `druidv6.if.qidian.com/argus/api/v1/chapterlist/chapterlist`，参考当前 `妙想天开` 已工作的直接目录方案。
- 本地解析 `N/C/V/T/W`；`T + W字` 直接作为目录更新时间展示，不增加额外字数请求。
- 章节 URL 映射回 qidian-next 既有 `/chapter/{bookId}/{chapterId}` 正文入口；正文、评论、账号、搜索、详情、情无/小雨和其它 Provider 不改。
- Stable 1.2.2 保持不变，等待真机确认目录与正文衔接。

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

## 2026-09-12 · qidian-next 1.2.2-beta1 — 情无/小雨服务器段评映射修复
- 从已真机确认正文正常的 Stable 1.2.1 重新构建，仅修改情无/小雨服务器段评域。
- 对齐起点X-QD现有逻辑：服务器 `ParagraphId` 按“`ParagraphId - 1 + 正文图片补偿`”定位气泡，点击继续传服务器原始 ParagraphId。
- `ParagraphId=-1` 不再覆盖起点本地章名评论，也不再误作本章说；本地标题气泡原样保留。
- 增加 `[QW-RV]` 计数解析与映射诊断日志；正文链、目录、搜索、账号、书友圈与其它 Provider 冻结。
- 状态：Beta，等待真机确认。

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

## 2026-09-12 · qidian-next `1.2.1-beta4`
- 段评数据源开放“情无/小雨”服务器路由。
- 章名评论服务器优先，无数据回退本地。
- 本章说恢复前 2 条真实评论预览。
- Stable 不变，其它域冻结。

## 2026-09-12 · qidian-next 1.2.1-beta4
- 评论设置新增情无/小雨服务器适配：段评可走 `full.hnxianxin.cn/qd/review.php`。
- 章名评论优先使用服务器 `ParagraphId=-1`；服务器无章名评论时保留本地段评章名评论。
- 本章说改用小雨评论入口，修复只显示总数卡、不显示具体评论的问题。
- Stable 1.2.0 与其它功能域不变。

## 2026-09-12 · qidian-next 1.2.1-beta3
- 情无/小雨用户系统按当前附件重接：正文自动游客 Token + 手工游客授权 + 网页注册/登录。
- 正文认证统一为 `X-Sec-Token` / `X-Android-Id`；移除旧邮箱密码直登假设。
- Stable 1.2.0 与其它功能域不变。

## 2026-09-12 · qidian-next 1.2.1-beta2
- 修正 beta1 情无登录误接旧邮箱/密码体系的问题。
- 按附件“小雨的世界”最新实现接入游客授权（源作者 / 官方反馈群 / 临时口令）和网页注册/登录。
- 登录 Token 与现有情无正文模块使用的 `qf_xy_user_token_v1212` / `qf_xy_android_id_v1212` 完全对齐；未登录免费正文链保持不变。
- Stable 1.2.0 不变。
## 2026-09-11 · 起点增强 1.2.1-beta2 — 情无当前“小雨”用户系统

- Stable 1.2.0 保持不变；本版从已确认 Stable 基线重新构建，废弃错误 Beta1。
- 严格对齐最新附件：游客授权字段为“源作者 / 官方反馈群 / 临时口令”，接口为 `user_api.php?action=guest`，并绑定 AndroidId。
- 普通账号通过 `auth.php?mode=legado&android_id=...` 网页注册/登录，Token 体系为 `X-Sec-Token + X-Android-Id`；不再使用旧邮箱密码/Cookie/X-Content-Token。
- 情无正文只有在当前 Token 存在时才附加新认证头；未登录继续保持 Stable 1.2.0 已真机确认的免费正文链。
- 其它域冻结，等待真机验证。

## 2026-09-11 · 起点增强 1.2.1-beta1 — 情无可选账号登录

- Stable 1.2.0 保持不变；本轮只进入 Beta。
- 账号管理恢复情无 Provider 标签及登录/检测/网页登录/退出动作，目标后端统一为 `https://full.hnxianxin.cn/qd`。
- 登录后的 Cookie / X-Content-Token 仅作为情无正文可选请求头；未登录仍走 Beta41 已真机确认的免费正文链。
- 不修改评论、角色卡、书友圈、X/神魔/晴天/同人等其它域。
- 状态：Beta，等待真机验证。

## 2026-09-11 · 起点增强 1.2.0 Stable — Beta41 真机确认晋升

- 用户明确要求上正式版；目标仓库为 `source-core-8d7`，Stable 由已真机确认可用的 `1.1.0-beta41` 原样晋升。
- 情无 Provider 使用“小雨的世界”免登录免费正文链；Beta41 已真机确认正文恢复正常。
- 同步保留 X 限免、评论页紧凑布局/点赞元信息行、版权信息“首发”标签、角色卡性能回退等 Beta41 基线能力。
- Stable source / Manifest / Stable Subscription / Novel 分类 / Stable Bundle / RSS Detail 已同步。

## 2026-09-11 · 起点增强 1.1.0-beta41 — 情无缓存隔离 / 原生请求 / 真机诊断

- Stable 保持 1.1.0 不变。
- 情无目录缓存键升级，避免旧错误解码结果继续命中。
- catalog/content 请求严格对齐附件 java.ajax。
- 匹配失败直接输出目录总数、有效 time 数和章节样例，用真机结果继续收口。
- 账号管理沿用 Beta40，不显示情无。

## 2026-09-11 · 起点增强 1.1.0-beta40 — 情无章节解码修复 / 账号入口移除

- Stable 保持 1.1.0 不变。
- 修复新情无目录 `C` 字段解析：严格按附件原实现执行 Hex 解码 → Base64 解码 → JSON，取得 bookId/chapterId/time/epub/vip。
- 账号管理最终覆盖层移除情无；正文设置和 Provider Registry 中的情无继续保留且免登录。
- 两段推广尾注过滤继续保留；其它域冻结。
- 状态：Beta，等待真机确认。

## 2026-09-11 · 起点增强 1.1.0-beta39 — 新情无章节匹配 / 免登录

- Stable 保持 1.1.0 不变。
- 新情无继续使用附件“小雨的世界”的 `full.hnxianxin.cn/qd` 免费正文链，不要求账号、Token 或会话。
- 修复 Beta38 仅按当前起点 chapterId 查目录导致部分章节取不到时间戳：改为 ID、标题、章节号、索引多级匹配。
- 账号管理移除情无入口；正文设置、Provider Registry 与限免路由中的“情无”名称继续保留。
- 两段来源推广尾注继续默认过滤；Beta37 评论点赞结构和其它业务域冻结。
- 状态：Beta，等待真机确认。

## 2026-09-11 · 起点增强 1.1.0-beta38 — 情无来源替换 / 尾注净化

- Stable 保持 1.1.0 不变。
- 情无 Provider 名称不变，底层正文来源替换为用户附件“小雨的世界”的 `https://full.hnxianxin.cn/qd/`。
- 新 Provider 通过 `catalog.php` 获取章节时间戳/epub/vip 元数据，再调用 `content.php`，避免猜测 `t` 参数。
- 正文输出默认移除来源附加的“所有接口算法来自于…”与“免费看七天请求无限制，喜欢就来闲鱼支持一下吧”两段尾注。
- Beta37 评论点赞结构化定位保留；其它 Provider、搜索、详情、目录、评论和 Stable 冻结。
- 状态：Beta，等待真机验证。

## 2026-09-10 · 起点增强 1.1.0-beta37 — 评论点赞定位修复

- Stable 保持 1.1.0 不变。
- 根评论点赞从相对整张 `.comment` 的 bottom 绝对定位改为 `.metaLine` 内联布局；展开楼中楼后不再下沉进回复区域。
- 楼中楼点赞同步改为 `.rMetaLine` 内联布局，始终跟随自己的时间/IP元信息。
- 根点赞图标 18→16px，楼中楼 13→12px，数字字号同步收紧。
- 保留 Beta36 评论密度优化；评论数据、接口、排序、分页、身份标签、X-QD Provider 与其它域冻结。
- 状态：Beta，等待真机确认。

## 2026-09-10 · 起点增强 1.1.0-beta36 — 评论页密度第二轮

- Stable 保持 1.1.0 不变。
- 保留 Beta35 点赞归位到元信息行；不再让点赞侵占评论正文宽度。
- 根评论头像 46→42，卡片左右/上下留白收紧；正文主字号保持 15px。
- 回复区缩进 60→53，楼中楼头像和间距轻微收紧，减少长回复换行并增加同屏回复数。
- 仅修改 lazy `review_local_ui` CSS；评论数据、接口、排序、分页、身份标签、X-QD Provider 与其它域冻结。
- 状态：Beta，等待真机确认。

## 2026-09-10 · 起点增强 1.1.0-beta35 — 点赞归位到元信息行

- Stable 保持 1.1.0 不变。
- 根评论点赞从正文右侧移动到时间/IP/楼层元信息行右侧，改为紧凑横向图标 + 数字。
- 楼中楼 `rLike` 同步移动到回复元信息行，回复正文不再为点赞列预留空间。
- 仅修改 lazy `review_local_ui` CSS；评论数据、接口、分页、身份标签、X-QD Provider 及其它域冻结。
- 状态：Beta，等待真机确认。

## 2026-09-10 · 起点增强 1.1.0-beta34 — 评论页信息密度优化

- Stable 保持 1.1.0 不变。
- 根评论点赞区域收窄并贴近右侧，减少 `mainRow` 的右侧预留，让长评论获得更多横向显示空间。
- 楼中楼 `rLike` 同步缩窄，回复卡片右侧 padding 减少；点赞图标和数字仍完整保留。
- 仅修改 lazy `review_local_ui` 的 CSS；评论数据、接口、排序、身份标签、楼中楼分页及 X-QD Provider 均冻结。
- 状态：Beta，等待真机确认。

## 2026-09-08 · 🌈 起点增强 1.1.0-beta33 — X 最终设置 UI 修复

- Stable 继续保持 1.1.0。
- Beta32 已接入 X Provider，但真机发现最终生效的 polished `qfMultiAccountsV423` / `qfMultiContentV423` 仍使用旧四 Provider 列表，导致 X 不显示。
- Beta33 修复最终覆盖层：账号管理新增 X 标签页及网页登录/检测/清除/手工 Token；正文设置限免列表新增 X。
- X 正文模块、Registry 与书籍变量 `15=X` 沿用 Beta32；其它业务域冻结。

## 2026-08-29 · 阅读书源仓库 UI 0.4.1-beta16

## 2026-09-08 · 🌈 起点增强 1.1.0-beta32

- Beta：新增 X-QD 独立限免 Provider；正文入口为 `api-x.shrtxs.cn/qidth/content.php`。
- 账号管理新增 X 网页登录 / Token 检测 / 手工密钥；X 凭据与其它 Provider 隔离。
- 限免源选择和自动顺序新增 X；书籍变量新增 `15 = X`。
- 不移植附件的评论、购买、AI、发现、目录 UI；现有评论路由及情无/神魔/晴天/同人保持不变。
- Stable 1.1.0 未修改，等待真机验证。

- 通道：RSS UI Beta；当前订阅 identity 不变。
- 新增 `📚 小说` 类型分类，位置固定在首页与漫画之间。
- 新建 `subscription/novel.json`，当前收录起点官方生态与起点增强当前活动版本。
- 原 `📰 仓库订阅` 改名为 `📰 订阅`，并移动到 `📦 批量` 前。
- 后续发布规则：书源除 Stable/Beta 状态目录外，还必须同步对应类型目录；同一逻辑书源在类型目录中只保留当前活动版本。
- 当前分类顺序：首页 → 小说 → 漫画 → 正式版 → 测试版 → 订阅 → 批量 → 帮助。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta31

- 通道：Beta / 测试版；Stable 不变。
- 版权页：将版权虚拟章节 `qfCv` 从 2967 升至 3101，强制绕过阅读旧章节缓存，使“首发”语义修正真正生效。
- 订阅：详情卡改由同步脚本从 Beta 元数据生成，后续发布同步更新版本、摘要和导入链接。
- 其它域冻结。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta30

- 通道：Beta / 测试版；Stable 不变。
- 版权信息页：日期标签“上架”改为“首发”，与当前实际数据语义一致。
- 不新增上架时间请求，避免展示错误数据。
- 角色卡保持 beta29 性能回退；其它域冻结。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta29

- 通道：Beta / 测试版，等待真机确认；Stable 1.1.0 不变。
- 性能回退：角色模块完整恢复 `1.1.0-beta25` 已真机确认版本，不手工裁剪，避免 Relationship 残留逻辑。
- 保留：角色档案默认页、角色档案/星耀守护页签、`.tabs` 触摸让行修复、高清立绘、多角色滑动、原图查看、88% BottomSheet。
- 移除：beta26-beta28 新增的 Relationship H5 页面请求、关联脚本扫描、候选 Argus API 探测及诊断。
- 目标：恢复 beta25 的首次打开速度；星耀守护数据暂不主动联网探测。
- 冻结：书友圈、正文、目录、评论、Provider 与其它域保持当前状态不变。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta28

- 通道：Beta / 测试版；Stable 不变。
- 角色卡：修复 beta27 的诊断透传错误。Relationship 未命中时 `_diag` 原本在 enrich 层因“无有效星耀值”判断被丢弃，导致真机看不到诊断。
- 星耀守护：现在失败结果也保留诊断模型，页面会显示 Relationship 页面、脚本、API 候选与尝试数；数据发现逻辑仍沿用 beta27。
- 冻结：其它域不改。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta27

- 通道：Beta / 测试版，等待真机确认；Stable 1.1.0 不变。
- 角色卡：保留 beta26 已确认运行的 B26 页面、角色档案与星耀页签交互。
- Relationship：从单一 `h5.if.qidian.com/h5/relationship` 扩展到 h5/h5v6 的 relationship 与 new/role/share 四个官方入口。
- 动态发现：最多扫描10个关联脚本、36个 Role/Star/Guard/Relationship Argus 候选，继续复用现有签名请求器。
- 可观测性：星耀页临时显示 Relationship 诊断，包括页面命中/字节数、脚本数、候选 API 数、已尝试数或实际命中路径。
- 数据原则：没有官方真实返回仍显示暂无，不使用点赞数等替代。
- 冻结：书友圈、正文、目录、评论、Provider 与其它域均不改。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta26

- 通道：Beta / 测试版，等待真机确认；Stable 1.1.0 不变。
- 角色卡：保留 beta25 已真机确认的页签触摸根因修复，默认“角色档案”。
- 星耀守护：角色基础资料继续使用 `v3/bookdetail/lookfor`；新增官方 `https://h5.if.qidian.com/h5/relationship?roleId=<RoleId>&bookId=<BookId>` 数据链。
- 接口发现：从 Relationship HTML 与少量关联脚本动态提取 Role/Star/Guard/Relationship Argus 路径，复用现有 `qfArgusOuterRequest2931` 签名请求器，避免硬编码易变路径。
- 数据合并：真实星耀值、守护人数、等级/排名按 RoleId 合并；接口失败保持“暂无”，不拿点赞数等其它数据冒充。
- 性能：接口路径和角色结果使用会话缓存，单本最多 enrich 前10个角色。
- 冻结：书友圈、正文、目录、评论、Provider 与其它域均不改。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta25

- 通道：Beta / 测试版，等待真机确认；Stable 1.1.0 不变。
- 根因：角色卡 `.info` 自定义滚动层在 touchstart/touchmove/touchend 全阶段统一 `preventDefault()`，导致页签无论 onclick 还是 label/radio 都无法形成有效点击。
- 修复：触摸起点属于 `.tabs` 时完全跳过自定义手势接管；普通档案滚动与左右切角色仍沿用原手势逻辑。
- 清理：移除旧 `bindTabs()` JavaScript 页签绑定，保留 radio + label + CSS 状态切换；默认角色档案。
- 数据：星耀守护暂无数据仍作为独立数据链问题，本版不处理数据源。
- 冻结：高清立绘、多角色切换、原图查看、88% BottomSheet、书友圈、正文、目录、评论、Provider 与其它域。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta24

- 通道：Beta / 测试版，等待真机确认；Stable 1.1.0 不变。
- 角色卡：默认显示“角色档案”。
- 页签：将“角色档案 / 星耀守护”从 JavaScript onclick 切换改为 radio + label + CSS 原生状态切换，规避阅读 WebView 点击事件不执行的问题。
- 数据：星耀守护暂无数据仍作为独立数据链问题保留，本版不伪造、不映射其它统计值。
- 冻结：高清立绘、多角色切换、原图查看、88% BottomSheet、书友圈、正文、目录、评论、Provider 与其它域均不改。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta23

- 通道：Beta / 测试版，等待真机确认；Stable 1.1.0 不变。
- 单域：角色卡交互修复。默认进入“角色档案”，不再让无数据的“星耀守护”占据默认页。
- 页签：改为直接点击切换，修复 Beta22 真机点击“角色档案”无响应。
- 星耀：继续保留为次级页；官方未返回可用数据时只显示暂无，不伪造数值。
- 保留：高清立绘、左右角色切换、页码、点击立绘看原图、88% BottomSheet。
- 冻结：书友圈、正文、目录、评论、Provider、账号及其它域均未修改。

## 2026-08-29 · 🌈 起点增强 1.1.0-beta22

- 通道：Beta / 测试版，等待真机确认；Stable 1.1.0 不变。
- 单域：角色卡。重构为“星耀守护 / 角色档案”双页签，保留官方高清立绘、左右切换、页码、原图查看和 88% 半屏。
- 角色档案：性别、生日、星座、年龄、身份、阵营等字段仅在官方响应真实存在时展示；角色简介缺失不再生成虚构文案。
- 星耀守护：展示官方响应中可识别的守护排名、星耀值、等级、守护人数及进度字段；没有官方数据时显示暂无，不推断、不伪造。
- 冻结：书友圈第二页已按当前用户决定暂缓；正文、目录、评论、Provider、账号及其它域均未修改。

## 2026-08-28 — 起点增强 1.1.0-beta21

Status: Beta/Test; narrow follow-up on Beta20.

- Beta20 real-device feedback confirms detail opening and multi-image display are restored; those paths are untouched.
- Top-level feed paging restores the v2.9.72 on-device verified query spelling: `pageIndex + subCategoryId + circleId + sortType + categoryId + bookId + bookType`.
- Post text strips only a trailing valid JSON poll metadata object containing `Options`, `VoteId`, and `VoteType`.
- Existing scroll trigger, comments, nested replies and non-community domains remain unchanged.
- SHA256: `b7062661aab645e54f68009322c8bdbc7f0d1983ae7b58a394108c1047538853`.

## 2026-08-28 — 起点增强 1.1.0-beta20

Status: Beta/Test; rollback-first recovery after Beta15+ community regressions.

Changes:

- User confirmed the community module was healthy before the multi-image change; repository history identifies Beta14 as the real-device-confirmed baseline and Beta15 as the first multi-image patch.
- Rebuilt Beta from current Stable (the Beta14-confirmed baseline), discarding Beta15-beta19 circle interaction/pagination rewrites.
- Preserved the original Beta14 `bindPostOpens` onclick, `getpostdetail`, detail scroll pagination, feed pagination, comments and nested replies.
- Only changed the image handoff: existing list `images` are percent-encoded as JSON in `data-img`, then decoded into the already-existing `state.previewImgs`; legacy single-image values still fall back correctly.
- Stable remains unchanged. Other domains remain frozen.
- SHA256: `84722b17d96cb6c4382a379d17daf3efa484283a22b3037747d3905130cd652b`.

## 2026-08-28 — 起点增强 1.1.0-beta19

Status: Beta/Test; fresh lazy-module key diagnostic after Beta18 still had no observable real-device effect.

Changes:

- Preserve old `circle`; duplicate Beta18 implementation as `circle_b19`.
- Route `circleOpen`, `circleData`, `circleView`, and OfficialDomainService circle spec to `circle_b19`.
- `circle` has no explicit `QF_MOD38_DEPS` entry; `circle_b19` intentionally follows the same loader-default empty dependency path.
- New page carries a tiny `B19` badge. If absent on device, the active page is not executing Beta19 circle code and further detail/paging patching must stop until the active source path is identified.
- Stable and all non-community domains remain unchanged.
- SHA256: `e2e878406ddc65222e6e1f13802a149e846e5eb1d77280ace60112c881f837b6`.

## 2026-08-28 — 漫蛙漫画 0.1.0-beta13

Status: Beta/Test; native-comment-DOM loading repair awaiting real-device confirmation.

Changes:

- Beta12 real-device test showed the load controller entering a permanent “正在加载更多评论 / 加载中” state.
- The direct cause is architectural: Beta12 tried to infer a next-page URL/control and issued its own `fetch()`. On current Manwa lines this request can stay pending under the site's transport/Cloudflare behavior, so the UI never exits loading.
- Beta13 removes the generic page fetch completely.
- `#comment` is no longer moved into a new custom container. It stays inside the site's original DOM/parent chain so native event delegation, scroll handlers, observers and dynamic append logic remain intact.
- The custom view now isolates the page by hiding unrelated sibling nodes while preserving the comment ancestor chain.
- Near-bottom loading triggers native `window/document` scroll plus jQuery scroll when available, and clicks only comment-area “更多评论/下一页” style controls.
- An 8-second watchdog guarantees every load attempt exits. If no new items appear, the button becomes usable again and the status reports that the site returned no new comments.
- Beta12 CSS Grid layout remains; content/detail/TOC/login/domain modules are frozen.
- SHA256: `64348d1e056f8cf9c1126e3fad1be5601eae8f4b84e7f80738da659e81fcd2a5`.

## 2026-08-28 — 起点增强 1.1.0-beta18

Status: Beta/Test; persistent circle detail/pagination failures reworked with hard fallbacks, awaiting real-device confirmation.

Changes:

- Beta17 real-device testing confirmed both “查看详情” and continuous paging still failed.
- Detail entry now uses a native `#detail` anchor, inline callback, and delegated callback; DOM/state is resolved lazily.
- Feed keeps automatic paging and adds an explicit “加载更多帖子” button to bypass WebView scroll/observer failures.
- Duplicate first-page responses trigger `pageIndex`, `pageNum`, and `page` parameter probes, preferring results with unseen posts.
- Stable and unrelated Beta modules remain unchanged.
- SHA256: `253aba0ea6ca7d2e1838be699483bb7aaf3684a68396a78cc7014030b5579bfa`.

## 2026-08-28 — 漫蛙漫画 0.1.0-beta12

Status: Beta/Test; grid-layout and continuous comment loading repair awaiting real-device confirmation.

Changes:

- Beta11 real-device screenshot confirmed two remaining defects: nested replies could render as a separate right-side column, and only the initially rendered comment batch was visible with no further loading on downward scroll.
- Root layout fix: top-level comments now use CSS Grid (`44px + minmax(0,1fr)`) instead of flex. A direct-child reply/sublist therefore drops to the next grid row rather than becoming a third horizontal flex item.
- Full nested comments use the same grid model with a 34px avatar column.
- Added an infinite-comment loader driven by near-bottom scroll, touch-end and IntersectionObserver.
- The loader searches for site-native “加载更多 / 更多评论 / 下一页” controls and explicitly ignores “查看更多回复数”.
- When a next-page URL is available, same-origin fetch + DOMParser is used to de-duplicate and append comments without replacing the current page. A manual “加载更多” button and visible loaded-count status remain as fallback/diagnostics.
- Content/detail/TOC/login/domain modules are frozen.
- SHA256: `0284fd6d63cb92025737e6c97916bdf99c2dd475e3db737a08cde80abf7ff45f`.

## 2026-08-28 — 漫蛙漫画 0.1.0-beta11

Status: Beta/Test; dynamic-reply and media-comment UI hardening awaiting real-device confirmation.

Changes:

- Continued from Beta10 without touching content/detail/TOC/domain logic.
- The custom comment sheet now observes mutations inside `#comment`; replies loaded after clicking “查看更多回复数” are automatically reclassified as top-level/sub-level/full nested comment nodes and receive the same layout reset.
- Dynamic comment-list replacement by the site's own scripts is handled by the same observer, avoiding the “first screen looks correct, newly loaded replies regress” class of bugs.
- Comment/sticker images are constrained to 180px and mobile viewport width; image-only comments use reduced spacing.
- Chapter-source links are restyled as compact chips and “查看更多回复数” becomes a full-width action row.
- Current Manwa pages still expose server-rendered comments, chapter attribution, image/sticker comments and expandable reply counts; Beta11 only adapts presentation, not the site's data/write APIs.
- SHA256: `3b1c7029c21adae4a3bb85624b9a273ac992f0406921bff6ee349df846ced996`.

## 2026-08-28 — 起点增强 1.1.0-beta17

Status: Beta/Test; circle detail-tap and continuous-pagination repair awaiting real-device confirmation.

Changes:

- 帖子详情由单节点 onclick 改为 WebView 捕获级 touchend/click 事件委托，并补 TopicId/topicId 帖子标识兼容
- 分页空结果不再缓存 45 秒，避免瞬时空页被固化为“没有更多”
- 单次空页不再直接结束；连续 3 次无新增才判定到底，重复页会推进页码继续探测
- 新增 scrollingElement、IntersectionObserver 与近底 watchdog 三重触底触发，降低 Android WebView 漏掉 window scroll 的概率
- 移除书友圈合并列表 200 条硬渲染上限；其它评论/楼中楼、分类、视频、正文 Provider、角色卡和账号链冻结
- SHA256: `1eb3b1a62d7e3651b4c2909a38c73a06cc010acdd6f38a43fe9e4a909be6dc6c`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta10

Status: Beta/Test; comment-layout and login-UI refinement awaiting real-device confirmation.

Changes:

- Beta9 real-device test confirmed the custom comment page now loads real comments, but nested replies exposed a severe layout collision: the parent comment body could collapse into a one-character-wide vertical column.
- Root cause confirmed against the Manwa-compatible mobile stylesheet: the original page uses absolute positioning for `.detail-list-comment-cover` and a fixed left padding on `.detail-list-comment-info`. Beta9 added flex without resetting those original rules, so both layout systems were active at once.
- Beta10 explicitly resets position/padding/float/width before applying the custom card layout.
- Top-level comments, simple reply blocks, sublists and full avatar-bearing replies are styled separately. Reply containers are forced to full width and cleared from floats.
- The first image in the cover block is treated as the avatar; extra level/diamond images are rendered as small bottom-right badges instead of full-size avatars.
- Login settings are compressed from eight full-width rows into four two-column rows while preserving all existing actions.
- Content/detail/TOC/domain behavior is frozen.
- SHA256: `5e85dac3eae1dc828304d29fccb87f3fae22a1cb2c94aedf7769e1c4d5330f92`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta9

Status: Beta/Test; legacy-login migration and comment lazy-load repair awaiting real-device confirmation.

Changes:

- Real-device screenshots came from the Beta5-Beta7 generation: the login page still exposed the image-route selector, form confirmation threw `Function login not implements!!!`, chapter pages had parsed page counts but image requests failed, and the custom comment sheet showed only its header/count.
- Login UI no longer exposes the old image-route selector. `login()` is defined first and removes legacy stored form state after confirmation, so an in-place upgrade cannot keep calling an obsolete Beta5/Beta7 setting.
- Manga content stays on the Beta3/Beta4 request chain that was already confirmed to render images: per-image User-Agent/Referer request options plus the existing AES decryptor.
- The comment preload no longer moves `#comment` as soon as the empty container exists. It first reveals the native comment section, clicks a matching native comment tab when present, scrolls it into view to trigger lazy loading, and waits up to 15 seconds for actual comment-list content.
- If the list still does not render, the custom sheet preserves `#comment` and shows `items/children/text` diagnostics instead of a blank body.
- Detail/TOC and dynamic-domain modules remain frozen.
- SHA256: `46b8b09dcf3dcef9b3f54360ce626797ccfc4ce5325647ab0fa2807723d5300a`.

## 2026-08-27 — JMComic 1.0.0 Stable

Status: Stable. User explicitly requested formal release.

Promotion:

- `0.1.0-beta8` is promoted to Stable 1.0.0 without new business logic.
- Stable source path: `sources/comic/jmcomic/jmcomic.json`.
- Stable detail path: `rss/data/details/stable/jmcomic.json`.
- Stable and Beta preserve the same `bookSourceUrl`: `https://sc8d7.invalid/legado/jmcomic-8d7`.
- Active Beta JMComic entry is removed from Beta/type duplicate listings; historical Beta files remain.
- Stable retains dual routes, login/AVS auth, account/favourites/history, comments/replies, detail tags, verified TOC/content and image de-scrambling.
- Stable SHA256: `e181e0c0dd917687e98441a4208192977f6799f921591405a4c729d9dd46cb69`.


## 2026-08-27 — 漫蛙漫画 0.1.0-beta8

Status: Beta/Test; stability rollback and exact comment-DOM repair awaiting real-device confirmation.

Changes:

- Fixed login form confirmation by implementing the required JavaScript `login()` function.
- Removed the Beta5 image-route selection UI/runtime after real-device regression.
- Restored the Beta3/Beta4 chapter request and per-image User-Agent/Referer request chain; AES image decryption is unchanged.
- Replaced heuristic comment-container detection with the actual Manwa `#comment` node.
- Forced `#comment` visible because the site renders it with `display:none` until the native tab switcher activates it.
- Moved `#win-comment`, `#book_id`, and `#session_uid` into the custom 94% comment sheet to preserve original posting/session behavior.
- Detail/TOC remain frozen at the Beta3 real-device working baseline.
- SHA256: `42922c48498505584fe1e25c21c6aa461b6cc2bf35d4cd20991de1ffb6e3e20d`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta7

Status: Beta/Test; custom comment-view upgrade awaiting real-device confirmation.

Changes:

- Beta6 real-device test confirmed the custom button resolves and opens the correct current work, but still showed the raw Manwa webpage.
- Kept the verified `Book.getBookUrl()/getTocUrl()/getName()` callback path.
- Replaced `java.startBrowser()` with Legado `java.showBrowser(url, html, preloadJs, config)`.
- Added a 94% height rounded comment-only bottom WebView.
- The injected preload script locates the active comment container from comment-form/list signals, moves the original Manwa comment DOM into a clean shell, hides the rest of the website, and applies custom card/reply/dark-mode styling.
- Because the original DOM is preserved, website Cookie state, posting, reply and report interactions remain available.
- Beta3 detail/TOC and Beta5 image-source/performance modules remain unchanged.
- Source SHA256: `b42e14f6da67289151816b76dcb96417ea8bf0e248d51d5d41077971e05a282d`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta5

Status: Beta/Test; comment-id and image-performance repair awaiting real-device confirmation.

Changes:

- Beta4 real-device result confirmed detail/TOC were usable, but the custom comment button still could not identify the manga ID; image content rendered but loaded slowly.
- BookInfo init now persists the current manga ID/URL into book variables.
- Custom-button ID resolution order is now book variable -> book.tocUrl -> book.bookUrl -> source cache.
- Added dynamic Manwa image-route discovery from the homepage image-source modal, with Auto/Default/Route1-6 selection in login settings.
- Chapter requests append the selected official image-source parameter.
- Removed repeated per-image Referer/User-Agent request JSON so Legado's native manga image loader handles concurrency/cache directly.
- AES image decryption and the Beta3 detail/TOC parsing chain remain unchanged.
- SHA256: `c72c4431a53f2d0bee055fbd442aeaa9d38cb206a2b4d3c1c0e68a9bb5fd11b9`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta4

Status: Beta/Test; targeted comment/diagnostic repair after Beta3 real-device feedback.

Changes:

- Fixed login-page diagnostics: SourceLoginJsExtensions does not provide DOM methods such as `getElements`, so diagnostics became network-only.
- Custom-button comment path was changed to inspect current book context directly and strip Legado WebView request options.
- Removed the unverified `#comment` anchor and opened the official work page instead.
- Beta3 detail/TOC/content/discovery/domain modules stayed frozen.
- SHA256: `446ce8225b61b1f98e2923123321b474422a75987c0238e2fecdea1eb4ba3ed1`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta3

Status: Beta/Test; verified-selector rebuild awaiting user real-device confirmation.

Changes:

- Beta2 real-device test still showed synopsis text as author, a continuously loading TOC, and unresolved current-work URL for the comment button.
- Rebased detail/TOC/image selectors on the current maintained Keiyoushi/Mihon Manwa implementation rather than continuing heuristic parsing.
- Canonical selectors: author `p.detail-main-info-author > span.detail-main-info-value > a`; description `#detail > p.detail-desc`; genres `div.detail-main-info-class > a.info-tag`; chapters `ul#detail-list-select > li > a`; images `#cp_img > div.img-content > img[data-r-src]`.
- `tocUrl` is generated directly from the current detail `baseUrl` and forced through WebView; the Beta2 JS chapter-scanning fallback was removed.
- Current-work URL is extracted from `baseUrl` or a page `/book/<id>` link and persisted for the comment/custom-button path.
- Dynamic-domain discovery now follows the maintained extension's `https://fuwt.cc/mw666` + Base64 `lks` mirror-list mechanism; normal automatic refresh uses the same new path.
- Removed the obsolete Beta2 detail/TOC hotfix block; no Stable files changed.
- SHA256: `4fed2aba67b0a89e5894598c6125bb3f3086f234fb36368625004909aa9e3c6c`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta2

Status: Beta/Test; targeted real-device repair, awaiting confirmation.

Changes:

- Beta1 real-device screenshots confirmed discovery/list rendering works, but author parsing bound a large wrapper block, TOC stayed loading, and the comment button lost the current-work URL.
- Author extraction now only accepts an independent `作者：xxx` line, with conservative HTML fallback; it no longer returns any element merely containing the word “作者”.
- Detail parsing now runs once in `init`; cached fields feed the display renderer.
- Added explicit WebView-backed `tocUrl`; TOC scans and de-duplicates all `/chapter/` anchors.
- Current work URLs now strip Legado request-option suffixes and persist through source/book/java contexts for comment/custom-button use.
- Discovery, login/Cookie, dynamic-domain, anti-bot WebView and AES image logic remain unchanged.
- Repository source SHA256: `68a7d847739fea6b5f3544a3fb854dcdf194d7eae28f546518b4b830bd798e32`.

## 2026-08-27 — 漫蛙漫画 0.1.0-beta1

Status: Beta/Test; new reconstructed source awaiting user real-device confirmation.

Changes:

- Added new `◈ 漫蛙漫画` source with permanent identity `https://sc8d7.invalid/legado/manwa-8d7`.
- Rebuilt discovery as direct sectioned entries for quick access, main categories, regions, status and common tags; the reference source's stored selector-combination UI is not retained.
- Enabled CookieJar and official web-login/member/favourites flows.
- Added official comment-page entry from the detail UI and BookInfo custom button, preserving the website's own comment/reply/report interactions.
- Added cached dynamic-domain discovery using current official lost/redirect routes and announced backup domains, plus manual refresh/diagnostics.
- Preserved local search/detail/TOC/content parsing, WebView anti-bot compatibility and the current AES/CBC image-decryption chain.
- Published complete Beta source, dedicated/all-beta bundles, Manifest, Beta/Comic subscriptions, RSS detail metadata and source handoff.
- SHA256: `0708de51154c534846e05a8905b2a408adc95a665b3fa245c133e14880f3e247`.

## 2026-08-27 — JMComic 0.1.0-beta8 login credentials + AVS auth

Status: Beta/Test; awaiting user real-device confirmation.

Real-device finding:

- Core browsing, TOC/content and current detail/comment work had already progressed, but account login still failed.
- Root compatibility issue: the source read login fields only through legacy `getLoginInfo()`; the current reader path used by the proven Picacg source is `getLoginInfoMap()`.

Changes:

- 登录页优先使用 `source.getLoginInfoMap()` 读取账号/密码，兼容旧 `getLoginInfo()`。
- APP 登录优先 `18comicAPP`，并兼容 `2.1.2 / 2.0.20` 两个 APP 版本。
- 登录返回 `s` 保存为 AVS，并在后续 API 请求显式携带 `Cookie: AVS=...`。
- Cookie 写入改用当前阅读上下文 `ctx.cookie`，显式请求头作为兜底。
- 新增手动网页登录、登录状态和清除登录按钮。
- Beta5 已确认的正文/目录与 Beta7 详情/评论模块冻结。
- Published SHA256: `b6e5efbe29ea2018f1d3246e0e1ce0d9e0347efb4818afd4e9496f69734d7514`.


## 2026-08-27 — JMComic 0.1.0-beta7 comment bridge + detail tags

Status: Beta/Test; awaiting user real-device confirmation.

Real-device finding:

- Beta6 can resolve the numeric JM ID and open the independent comment page.
- The page then fails with “未知操作”, proving the remaining failure is the WebView/reader bridge protocol, not album identity or the comment API.

Changes:

- 评论桥同时接受 `action` 与 `op`；修复 Beta6 页面发送 `op:list/post` 而桥只判断 `action` 的协议错位。
- 列表响应同时返回 `list / total / data`，修复页面从错误层级读取评论数据。
- APP /forum、Web 评论兜底、发表评论和回复链保持不变。
- 详情参考哔咔成熟交互和 Venera 信息层级，新增可点击作者、原作、分类/标签。
- 作品数据调整为浏览/点赞、评论/章节、JM编号/线路三行，并补充更新时间。
- Beta5 已确认正常的目录/正文、图片分流和反混淆继续冻结。
- Published SHA256: `6423393d9dfcf10845400fe2916a922cd7cf013a359314175e4155e393a2b6f1`.


## 2026-08-27 — JMComic 0.1.0-beta6 robust comment identity + comment UI

Status: Beta/Test; awaiting user real-device confirmation.

Real-device finding:

- Beta5 manga content is confirmed working and is frozen.
- Detail “查看评论” and the top custom button both reached the callback but failed with “无法识别漫画 ID”, proving the remaining failure is identity recovery rather than the comment API.

Changes:

- 搜索/发现阶段持久保存规范化标题、封面路径到 JM ID 的映射。
- 详情/定制按钮统一使用显式 ID、bookUrl/ruleUrl/baseUrl、canonical/og:url、标题/封面映射多级解析。
- 详情“查看评论 / 收藏作品”直接携带 JM ID + 标题 + 封面三重上下文。
- 顶部 customButton 使用同一个 resolver，不再只依赖当前 book/baseUrl。
- 详情作品数据新增 JM 编号、评论数与当前线路。
- 评论页优化页面 title、卡片、楼中楼时间、页码和回复目标；评论数据模型不改。
- Beta5 目录/正文、APP `/chapter image` 字段兼容、图片分流与反混淆冻结。
- Published SHA256: `c36f64b73b3865a6ac0b1d07de2ae1a85b27407b04f54fe5b47ba189ecf65b69`.


## 2026-08-27 — JMComic 0.1.0-beta5 detail/content/comment hotfix

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 详情“查看评论 / 收藏作品”直接绑定当前漫画 ID，不再依赖点击上下文重新识别。
- 详情名称、封面、作者、简介和标签回归原始禁漫网页源已验证选择器，APP/API 仅作为附加数据。
- 正文优先读取当前网页章节 `data-original` 图片链。
- APP `/chapter` 图片对象补齐 `image` 字段解析，修复“正文没有图片”。
- Web 主动请求保留为第三兜底，图片分流与 JM 反混淆保持。
- 评论中心继续优化卡片、楼中楼、页码、回复目标和暗色模式；已恢复的评论数据模型不改。
- Published SHA256: `3266fae2495344cf8efbee76a2bef692f0530671d81a794336a485fcdc7e791b`.


## 2026-08-27 — JMComic 0.1.0-beta4 detail HTML + TOC fallback fix

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 详情 JS 返回内容加入 `<usehtml>` 包装，修复 `@onclick` 按钮被直接显示为文字。
- 公共 jsLib 移除对规则局部 `baseUrl` 的直接访问，详情/正文通过安全上下文解析 ID。
- 详情预先生成真实 Web album 目录地址。
- 目录回归原始禁漫源已验证的 `class.btn-toolbar.0@tag.a||.reading` 选择器。
- 章节正文继续支持 Auto / APP/API / Web 路线，目录与正文 Provider 解耦。
- Beta3 评论 HTML、头像和楼中楼修复冻结保留。
- Published SHA256: `df81fa4a10ab178454c0a59c52dd3ee0bf5ed9ef1da06704c04df4a5fb352598`.


## 2026-08-27 — JMComic 0.1.0-beta3 detail/comment/TOC hotfix

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 详情页互动区与作品数据改为 JS 动态生成，修复 `@onclick` / `@get` 被当普通文本显示。
- 评论按 JM APP 实际 `CID / UID / replys / photo` 字段解析，HTML 正文转纯文本并补全用户头像 URL。
- 目录改为 Java List + `@json`；APP `series` 缺失时回退原始 Web `.btn-toolbar / .reading` 目录链，并强制 `book.type=64`。
- 保留 Beta2 已恢复的发现/分类与登录页 `this.java` 兼容修复。
- 仓库源恢复完整内联 jsLib，不再在初始化阶段执行 Beta1 Raw runtime loader。
- Published SHA256: `fb8332ac2d79ffcf9deb7cb4b9030debbac83ac768c073d493f6fb7d0d23b12f`.


## 2026-08-26 — Qidian Next 1.1.0-beta16 circle detail click hotfix

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 恢复 Beta14 已验证的紧凑帖子详情按钮，不再把完整图片数组塞进 DOM 属性。
- 初始列表与动态筛选列表的多图均按 postId 保存在当前 WebView 内存，详情打开后继续与官方详情图片去重合并。
- Beta15 投票尾元数据精确清理保留。
- 其它书友圈功能及搜索/目录/正文 Provider/角色卡/账号链冻结。
- Published SHA256: `9928790859b54ca8e2fcc8bea3048a34c21d6643c4bf2af31a302b53e0a97f38`.


## 2026-08-26 — Qidian Next 1.1.0-beta15 circle detail multi-image fix

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 书友圈列表已有的完整正文图片数组随帖子详情入口传递，不再只保留第一张图。
- 帖子详情将列表预览图与 getpostdetail 返回图按原顺序去重合并，最多 9 张。
- 详情正文仅过滤尾部明确的 Options / VoteId / VoteType 投票结构元数据。
- 评论/楼中楼、分类筛选、同人视频、搜索、目录、正文 Provider、角色卡与账号链冻结。
- Published SHA256: `74432416de1891f939b1e78c3395c9f910b5acc3f6669d3d02c29245b94d8b65`.


## 2026-08-26 — Qidian Next 1.1.0 Stable

Status: Stable; user explicitly requested promotion after Beta14 real-device confirmation.

Changes:

- Promoted the exact `1.1.0-beta14` functional baseline to Stable; no new business behavior added.
- Retained rich detail metadata and synopsis, with only the latest-update time shown.
- Retained fixed two-column metrics: month-ticket / collection / fans on the left, remaining available metrics on the right.
- Retained compact shortcuts and direct detail-page content settings entry.
- Search, catalog, content Providers, reviews, role card, book circle and account domains remain on the Beta14 baseline.
- Published Stable SHA256: `c62b0b60dd91f472cac03f16e4853ca0cd1a181d75054e68c5ea29883999c17b`.


## 2026-08-26 — Qidian Next 1.1.0-beta14 fixed metric columns + direct content settings

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 详情作品数据改为固定左右列：月票 / 收藏 / 粉丝固定左列，其余可用指标固定右列。
- 继续使用真实 HTML 换行和全角空格补位，不使用已在真机失败过的 table / pre / CSS 固定列宽方案。
- 快捷入口缩短为书友圈 / 角色卡 / 正文设置三枚紧凑按钮，减少不均匀换行。
- 原“正文源状态”入口改为详情页直达正文设置；新增 jsLib 全局自包含设置页，避免 loginUrl 作用域导致 qfMultiContentV423 未定义。
- 正文设置页可直接修改正文源类别、各类别 Provider 和 STV API 密钥，并写回原登录信息映射。
- 搜索、目录、正文 Provider 实际解析、评论、角色卡、书友圈和账号链冻结。
- Published SHA256: `cc603bafc03e270b4e76ab2b933f06371fbefa6bf5ce732ae5867d8d4ae76b66`.


## 2026-08-26 — Qidian Next 1.1.0-beta13 latest-update + two-column recovery

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 详情页作品资料只保留“最近更新”，彻底移除首发时间展示。
- 删除连载书超过 60 天即清空更新时间的错误阈值；只保留空值与明显未来时间保护。
- 时间缓存与起点官方搜索详情缓存升级到 v1113，避免 Beta12 错误时间缓存继续命中。
- 作品数据不再使用 pre/monospace/CSS 列宽；改成每两个指标使用真实 HTML 换行，主指标优先总推荐/月票、收藏/粉丝、盟主/首订。
- Beta12 跨作用域正文设置回调回退为已验证的正文源状态全局入口，消除 qfMultiContentV423 未定义报错。
- 搜索、目录、正文 Provider、评论、角色卡、书友圈和账号链冻结。
- Published SHA256: `6ab1f6c3b40d3e9ece1a29e7c50164eabf6822beec287f68305d0e6f82472286`.


## 2026-08-26 — RSS UI 0.4.1-beta15 native stale-article cleanup

Status: Beta/Test; awaiting real-device confirmation.

Changes:

- Root cause confirmed from Legado source: old RSS rows are deleted by `clearOld` only when `ruleNextPage` is non-blank.
- Repository `ruleNextPage` changed from empty to `@js:''`: no real second page, but refresh now enters Legado's native old-row cleanup branch.
- Removed Beta14 `?reset=1` category URL churn; category and detail identities are fixed from this version onward.
- `subscription/rss.json` continues to expose exactly one repository entry.
- Rebuilt Picacg Stable RSS detail into the current `kind/title/badges/sections` schema so its detail page shows `◈ 哔咔漫画` instead of the repository fallback title.
- Picacg Stable book-source JSON and all Qidian book-source business logic are unchanged.


## 2026-08-26 — RSS UI 0.4.0-beta14 single-entry cleanup

Status: Beta/Test; user requested repository/subscription de-duplication after real-device screenshots showed historical RSS entries still visible.

Changes:

- The repository RSS catalog now exposes one current `🌈 阅读书源仓库` entry instead of separate Stable/Beta duplicates.
- The already-imported latest RSS `sourceUrl` identity is preserved so Beta13 updates in place rather than creating another subscription source.
- One deliberate cache migration resets the category identity for 漫画 / 仓库订阅 / 正式版 / 测试版; these identities are frozen after Beta14.
- `subscription/comic.json` remains one active Picacg entry only: `◈ 哔咔漫画 1.0.0 Stable`.
- Picacg Stable is confirmed present in `subscription/stable.json`; its RSS detail article identity is now the permanent non-versioned Stable detail URL.
- Historical Beta/detail/source files remain only for compatibility/history and are not active catalog entries.


## 2026-08-26 — Picacg 1.0.0 Stable

Status: Stable; user real-device confirmed and explicitly promoted.

Changes:

- Promoted the exact `1.0.0-beta9` functional baseline to Stable; no new business behavior was added during promotion.
- User confirmed the detail-page custom button is restored and opens the Picacg comment center.
- Retained one-shot recommendations (`page > 1` returns empty) plus independent ID/title/cover de-duplication.
- Retained APP/API + Web dual routes, login/account, comments/nested replies, likes/favourites, tags, TOC and manga image content.
- Stable source / Manifest / Stable subscription / Comic subscription / Stable bundle / Beta channel removal / Stable RSS detail were synchronized.
- Published source SHA256: `59fbc28ba9d168e95be9dc76a653391b111309009c3ae9d710e7b9aeda61170f`.


# RELEASE LOG

## 2026-08-26 — Picacg 1.0.0-beta9 recommendation hard-stop + startBrowser comment entry

Status: Beta/Test; awaiting user real-device confirmation.

Real-device finding from Beta8:

- 相关推荐超过约 10 部后仍会出现一部重复作品。
- 详情页顶部 customButton 仍无法进入评论页。

Changes:

- 推荐接口改为严格单页集合：直接使用阅读实际 page，`page > 1` 返回空，不再依赖 session 状态。
- 首批推荐按 ID、规范化标题、规范化封面路径三层独立去重；标题相同即视为重复，不再让作者/封面字段差异绕过去重。
- 顶部 customButton 删除 Rhino `runOnUiThread(function)` + `SourceLoginJsExtensions.showBrowser` 路径。
- 顶部按钮直接 `java.startBrowser(url,title,html)` 打开独立评论页；利用 WebViewActivity 本地 HTML 的官方 `run()` 注入桥继续运行评论/楼中楼/点赞/回复逻辑。
- 顶部按钮直接从 `book.bookUrl` 提取漫画 ID，不再为开评论先请求作品详情。
- 其它核心链冻结。
- Published SHA256: `b4d8e6d3fbfd6f0ce78d3cecc28c47ee6d0ddb463350d365474255935dae975e`.


## 2026-08-26 — Picacg 1.0.0-beta8 custom-button thread fix + recommendation session de-dup

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 详情页顶部 customButton 回调按 SourceCallBack 的 IO 线程模型修复：数据准备在后台完成，showBrowser 显式切回 Activity 主线程
- 相关推荐每次打开生成 session id，同一 session 仅返回一次推荐集合，阻止阅读发现页自动翻页重复追加
- 推荐结果同时按漫画 ID 与“标题 + 封面 + 作者”签名去重
- 书源显示名改为「◈ 哔咔漫画」，仓库新增 source-core 专属阅读源 SVG 图标
- 漫画正文 MangaMenu 本身仍没有 customButton；本版只修复详情页顶部已有定制按钮
- 其它核心链冻结
- Published SHA256: `d0d586c8259910f176ced7e79626b9cb42b1e4421b9a7ac3a1c198446b061c4b`.


## 2026-08-26 — Picacg 1.0.0-beta6 interaction order + concise source naming

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 互动区改为第一行「查看评论 / 相关推荐」，第二行「点赞作品 / 收藏作品」
- `bookSourceName` 精简为「🍥 哔咔漫画」，不再追加 APP/网页双线路、Beta、版本等长后缀
- 再次核对阅读当前上游：文本 `ReadMenu` 有 `tvCustomBtn`、`customButton` 可见性判断和 `CLICK_CUSTOM_BUTTON` 分发；图片 `MangaMenu` 没有，因此漫画正文无法仅靠书源 JSON 增加定制按钮
- 详情页定制按钮继续保留并直达评论；作品数据与作品信息布局保持 Beta5 基线
- 账号、评论、楼中楼、目录、漫画图片正文和 APP/Web 双线路核心链冻结
- Published SHA256: `7065d8566c3fc1dd7a41b1f6a4e7d1913d9a55632791eff1fc860478a7e0f153`.


## 2026-08-26 — Picacg 1.0.0-beta5 manga-menu finding and detail UI polish

Status: Beta/Test; core functions retained, detail UI awaits real-device confirmation.

Changes:

- 确认图片漫画正文使用 MangaMenu；当前 MangaMenu 布局/代码没有 customButton 控件与 clickCustomButton 分发，书源侧无法单独补出正文按钮
- 保留详情页 customButton 与评论回调，不改变 bookSourceType=2，避免退化漫画原生阅读体验
- 详情互动入口由 3+1 重排为 2×2：查看评论、点赞作品、收藏作品、相关推荐
- 作品数据改为双列三行：浏览/点赞、评论/章节、页数/状态
- 清空原生 wordCount 重复统计，顶部摘要仅保留主分类与连载状态
- 作者、汉化组、分类、标签点击能力及账号/评论/正文/双线路核心链保持不变
- Published SHA256: `6e7f1144f1d0d1cc3b6a6b884c3cf1ee42f1e36abc1ba3953e9849d097faa172`.


## 2026-08-26 — Picacg 1.0.0-beta4 reader custom-button + Venera-style detail enhancement

Status: Beta/Test; awaiting real-device confirmation.

Changes:

- 根据 Legado/Archive ReadMenu 机制，详情/目录/正文执行时再次确保当前 BookSource.customButton 与 eventListener 为 true
- 详情页重构为作品数据、描述、信息三个分区，降低顶部信息拥挤
- 新增上传者、上传时间、页数、允许下载、允许评论等元数据展示
- 作者、汉化组、分类、标签新增点击跳转；分类精确过滤，作者/汉化组走高级搜索
- 原生 kind 只保留主要分类与连载状态，完整 tags 下沉到信息区
- 评论中心、点赞/收藏、相关推荐、目录、正文图片及 APP/Web 请求核心链冻结
- Published SHA256: `1c806cc0181497c7cada9770008176b9d130e2469a482f8da2f95a01335311e1`.


## 2026-08-26 — Picacg 1.0.0-beta3 reader/comment tags enhancement

Status: Beta/Test; Beta2 core functions reported basically working on real device, Beta3 enhancements awaiting confirmation.

Changes:

- 漫画图片阅读页定制按钮强化，章节 URL / 当前书 / 最近书籍 ID 多级识别后直达评论中心
- 详情页把 API 已返回的 categories/tags 渲染成可点击入口，不增加详情首屏网络请求
- 新增标签页路由：分类精确过滤，普通标签过滤为空时回退 advanced-search
- 发现页分类按钮从四列调整为三列，减少真机文字省略
- 登录页重排 APP通道、登录及功能按钮，改善分组与触控面积
- 修复登录页“我的收藏”仍以 PICA_SOURCE_ID/.invalid 作为外层地址的残留问题
- 正文图片、评论接口、楼中楼、账号认证和双线路核心请求逻辑保持不变
- Published SHA256: `ba414a8394341f5ab9d5f8a190353c458ed7c52aeacf0cfa96134cbad74a088c`.


## 2026-08-26 — Picacg 1.0.0-beta2 SSL + Explore UI hotfix

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- 修复 .invalid 书源身份被误用于搜索/发现/章节外层网络请求，统一改用 manhuabika.com 作为可握手的 HTTPS 承载地址
- 自动模式首次优先网页线路，记住最近成功线路；当前线路网络/SSL失败时继续切换另一线路
- 发现页渲染阶段不再请求 /categories，避免打开分类页即触发网络异常
- 发现页重构为快捷入口、热门榜单、官方推荐、内容形态、题材偏好、作品·地区六个分区，采用紧凑四列布局
- Published SHA256: `bc9b8f1cff680c749c3dd5932097432412b1a6a55505114fe773c685ec72bc78`.


## 2026-08-26 — Picacg 1.0.0-beta1 Beta + repository type categories

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- Published the complete Picacg APP/Web dual-route Legado source to the Beta channel.
- Added permanent `漫画源` and `订阅源` repository categories while preserving Stable/Beta channels.
- Added the direct-repository-publication policy for future 阅读 sources.
- Rebuilt the Beta bundle without dropping existing Beta sources.
- Published SHA256: `30e683ac3ce2cb5069915b9b783e782ea399b7c9ea7f87ed5c22cb99b4320629`.


## 2026-08-26 — Qidian Next 1.1.0-beta9 detail rich fallback

Status: Beta/Test; awaiting user real-device confirmation.

Real-device finding:

- Beta8 still rendered only a small subset of detail metrics, proving APP `bookDetailInfo` is not a reliable sole enrichment path in the user environment.

Changes:

- Kept current-response/book-cache fast path and APP enrichment as the first layer.
- Restored cached qidiantu rich-detail fallback only when the detail remains sparse.
- Added exact-bookId Qidian mobile-search fallback for synopsis / reading / recommendation.
- Removed the Beta8 30-minute failure suppression behavior; negative caches are short-lived.
- Kept search/catalog/content/review/account domains frozen.
- Published SHA256: `d866eb0da45f0c08c8374208e03027f9a1fe0d919c0070bd64288622bd2461a5`.


## 2026-08-26 — Qidian Next 1.1.0-beta8 Beta

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- Restored the verified official APP `bookDetailInfo` detail-enrichment chain.
- Kept current-response parsing and book-variable caches as the zero-request fast path.
- Sparse detail pages make at most one official APP detail call with 30-minute deduplication.
- Removed the failed TTS-only enrichment request and temporary synopsis diagnostic UI.
- Search, catalog, content Providers, reviews, role cards, book circle, and Qingwu VIP auth remain frozen.
- Published SHA256: `55f9c4371cf2ee7522d330ae80f380b9aaf93d62384a60da01e598f9ac45008b`.

## 2026-08-26 — 起点增强 1.1.0-beta3

Status: Beta/Test; detail metadata sanitation awaiting real-device confirmation.

Changes:

- Block internal object keys/enums/ids/timestamps from tag and honor rendering.
- Tighten collection/fan metric trust and normalize author-level/status display.
- Keep zero extra synchronous detail requests and preserve the QW VIP-content fix.
- Stable 1.0.0 remains unchanged.
- Beta SHA256: `d2234efb2d9f62551386c8dbe5056320aab994df6fc34f448d30b68c1d72054c`.

## 2026-08-26 — 起点增强 1.1.0-beta2

Status: Beta/Test; detail richness/UI compatibility follow-up awaiting real-device confirmation.

Changes:

- Kept the beta1 zero-extra-request detail fast path.
- Restored richer work metadata, statistics, tags and honors from the current response or existing per-book cache.
- Replaced the incompatible metric `<table>` with plain HTML rows for Legado real-device compatibility.
- Missing metrics remain hidden instead of triggering synchronous enrichment requests.
- Preserved QW VIP-content authentication fix and Stable 1.0.0 unchanged.
- Beta SHA256: `98b2b75567eeb2a16e0821c653443241813f5de09f65b2b4f1c0e46c5fb6f4de`.

## 2026-08-26 — 起点增强 1.1.0-beta1

Status: Beta/Test; detail UI/performance redesign awaiting real-device confirmation.

Changes:

- Replaced blocking multi-provider detail augmentation with a current-response fast path; first render performs no extra synchronous APP/Web/Atom/third-party detail requests.
- Redesigned custom detail information into compact metrics, on-demand interaction entries, tags and synopsis.
- Preserved the 1.0.1-beta1 QW VIP-content authentication fix and all search/catalog/content/review Provider logic.
- Stable 1.0.0 remains unchanged.
- Beta SHA256: `4c19ccd0358644b93f0bd168f3136f7733ef7fddbe5de130bf7df7dc1b970cca`.

## 2026-08-26 — RSS repository UI 0.3.3-beta13

Status: Beta/Test; one-time RSS cache-model reset awaiting real-device confirmation.

Changes:

- Replaced the Beta11/Beta12 versioned category/detail identity strategy with permanent RSS article identities.
- Introduced one new set of top-level category names to escape the already polluted old category cache.
- Removed `?ui=N` from category and item detail URLs; future UI releases must keep them stable.
- Removed mutable UI version/date metadata from list identity; version stays in detail content only.
- Kept Beta12 direct-render detail HTML, list de-duplication and Stable/Beta physical source separation.
- No book-source business JSON was modified.

## 2026-08-26 — RSS repository UI 0.3.2-beta12

Status: Beta/Test; blank-detail-page fix awaiting real-device confirmation.

Changes:

- Removed the Beta11 `java.startBrowser(data:text/html...)` second-browser launch from `ruleContent`.
- Styled detail HTML is now returned directly into the current RSS detail page, matching the mature RSS-source rendering pattern.
- Kept Beta11 list de-duplication and Stable/Beta physical separation.
- Bumped repository category/detail cache revision to `ui=12`.
- Book-source Stable/Beta files and versions were not modified.

## 2026-08-26 — RSS repository UI 0.3.1-beta11

Status: Beta/Test; repository cleanup and detail-rendering repair awaiting real-device confirmation.

Changes:

- Renamed top categories and bumped category URLs to `ui=11` to force a clean Legado category cache after old/new list entries were observed together.
- Simplified the Beta home page to repository overview, Stable/Beta policy and repository self-update only.
- Added list-level de-duplication by source id / sourceUrl / detailUrl / name.
- Restored styled detail pages by explicitly opening generated HTML with `java.startBrowser(data:text/html;base64, ...)`.
- Added a non-empty `ruleDescription` override so stale description rules from older imported RSS definitions cannot keep taking precedence.
- Stable/Beta source files and channel metadata were not modified by this UI release.

## 2026-08-26 — 起点增强 1.0.1-beta1

Status: Beta/Test; 情无账号/VIP正文专项修复，等待真机确认。

Changes:

- 恢复情无 `/qd/content.php` 的独立 User-Agent / Referer / Accept 请求头。
- 登录/检测只表示账号会话有效；真实 VIP 正文成功后才记录“VIP正文已验证”。
- 仅明确认证错误触发一次自动续签；普通 `Service request failed. Reference: ...` 不再盲目重登。
- Stable `1.0.0` 文件与正式通道保持不变。
- Beta SHA256: `1d4ee73540cc01747ddc1a1a3925343bbc4fae2541791088ee7a2237991d8cf7`.


## 2026-08-26 — RSS repository UI 0.3.0-beta10

Status: Beta/Test; repository self-update/channel-isolation fix awaiting real-device confirmation.

Changes:

- Fixed RSS self-update URI to `legado://import/rssSource?src=...`.
- Added Beta-specific home/update payload and pointed update to the stable Beta RSS identity file.
- Bumped repository category cache revision from v9 to v10.
- Moved `🌈 起点增强` Stable detail to a new Stable-only path so stale Beta detail cache cannot import Stable.
- Codified separate Stable/Beta source and detail paths for future qidian-next releases.
- Source detail pages remain current-state only; version history stays in Release Log.

## 2026-08-26 — 起点增强 v1.0.0 Stable

Status: Stable; promoted by explicit user request from the v0.1.5-beta6 baseline.

Changes:

- Renamed the source from `🌈 起点助手·新架构` to `🌈 起点增强` to distinguish it from 起点助手.
- Promoted the current Beta6 baseline to Stable 1.0.0 without changing reading business logic.
- Moved the source from Beta catalog/bundle to Stable catalog/bundle.
- Kept permanent Legado identity `https://m.qidian.com/?qf_source=qidian_next_8d7` for in-place updates.
- Simplified RSS source detail to current-state information; per-version history is no longer accumulated there.
- Reserved the Stable raw file; future Beta development must use a separate beta file path.
- SHA256: `d64937b9dc4e528795d3818834a6ddab1828df1af84bb483b16961a40d8286ec`.


## 2026-08-25 — Qidian Next v0.1.5-beta6

Status: Beta/Test; secondary-settings UX phase 1 awaiting user real-device confirmation.

Changes:

- Redesigned Content, Account Management and Diagnostics secondary pages with one card-based visual system.
- Content uses strategy/Provider chips, live route summary and a conditional STV card.
- Accounts use Provider tabs, Provider-specific fields and compact action buttons.
- Diagnostics prioritize common tools and collapse advanced actions.
- Preserved the real-device-compatible `startBrowserAwait` + browser ✓ return/save/execute mechanism.
- First-level login UI and reading business modules remain unchanged.
- SHA256: `60e175bc11986157e9a69be57990cefe0c1855b7e90f07b0a5cca1d0ef3be8b6`.


## 2026-08-25 — Qidian Next v0.1.4-beta5

Status: Beta/Test; Shenmo account dependency repair awaiting user real-device confirmation.

Changes:

- Restored `qfSmCtxV30`, `qfSmInputV30`, `qfSmTrimV30`, and `qfSmSaveCredsV30` from the mature historical Shenmo account implementation.
- Fixed the real-device `ReferenceError: qfSmCtxV30 未定义` path.
- Made account actions Provider-specific; Shenmo no longer exposes unsupported web-login.
- Search/detail/catalog/content/review/Provider reading logic remains unchanged.
- SHA256: `f694d686980a2c1aa71d86313eb16931ca578e9c23e18dd136a1c175955d8341`.


## 2026-08-25 — Qidian Next v0.1.3-beta4

Status: Beta/Test; compact account/diagnostic UX awaiting user real-device confirmation.

Changes:

- Split Account Management into Provider selection and short action selection instead of one oversized combined list.
- Show only the active Provider account card.
- Reset the selected action after execution to prevent accidental repeat operations.
- Simplified Diagnostics to the same compact return-and-execute flow.
- Reading business modules remain unchanged.
- SHA256: `9c8b63ce4c000456d47bfd3d2284416680292ee66dfbc3d358395eedff28b896`.

## 2026-08-25 — Qidian Next v0.1.2-beta3

Status: Beta/Test; account/diagnostic action-return fix awaiting user real-device confirmation.

Changes:

- Removed the Beta2 `qfnext://` custom-scheme bridge after real-device confirmation that Android treats it as external-app navigation.
- Account Management now saves fields and chooses one action inside the HTML page; the action runs only after tapping the browser ✓ button to return.
- Diagnostics now uses the same proven select-and-return mechanism.
- Kept the Unicode unique DOM id fix from Beta2.
- Search/detail/catalog/content/review/Provider business logic is unchanged.
- SHA256: `a27682beb478c9523c554024650d9fffd72ef669692c49db839f6dbeb6dd3187`.


## 2026-08-25 — Qidian Next v0.1.1-beta2

Status: Beta/Test; account/diagnostic compatibility fix awaiting user real-device confirmation.

Changes:

- Fixed duplicate DOM ids generated from Chinese setting keys.
- Reworked Account Management and Diagnostics actions to use `qfnext://` WebView interception instead of mutated-DOM action return.
- Kept search/detail/catalog/content/review/Provider business logic unchanged from Beta1.
- SHA256: `031677a7889e2eab926c9a508b422fde85864527dc37bb44c807088a496d2ff3`.


## 2026-08-25 — Qidian Next v0.1.0-beta1

Status: Beta/Test; published to the subscription repository, awaiting full user real-device regression.

Changes:

- Started independent source line `qidian-next` / `🌈 起点助手·新架构` instead of overwriting the existing Qidian source.
- Used the user-selected loginfix4 static two-column login page as the first UI baseline.
- Kept the v4.2.1-alpha2 search/detail/catalog/content/review/Provider business baseline unchanged.
- Secondary settings use `java.startBrowserAwait`; large dynamic `@js:` login UI is no longer used.
- Published complete source JSON, Beta catalog entry, Beta bundle entry, Manifest metadata, RSS detail payload and source handoff.
- Permanent identity: `https://m.qidian.com/?qf_source=qidian_next_8d7`.
- SHA256: `708e871bfae7fc50cac55e19fa73b34b63bb6710494295d12aa712a218548064`.


## 2026-08-25 — Qidian v4.2.1-alpha2 identity hotfix

Status: Beta/Test; awaiting user real-device confirmation.

Changes:

- Reverted the repository-only `.invalid` `bookSourceUrl` experiment after real-device failure.
- Restored the mature same-origin identity `https://m.qidian.com/?qf_source=v2922_audio_webview_crypto_bridge_fix`.
- No Qidian business rules were changed.
- Synchronized complete source JSON, Beta Bundle, Manifest and RSS detail metadata.
- Stable/Beta will keep this same identity after confirmation.


## 2026-08-25 — RSS repository UI Beta 7

Status: Beta/Test; awaiting user real-device verification.

Changes:

- RSS detail cards now open explicitly with `java.startBrowser(data:text/html;base64, ...)`.
- Source, bundle and repository-update buttons use `legado://import/importonline?src=...`.
- Qidian Beta can be imported/updated from its repository detail card.


## 2026-08-25 — Qidian official ecosystem v4.2.1-alpha2 Beta

Status: Beta/Test; uploaded source validated and SHA256 verified, awaiting user real-device confirmation.

Changes:

- Published the current uploaded `起点官方生态` baseline to the Beta channel.
- Assigned permanent Legado identity `https://sc8d7.invalid/legado/qidian-official-8d7`.
- Kept existing business rules unchanged; only the top-level identity URL was replaced before publication.
- Published complete source JSON, Beta catalog entry, Beta bundle, Manifest metadata and RSS detail payload.
- Final SHA256: `c952233cc72468a79bd94b784cfe34c0101b0eacecb39b52bff7b9fab691a8a3`.


## 2026-08-25 — RSS repository UI Beta 6

Status: Beta/Test; awaiting user real-device icon verification.

Changes:

- Kept the Beta 3 HTTPS-only category/navigation baseline already confirmed on the user's device.
- Added a real compact 96×96 PNG asset at `assets/reader-repo-icon.png`.
- Changed `sourceIcon` from Base64/Raw experiments to the jsDelivr CDN URL for the PNG asset.
- Updated the stable Beta identity file `rss/reader-source-repository-beta.json` without changing its internal `sourceUrl` identity.
- Added snapshot `rss/reader-source-repository-beta6.json`.

## 2026-08-25 — Large source direct-upload publisher

Status: infrastructure ready; Qidian Beta publication waiting for one original JSON upload into `main/incoming/`.

Changes:

- Replaced the slow multi-part ChatGPT-to-GitHub staging approach with a direct GitHub upload intake.
- Added `incoming/UPLOAD_HERE.txt` as the large-source intake location.
- Updated `.github/workflows/assemble-qidian.yml` to watch `incoming/*.json` on `main`.
- The workflow verifies the original Qidian file SHA256, assigns the permanent Legado identity URL, validates the final SHA256, and automatically updates the complete Beta source, Manifest, Beta Subscription, Beta Bundle, RSS detail metadata and Release Log.
- Failed integrity checks stop publication before an incomplete/corrupt source can enter the Beta channel.

## 2026-08-25 — RSS repository UI Beta 4

Status: Beta/Test; icon fix awaiting user real-device confirmation.

Changes:

- User confirmed Beta 3 no longer reports the Home / Bundle / Help category loading errors.
- Kept the Beta 3 HTTPS-only data-driven navigation as the new RSS UI baseline.
- Beta 3 remote `sourceIcon` still rendered as Legado's default RSS icon on the user's device.
- Beta 4 changes only the subscription icon strategy: the project icon is embedded directly as compact Base64 JPEG data.
- Updated the stable Beta identity path `rss/reader-source-repository-beta.json` to the Beta 4 definition.
- Added versioned snapshot `rss/reader-source-repository-beta4.json`.

Pending real-device verification:

- repository icon display,
- detail-page opening,
- RSS update action,
- bundle import action.

## 2026-08-25 — RSS repository UI Beta 3

Status: Beta/Test; category compatibility confirmed by user on real device.

Changes:

- Investigated Beta 2 after the user reported that Home / Bundle / Help still failed while Stable/Beta loaded.
- Confirmed the HTTPS payload files themselves were valid.
- Identified the Beta 2 helper-context bug: nested `q() -> repo()` calls lost the expected `this.source` binding.
- Rebuilt Home / Bundle / Help as data-driven HTTPS lists with explicit `detailUrl` fields.
- Added independent HTTPS detail JSON files under `rss/data/details/`.
- Simplified the RSS list parser so all categories share one generic path.
- Removed dynamic helper chaining from category navigation.
- Kept the same internal Beta RSS `sourceUrl` identity so Beta 3 updates the existing Beta subscription.

Real-device result:

- User confirmed the previous category loading errors are gone.
- Remote repository icon still did not display, leading to the Beta 4 Base64 icon fix.

## 2026-08-25 — RSS repository UI Beta 2

Status: Beta/Test; superseded by Beta 3 after real-device failure.

Changes:

- Replaced Beta 1 `data:` category URLs with HTTPS payloads.
- Added repository icon asset.
- Added stable Legado source identity policy.

Real-device result:

- Stable/Beta categories loaded.
- Home / Bundle / Help still failed due to the helper-context bug later fixed in Beta 3.

## 2026-08-25 — RSS repository UI Beta preparation

Status: Beta/Test UI work; no book-source Stable release yet.

Completed:

- User switched GitHub default branch to neutral `landing`.
- Actual project and Raw distribution remain on `main`.
- Reviewed three reference RSS sources supplied by the user.
- Adopted a combined UI direction:
  - native Legado categories and list for browsing,
  - styled HTML detail page for metadata and import actions,
  - explicit Stable / Beta separation,
  - separate batch-import area,
  - no required remote-JS runtime dependency for the repository RSS source.

## 2026-08-25 — Repository foundation

Status: infrastructure / no book-source Stable release yet.

Completed:

- Created and connected `source-core-8d7` as the dedicated 阅读 / Legado repository.
- Established hard isolation from the 海阔视界 repository `asset-core-7f3`.
- Added repository-level Manifest skeleton.
- Added Stable and Beta subscription-channel skeletons.
- Added Stable and Beta batch Bundle skeletons.
- Added `🌈 阅读书源仓库` RSS source.
- Corrected the RSS import workflow.
- User confirmed the RSS source imports successfully in the real Legado app.
- Created a neutral `landing` branch and later made it the default branch.
- Added long-term project documents.

## Release policy

Future entries should clearly distinguish:

- generated / static-check passed,
- Beta/Test published,
- user real-device confirmed,
- Stable published.

A generated or statically validated version must not be logged as Stable unless the user has confirmed it or explicitly requested the stable update.

### 2026-08-26 — 🌈 起点增强 1.1.0-beta4
- Detail-only Beta: reject structured tag fragments (`:true`, numeric ids, internal keys) and accept only visible human-readable tags.
- Sparse detail pages may perform one official Qidian PC book-page enrichment request (2.6s timeout) and reuse `qdParseBookInfo`; no secondary fallback.
- Adds trustworthy missing detail fields when available while keeping Stable 1.0.0 and non-detail domains untouched.


### 2026-08-26 — 🌈 起点增强 1.1.0-beta5
- Detail-only hardening: eliminate beta4's possible `ajax -> get` double transport attempt.
- Official PC enrichment is now physically at most one request: prefer `get`, use `ajax` only when `get` is unavailable; no failure fallback.
- Keep strict visible-tag sanitation, 2.6s timeout, 30-minute attempt marker, Stable 1.0.0, and all non-detail modules unchanged.


### 2026-08-26 — 🌈 起点增强 1.1.0-beta6
- Detail-only synopsis fix from real-device beta5 feedback: add Qidian `bookInfo/BookInfo` synopsis extraction.
- A blank synopsis now counts as incomplete detail data; the existing PC enrichment may run once and its same HTML response is reused for synopsis extraction.
- Bump the 30-minute enrichment-attempt marker to V1106 so previous Beta attempts do not mask this parser change during testing.
- Keep the physical one-request limit, 2.6s timeout, Stable 1.0.0, search/catalog/content/review/Provider modules and 情无 VIP authentication chain unchanged.


### 2026-08-26 — 🌈 起点增强 1.1.0-beta7
- Real-device Beta6 still had no synopsis; reopen the synopsis issue rather than marking it fixed.
- When synopsis is missing, reuse the one official enrichment request slot for Qidian's server-rendered TTS book page and extract its visible 作品简介.
- Add DOM/meta description/JSON-LD/book-related script JSON parsing and a low-sensitivity fallback diagnostic.
- Keep the physical one-request ceiling, 2.6s timeout, 30-minute suppression, Stable 1.0.0 and all non-detail modules unchanged.

### 2026-08-26 — 🌈 起点增强 1.1.0-beta10
- Beta9 真机确认详情富数据和内容简介恢复，且整体速度较旧版明显提升；本版以 Beta9 为详情数据基线。
- 详情 UI 收紧段间距，作品数据增加轻量中线分隔，标签/作者标签/荣誉分层，简介首行缩进。
- 冷启动改为核心数据判定：核心稀疏才请求起点图；起点图后仍不足才调用 APP，避免 Beta8 已证明低命中率的 APP 请求固定占据首段等待。
- 起点图超时收紧至 3.2 秒，官方移动搜索收紧至 2.8 秒；缓存策略不变，不新增接口。
- Stable 1.0.0 与所有非详情业务域保持不变。
- SHA256: `aa21a7378323fa7f28159785747661a505296dbd9398678abfd2a40af1eb6b7e`.


### 2026-08-26 — 🌈 起点增强 1.1.0-beta11
- Beta10 真机确认富数据/简介正常，但更新时间与首发时间出现串值；同页未锚定时间字段不可继续作为可靠来源。
- 时间改为按当前 bookId/书名邻域提取，并将异常更新时间纳入现有官方移动搜索补全。
- 时间缓存升级到 v1111，避免旧错误值继续污染。
- 作品数据由空格推进改为固定宽度双列 inline-block，右列统一对齐。
- 非详情域保持冻结。
- SHA256: `8ad15ac2e773efb28bfc504f87fb975c8c7988d379527ab6cbd71234d5703d25`.

## 2026-08-26 · 🌈 起点增强 · 1.1.0-beta12
- 更新字段收紧为最新章节/最近更新语义，连载书明显陈旧时复用当前 bookId 官方搜索；支持绝对日期和相对时间。
- 首发只接受明确 firstPublish/首发时间；上架独立，不再将 createTime/publishTime/VIP 上架冒充首发。
- 时间缓存切换 v1112。
- 作品数据改用 pre+monospace 双列；快捷入口“正文设置”直达 qfMultiContentV423。
- 正式通道未修改。
