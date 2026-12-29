# 聚合阅读 · 起点书评与社区研发交接

2026-12-29 开始研究。适用范围为阅读 / Legado 聚合阅读的起点模块。独立 APP 暂停。本次只交付研究文档，不发布书源。新开发前先拉取 main 最新版本，检查其他开发者已经变更的模块。不要用旧 JSON 覆盖新版。

## 证据基线

- [1.3.1-beta19 书源快照](../../sources/novel/qidian-next/qidian-next-beta.json) 的研究基线为 [2d61e6a](https://github.com/huoguotiankong/source-core-8d7/commit/2d61e6ab3a61cbadce43522469728dece26e7173)。实读文件 SHA-256 为 3d6c6b21b9cb6c1d9a74f195492a3a4c5c542171475d21aa1b69df02fd9b71f5。版本说明中的哈希与本地文件不同，复核以提交内容为准。
- 起点读书 Android 7.9.490。对本地 APK 的 DEX 模型、Flutter AOT 对象池、枚举和 ARM64 调用做了静态对照。页面名称和字段不能单独证明服务端行为。以下地址仅对应这份 APK 的 arm64-v8a/libapp.so。
- 书源 jsLib 的 QF_MOD38_PACK 含 28 个懒加载模块。读取时只在内存对 gz: 内容做 Base64 与 gzip 解码。以下函数及模块行号针对解码后文本。独立页面在 circle，段评在 review、review_common、review_local_ui、review_align，详情还需查看 ruleBookInfo 和 qidian_app。
- 只记录可复核的行为和聚合统计。不上传 APK、用户发言、账号、凭证、设备标识、请求头、游标原值或整份响应。

## 实测结论 · 2026-12-30（北京时间）

**首选路径为 getcircledetailV2 → Data.ShuPingId → getcirclepostlistV2 的 postCategoryId。** 旧接口在三个样本上都返回 ShuPingId=0。书评分类应按书动态读取，不能固定写 3，也不要拿“读书感想”子分类代替。静态定位可补查 0x54803C 的 ShuPingId 解析。

测试使用本机 Node 在内存读取 beta19 的 QF_OfficialClient.argusSpec 和 parseJson，适配运行环境并发送只读 GET。未提供登录 Cookie，未改书源，未在阅读 WebView 中运行。下表为该环境的实际响应，不保证其他版本、地区或账户的返回相同。以下 ID 均须作为十进制字符串保留，尤其是 17–19 位字段。先保留原始整数精度再解析，不能先转 JS Number 再拼字符串。

### 1. 分类定位

对同一 bookId 和 bookType=1 分别访问 /argus/api/v1/circle/getcircledetail 和 /argus/api/v1/circle/getcircledetailV2。V2 的 Data.CircleBasicInfo.Id 用作 circleId，Data.ShuPingId 用作 postCategoryId。

|作品|bookId|circleId|旧 ShuPingId|V2 ShuPingId|
|---|---|---|---|---|
|诡秘之主|1010868264|9069458404256003|0|12284194304381320|
|宿命之环|1036370336|25583693309808304|0|25717621709972840|
|斗破苍穹|1209977|22344671000280502|0|12293014203306025|

《诡秘之主》保持 pg=1、pz=20、sortType=8，只切换 postCategoryId 的对照结果如下。

|分类输入|观测|
|---|---|
|V2 ShuPingId|20 条，全部 SubType=5000，有 Cursor|
|3|业务成功但 0 条，无 Cursor|
|0|20 条中 14 条 SubType=5000，TotalCount=175269，无 Cursor，存在混流|
|“读书感想” 12354521104284284|两次均 HTTP 500、Result=-999。不要自动重复重试这个值|

PostCategoryListV2 在《宿命之环》和《斗破苍穹》没有名为“书评”的分类，仍可使用顶层 ShuPingId 获取书评。若字段缺失或为 0，先提示独立书评暂不可用；普通讨论需明确另列。

### 2. 三种排序与翻页

列表为 /argus/api/v1/circle/getcirclepostlistV2。每组从 pg=1 开始，pz=20，首请求不传 cursor 和 anchorId；每次成功后 pg 加一，cursor 传上一次 Data.Cursor 原值。所有组均按原始返回顺序统计。表中摘要是各页按顺序将 Id 以英文逗号连接，取 SHA-256 前 12 位，供同一批次排查重复页。动态列表后续刷新会变化。

|作品|sortType|第 1 / 2 / 3 页条数|三页唯一 ID|带标签标题|三页 ID 顺序摘要|
|---|---|---|---|---|---|
|诡秘之主|8 默认推荐|20/20/20|60|58|01ffcbcc68a3 · 4da5164ee52e · 4fe0cdd28d5f|
|诡秘之主|6 最新回复|20/20/20|60|59|b560d7ef4672 · 5d13fe48858f · 14acb4f74fdc|
|诡秘之主|7 最新发布|20/20/20|60|59|a04899ed7811 · 022ee5cd773d · 05588e9c04de|
|宿命之环|8 默认推荐|20/20/20|60|59|2fb63a88f774 · 204a347714c6 · f5af977454fc|
|宿命之环|6 最新回复|20/20/20|60|39|51fbc044311d · 173c442a2528 · 003912c77923|
|宿命之环|7 最新发布|20/20/20|60|39|8135bf11f2e5 · 4b9f6e585b96 · 115170443940|
|斗破苍穹|8 默认推荐|20/20/20|60|20|671a71b01ab5 · 613a092f7689 · 83fd56ff2aa9|
|斗破苍穹|6 最新回复|20/20/20|60|5|93409635a9d6 · 247406cc39af · 7f99d940aa97|
|斗破苍穹|7 最新发布|20/20/20|60|8|4f618a4ee01e · c4fc250908d0 · 0b5cdf3a96f1|

- 27 页全部业务成功，540 条返回记录均为 SubType=5000。组内逐页无重复，各排序之间允许重叠。不能据此将 5000 永久硬编码为唯一过滤条件。BookReviewTagPage.Title 可为阅读分钟数或订阅章节数相关标识，允许为空，不能当成必有的题材标签。
- 三本书的 sortType=7 跨三页 PostDate 均非递增。6 与 7 的列表顺序有区别，6 的业务名称来自 APK 枚举，返回条目未提供足够的最后回复时间证据，无法独立证明每一项都按回复时间排列。8 保留服务端顺序。
- 27 页中 TotalCount 每页都是 20，且均有新游标。不要将 20 当全书总数或用累计条数达到 TotalCount 作为停止条件。可展示“已加载 N 条”。未测试自然末页。
- 另取《诡秘之主》默认推荐连续 5 页，累计唯一 ID 为 20、40、60、80、100。将第二页仅改为 pg=2 而省略 cursor，20 条全部与首屏重叠。必须保存每组的游标。失败保留已读内容和原游标，不提前推进页码。

### 3. 官方数据对照与未验证部分

- 三种排序、页大小、字段和游标行为与 7.9.490 的列表代码吻合。实测来自官方服务。没有独立书评页的真机截图，无法确认 UI、个性化推荐与手机逐条顺序完全一致。网页、详情页预览和旧列表都不能替代独立书评页验收。
- v3/bookdetail/get 的 BookCircleScope.BookCircleDetail 各书取到 3 条，9 条 IsPostBookReview 均为 0，未命中各自独立书评默认首屏。v1/bookdetail/get 的 BookReviewList 分别为 6、6、0 条，按 ID 也未命中独立页默认首屏。这些只说明样本不同。
- 从《诡秘之主》和《宿命之环》默认推荐抽样进入 v1 与 v2 的 circle/getpostdetail，TopicData.Id 与 Subject 和列表一致。首本的列表 Body 与详情 Body 有差异，详情应重新读取。第二本抽样列表 PostCount=25，两个详情版本均返回 TotalCount=26、首屏 20 条回复并带 Cursor。勿据此推断固定差一。未验楼中楼末页。
- 下一轮真机对照应在短时间内选同书、同排序、相同登录条件，记录首屏与第二页前几项的相对顺序、置顶和阅读标识，按公开帖子 ID 或标题比对，避免上传用户信息。核实阅读 WebView 中的 ID 精度、游标传输、返回位置与空列表。先验证独立入口，再考虑复用到详情预览，避免影响普通书友圈。

### 4. 真机截图辨识与验收边界

用户提供的三张截图来自《诡秘之主》第一章《绯红》的阅读页评论弹层。目录核对 chapterId=402733549。弹层顶部“全部 12019 / 配图 62 / 配音 43”，下方“默认 / 热门 / 最新”。“默认”首屏含神配音及神评论，热门首条为 1137 楼，最新首条为 13385 楼。默认与热门次序不同，不能直接按点赞量推导推荐顺序。后续段评 UI 可参考两行导航、头像框与称号、点赞侧栏、楼层和时间、折叠回复、底部操作栏。此处数字为截图时点观察。

该弹层属于 chapterreview。beta19 的 review_local_ui 中可定位 v2/chapterreview/getparagraphscomments。使用本次圈子请求环境试读 paragraphId=0 返回 HTTP 200、业务码 -1206（设备标识缺失），未取得段评样本，不能确认此段落参数。它与全书 V2 书评是两条数据路径，禁止以这组截图验收整书排序，亦不可将书评 sortType 值套给段评。

全书首屏复测时，《诡秘之主》默认推荐前三条阅读标识依次为阅读 26305 分钟、阅读 5092 分钟、订阅 213 章，赞数依次 3、1、15。最新回复和最新发布的前五项在该次观察中相同，但前 20 项 ID 顺序摘要不同。首屏前几条相同不能直接判为排序失效。

### 5. 官方《诡秘之主》社区互动截图实测对照

用户 00:02 的起点截图可见“社区互动 → 动态 → 全部 → 最近评论”。下方的“读书感想”是动态筛选项，画面没有显示独立“本书真实读者评价”页。已对这张图实际核对，未上传原图。

- 圈详情 V2 的 DonateMessage 含截图的 100 万起点币数额，TopPostV2 两条置顶的标题和顺序均一致。
- 普通 getcirclepostlist，sortType=6、postCategoryId=0、subCategoryId=0、pg=1、pz=20。截图中完整可见的五条动态按内容、精华标记和计数匹配，依次位于实测第 2、1、3、4、5 位。可能受到实时回复和缓存影响，原因未确定。回复/赞数按截图顺序为 1/3、27835/23514、15872/9603、0/4、59/41，万位简写与画面相符。
- 同一轮 getcirclepostlistV2 的分类 0、排序 6 也返回这五条。切换为 ShuPingId 后，按帖子 ID 检查，三种排序各自的前 20 条均未命中这五条。分类参数决定内容。普通动态也有 SubType=5000，个别短语会在不同帖子中重复，不能靠类型或文本片段判断是否同一书评。
- 可将本图作为聚合阅读书友圈动态首屏的验收样本。独立书评首屏的逐条顺序仍待同页真机样本验证。定制社区的可见菜单可能不同，参照实际入口，不强求每本书必有相同标签。

## 官方新版书评列表（静态研究）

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

