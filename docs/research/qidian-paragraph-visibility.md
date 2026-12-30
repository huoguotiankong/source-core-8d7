# 起点段评可用范围与 7.9.490 折叠复核

2026-12-30，基线 cbdfb47，聚合阅读 1.4.1-beta2。只更新文档。关联[上次版本对照](qidian-paragraph-beta2.md)。

## 优先结论

当前未登录的起点本地段评路径，在《诡秘之主》所测三个 VIP 章均能读到气泡数量，但无法读到评论列表。建议先暂停 VIP 章排序和配图开发。没有做同一账号订阅前后的对照，不能把 10100 直接解释为“必须订阅”，也不能保证在官方客户端解锁后书源会同步获得权限。

## 书源实际路径

- 正文气泡和弹窗分开取数。review 模块按配置选来源，QF_ReviewClient.summary 可用 v1/chapterreview/getchapterrepagesummary，也有网页 reviewSummary 预取或回退。源码中还能找到旧网页 reviewList。
- 解压 jsLib 中 QF_MOD38_PACK.review_local_ui，useParagraphFeed 和 load 把章名 dp、正数正文段的全部及配图分支送到 paragraphBatch。默认正文点击走 qfReaderSignedRequestV3245 的 reader_ext，在 WebView 内请求起点 App 的 v2/chapterreview/getparagraphscomments。网页容器不代表使用网页列表。业务错误会进入加载失败状态。此结论不覆盖另选的服务器评论、QQ 阅读、本章说和作者说。
- 读取起点目录 v1/chapterlist/chapterlist，以 qfOfficialMapTocV410 同款 V 字段判断 VIP。书号 1010868264。未登录，未请求付费正文，未下单。用书源内置客户端和弹窗函数分别测试。默认 type=0，pg=1，pz=50，anchorId=0，from=0。只统计对应段 ReviewType=1 且 Content 非空的主评论，媒体空文本不计。

|章节 ID|目录 V|汇总返回的段落记录数|第一段气泡数|弹窗第一段业务码|首屏非空文字主评|
|---|---:|---:|---:|---:|---:|
|402733549|0|70|5505|0|52|
|414042881，首个 VIP 前一章|0|未测|未测|0|52|
|414074529，首个 VIP|1|98|1353|10100|无列表|
|446992558|1|78|19|10100|无列表|
|501661803|1|77|136|10100|无列表|

首轮内置客户端分别请求章名 -1 和正文 1，三章 VIP 六次均为 HTTP 200、Result 10100，提示“网络异常，请检查后重试”。免费首章两次成功。第二轮从 beta2 原模块取弹窗请求函数，在 Node 中用桥接适配器请求第一段，按免费、三章 VIP、免费顺序得到表中结果。HTTP 均为 200。未在手机阅读端运行，未验证已订阅会话。不能以有气泡、HTTP 200 或无列表判定可读性或零评论。

下一步只需用本人已合法订阅的章节，对照同一章同一段在官方及书源的表现，确认两端各自的登录状态。不要提交 Cookie、设备标识或原始响应。未证实权限前不要把该错误写成“未购买”，不要反复翻页重试。

## 免费首章的折叠与计数

APK 7.9.490，SHA-256 为 32F05F38279F29D30C34C62218CDC140E671339ABA4147A285BA4AB716F650CD。以下为 DEX 静态追踪与接口实测，截图对应账号的原始响应缺失。

- classes6.dex 的 NewParagraphCommentListActivity$cihai.onResult 经 getTotalCount、E1 写 mImageCommentCount，updateTabInfo 传给 QDPagerTitleViewTagWrapper.b。classes7.dex 该方法用 String.valueOf 直接写入 TextView。密度换算针对布局间距，未对计数除三。另有 delItemByReviewID 更新计数。优秀图片推荐卡片与标签计数分开。
- NewParagraphCommentListAdapter.getContentItemCount 取列表长度，getContentItemViewType 取 ReviewType。onCreateContentItemViewHolder 的 1 至 5 依次为主评、回复、加载折叠、加载回复、暂无普通数据。类型 4 不是折叠。主列表 $search.onResult 有插入展示行和 addAll，未见对所有主评按赞重排或按剧透批量删除。loadMoreFoldData 独立用 type=1、pz=10。首章该路径首个 nextCursor 为字符串 1 时返回空列表，沿返回游标尝试第二页报参数错误，不能由此断言不存在折叠。
- removeSpoilerItemByReviewID 有单项回调。classes7.dex 的 mHidePost 传到主评 q0 与回复 f0 的操作弹窗。存在此设置不能证明首屏自动删帖。
- 章名 -1，以 490 版本参数复测，pz=50。默认前三页 153 个不同主评，热门 150 个，均无类型 3。类型 4 分别为 3/0/0 和 25/16/11。两组主评均无非零 Spoiler、UserDisLiked 或 AuditStatus。热门前五楼 1、1137、1943、850、1296，五名不同用户，CommentType、TopStatus、HighLight 均为 0。截图只见其中第 2、3、5 位。默认流配音后多出 1 楼，且 1137 楼后直接接最新。仅删 1 楼也无法补出截图里的 1943 楼。
- 配图 type=1 四页原始行 63/65/66/42，主评 50/50/50/36。186 个不同主评，165 个用户，全部有 PreImage，审核状态均为 0，均无剧透或点踩标记。以上字段无法得出 62。
- 现有证据排除了所测样本的简单字段过滤及标签数值换算。仍缺截图对应客户端同一时刻的 TotalCount、主楼序列和页面状态，无法区分服务端返回、预加载缓存、账号差异或其他客户端处理。优先核对打开配图前后计数和同一账号同一段的脱敏字段，不按截图硬编码过滤。
