# 起点旧网页段评与 App V2 的未登录对照

2026-12-30，接续[上一轮 VIP 可见性复核](qidian-paragraph-visibility.md)。只提交研究记录。样本限《诡秘之主》1010868264，未购买、未解锁、未读取 VIP 正文。没有使用已登录账号、导入 Cookie 或调用写操作。

**结论**　旧书源的 m.qidian.com/majax/chapterReview/reviewList 在正常访客会话中能返回所测 VIP 正文段评。三个 VIP 章节的第一、二段共六组均有非空评论。相同位置在 beta2 当前 App 请求中均返回 HTTP 200、业务码 10100、无列表。此前对 App 的判断仍成立，不能泛化为所有网页接口都要求订阅。

## 测试路径

- 从 77d62bf 的 1.4.1-beta1 读取 review_local_ui，复用 http、parse、arr 和四个网页 URL 构造函数。旧 fetchPack 在外层预取或 Reader 快速路径成功时会提前返回，因此分开测试各网页分支。没有假定每次旧书源点击都能走到 majax。
- 使用全新 Edge 移动浏览器上下文正常打开起点移动首页，等访客会话初始化完成。用相同上下文发送书源 GET 请求。访客防跨站令牌不等于账号登录。首次无访客令牌的对照中免费章和 VIP 章均失败，不能把这类失败判断为权限问题。
- mobileUrl 的 majax 参数为 bookId、chapterId、page、pageSize=10、segmentId、paragraphId、type=2。正文两种段号均取 1 或 2，章名使用 segmentId=0、paragraphId=-1。网页返回字段 segmentId 在章名为 -1。记录 data.list 中目标段 content 非空的行，未把 total 当成可读证据。
- 当前 cbdfb47 的 App 对照取自同一模块 qfReaderSignedRequestV3245，使用现有 reader_ext 和 Node 桥接适配器，v2/chapterreview/getparagraphscomments，默认 type=0、pg=1、pz=50、anchorId=0、from=0。目录 V 标识来自 chapterlist。网页与 App 按各自原有页大小测试。未在 Android 阅读端执行整套点击流程。

## 正文结果

下表每个斜杠依次表示正文第一段、第二段。App 栏为业务码。网页总数和首屏文字行数分列。

|chapterId|V|majax 总数|majax 首屏非空行|App 结果|
|---|---:|---:|---:|---|
|402733549|0|5248 / 1032|12 / 12|0 / 0|
|414042881|0|164 / 87|12 / 12|0 / 0|
|414074529|1|1353 / 110|12 / 12|10100 / 10100|
|446992558|1|19 / 57|11 / 12|10100 / 10100|
|501661803|1|136 / 3|12 / 3|10100 / 10100|

所有网页样本业务码为 0，返回的 segmentId 均对应目标段。同一章各段的 ccid 一致，跨章不同。VIP 六组总数均匹配 getchapterrepagesummary 的 TextCount。414074529 第二段 CommentCount=111，TextCount=110，网页为 110。免费首章第一段网页 5248，App 5505。两端计数口径有差异，不能承诺内容、媒体和排序一致。

## 其他旧版入口

- mobile4mUrl 的 webcommon/chapterreview/reviewlist4m 对两个免费章第一段都返回 12 行，对三个 VIP 章第一段均返回 code=0、enableReview=1、total=0、空数组。此处空结果不能证明该段没有评论。
- pcSegmentUrl2930 和 url 的 www.qidian.com/ajax/chapterReview/reviewList 在 402733549 与 414074529 第一段均收到 HTTP 202 非 JSON。无法据此判断 PC 端 VIP 可见性。未继续尝试挑战页面。

## 章名、翻页与限制

- 三个 VIP 章按上表顺序，章名总数分别为 998、40、184，首屏非空 12、10、12 行。上轮 App 同位置均为 10100。第二个独立访客会话复核章名及正文第一段前两页，未发现“请先登录”“订阅后查看”“已被删除”“解锁后查看”等占位文字，部分行有 replyList 预览。
- 第一段前两页按 reviewId 字符串比对，三章分别返回 12+10、11+6、12+10 行。中间一章跨页重复 1 条，去重 16 条，第三页为空，仍低于 total=19。其余两章抽查两页无重复。不能保证能读全，也不能因为请求 10 条返回 12 条就截掉最后两条。
- 没有测试网页端与官方 App 的三种排序等价性、独立媒体列表、楼中楼完整性或不同作品的覆盖率。10100 本身未说明原因。没有证据证明官方账号解锁后会让书源同步获得登录态。
- 如后续获准开发，建议先对可公开读取的网页文字列表单独验收，区分请求失败、有效空页和有内容三种状态。按评论 ID 去重，按服务端实际分页状态结束，避免用气泡总数强行补页。当前 beta2 的 paragraphBatch 抛错后不会自动转到旧 fetchPack。
