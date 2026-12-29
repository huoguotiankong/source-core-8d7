# 聚合阅读 · 起点书评与社区研发交接

2026-12-29 开始研究。适用范围为阅读 / Legado 聚合阅读的起点模块。独立 APP 暂停。本次只交付研究文档，不发布书源。新开发前先拉取 main 最新版本，检查其他开发者已经变更的模块。不要用旧 JSON 覆盖新版。

## 证据基线

- [1.3.1-beta19 书源快照](../../sources/novel/qidian-next/qidian-next-beta.json) 的研究基线为 [2d61e6a](https://github.com/huoguotiankong/source-core-8d7/commit/2d61e6ab3a61cbadce43522469728dece26e7173)。实读文件 SHA-256 为 3d6c6b21b9cb6c1d9a74f195492a3a4c5c542171475d21aa1b69df02fd9b71f5。版本说明中的哈希与本地文件不同，复核以提交内容为准。
- 起点读书 Android 7.9.490。对本地 APK 的 DEX 模型、Flutter AOT 对象池、枚举和 ARM64 调用做了静态对照。页面名称和字段不能单独证明服务端行为。以下地址仅对应这份 APK 的 arm64-v8a/libapp.so。
- 书源 jsLib 的 QF_MOD38_PACK 含 28 个懒加载模块。读取时只在内存对 gz: 内容做 Base64 与 gzip 解码。以下函数及模块行号针对解码后文本。独立页面在 circle，段评在 review、review_common、review_local_ui、review_align，详情还需查看 ruleBookInfo 和 qidian_app。
- 只记录可复核的行为和聚合统计。不上传 APK、用户发言、账号、凭证、设备标识、请求头、游标原值或整份响应。

## 官方新版书评列表

普通动态由 circlePostListProvider 管理，使用 /argus/api/v1/circle/getcirclepostlist。独立书评由 circleBookReviewListProvider 管理，使用 **/argus/api/v1/circle/getcirclepostlistV2**，V2 位于名称末尾。两者排序和翻页状态分开。界面文案包括“本书真实读者评价”。

|请求字段|静态证据及含义|
|---|---|
|circleId、bookId、bookType|从页面上下文传入，作品和圈子分别标识|
|postCategoryId|来自书评页所属分类对象。旧书源 nativeShort 的 3 仅为候选，不能直接等同于新版顶层分类。区分圈子顶层、讨论子分类和发布标签|
|sortType|defaultRecommend 8 默认推荐，latestReply 6 最新回复，latestPost 7 最新发布。初始状态为 8，存在记忆排序及条件切到 7 的分支|
|pg、pz|页码从 1 开始，续页加一，页大小 20。请求处立即数 40 为 Dart Smi 编码|
|cursor|第一页为空时省略，续页原样传上页 Cursor。不可用数值转换或修改内容|
|anchorId|初始化有有效定位值时首请求使用一次，具体入口语义待证|

内部列表解析 TopicDataList、TotalCount、Cursor。当前页为空或 Cursor 为空时该路径标记结束。网络失败、非成功业务码、缺失数据结构均应单独处理，允许同页重试。刷新、换书、换排序均重置分页。建议用圈 ID、作品、分类、排序隔离缓存和请求代次，丢弃过期响应。以帖子 ID 字符串去重，保留服务端顺序，同 ID 更新统计。重复游标应停止自动请求并提供重试。

条目可见 Id、UserId、UserName、UserHeadIcon、FrameUrl、Subject、Body、BodyRichText、IsEssence、IsTop、IsLike、PostCount、StarCount、PostDate、RankName、SubType、TitleInfoList、ImgList、ImgObjList、VoteData、VideoData、SpecialTopicCard、RoleCard、QuoteAudioData、BookReviewTagPage。图文优先按类型渲染，纯文本兜底。BookReviewPostCategoryList、BookReviewQuickTag 在发布配置附近出现，尚不能据此推导列表筛选参数。

详情存在 /argus/api/v1/circle/getpostdetail 和 /argus/api/v2/circle/getpostdetail 的开关分支。回复链见 /argus/api/v1/circle/getreviewdetail，关注 ReviewData、ReplyDataList、TotalCount、Cursor、ReplyId、ReviewId、ParentUserId。列表验证通过不代表详情和楼中楼同时通过。

### 静态定位索引

|位置|用途|
|---|---|
|0x711518、0x7115F8|书评 Provider 与初始排序|
|0x71ACD0、0x71ADCC、0x71AE7C|列表、总数和游标解析|
|0x71B1CC、0x71BD64|帖子及标签|
|0x71EFE4、0x71F394、0x7204C4|页面标题、三个排序选项与状态同步|
|0x1270B58、0x1270C18、0x1270CE8–0x1270EAC|页码推进、书评参数构造及 V2 请求|
|0x12754DC、0x1282D28、0x1282D34|普通圈子列表、两版帖子详情|
|0x14223C8|首屏初始化|

## beta19 差异与复现

- circle 的 qfCircleBookReviewHtmlV132（约 1676 行）合并精华、动态和普通帖。fetchLive（1831 行）仍走旧列表，补充请求固定 pageIndex=1，使用分类候选和 IsPostBookReview。render 最多绘制 60 条。详情子回复预览不超过 5 条。
- 本地模拟复现过三项偏差。64 字普通讨论进入精选，一条带书评标记且提到“催更”的评论被关键词过滤，同 ID 点赞数从 1 变 99 合并后仍为 1。mergePosts 优先保留旧记录。全部和高赞直接取去噪池，未限定书评。精选阈值正文 60 或标题 16 字，长评徽标却为 80 字。
- 建议独立接入官方流，默认保留服务端顺序。长评、高赞、隐藏活动等作为可选本地筛选并说明覆盖范围。无书评时将普通讨论独立标示。保留首屏、滚动位置和图片返回层级，长 ID 全程按字符串保存。
- 普通圈子的 qfPageRows、qfNextFeed（约 1484 行）存在请求异常变空页和重复页未推进的问题。切换标签、排序时防止旧请求写回新列表。保留动态、精华、同人，按需增加圈内搜索、作者动态、剧情讨论、本地收藏和可关闭的活动过滤。

## 其他模块研究交接

1. 详情页 dataColumnsV1114 用空格补齐两列，分开过滤空项可能错位。优先简介、作者和更新状态，指标缺失时隐藏或明确未知。BssReadTotal、ReadingCount、ReaderCount 等不能未经核实统一标成“在看”。保留时间、来源和零值语义，首屏不等待非关键统计。BookDetailItem 含 BookReviewList、AuthorPostCount、TotalChapterCount、LastUpdateChapterName、LastChapterUpdateTime、BookHonor、RoleList、RoleLikeInfo、FansList、RecomBookList、SameRecommend 等候选。可做精彩书评预览、角色档案、作者主页和同类推荐。有完整目录时间与字数时再算近 7/30 日更新量。
2. 段评已有图文、配音、推荐/热门/最新、作者说和楼中楼。NewParagraphCommentListBean 含 AdminSpoilerMark、UserAntiSpoiler、ExcellentImgList、FoldHelp、NextCursor、PagingMode。ParagraphCommentCountItem 可见 HasAudio、HasHotComment、StartPositionIndex、EndPositionIndex。先验证实际返回，再做防剧透、精彩图片、上/下一条有评论的段落跳转和作者说合集。
3. review 对齐后同一正文行冲突会保留一条，跨源合并段落可能丢入口。建议保留多个原始段落 ID，低置信度转入本章说。换正文源后单独核验缓存、章节和原文定位。
4. UI 统一明暗色、字号、头像和返回行为。图片、子回复、详情、列表逐层返回。诊断入口收进菜单。回归场景包括大字号、弱网、短书评、无书评、长图文、连载和完结作品。

