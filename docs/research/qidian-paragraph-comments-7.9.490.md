# 聚合阅读 · 起点段评实测与开发交接

2026-12-30，阅读 / Legado。与[整书书评研究](qidian-book-review-v2.md)分开使用。本文只记录研究，未修改书源、订阅、发布流程或设置。新开发前核实 main 的当前版本。

## 关键结论

1. 之前用圈子请求环境得到的 -1206 可复现。用书源已有 QF_OfficialClient.reviewSpec 的 reader_ext 路径可成功读取同一段评。错误出在请求环境选择，单改段落 ID 不能修复。具体哪个底层字段触发服务器判断未单独验证。
2. 《诡秘之主》bookId=1010868264，第一章《绯红》chapterId=402733549。章名段评 paragraphId=-1，正文第一段为 1。传 0 时曾得到多个不同段落的混合数据，同时 TotalCount=0，不能把 0 当作章名的等价回退。
3. 这个列表的 type 为 0 默认、100 热门、101 最新。直接分页即可。避免为了热门或最新扫描全章再本地排序。整书书评的 sortType=8/6/7 和圈子 Cursor 不适用于这里。
4. 服务器可用性与界面一致性要分开验收。配音和指定回复数可复现。默认、热门部分项目有差异，最新和配图数字明显不同，当前不能宣称与截图完全相同。

## 样本和方法

- APK 为起点读书 Android 7.9.490，SHA-256 为 32f05f38279f29d30c34c62218cdc140e671339aba4147a285ba4ab716f650cd。读取 DEX 的接口注解、调用点及排序分支。没有运行修改版客户端。
- 研究开始时本地已有其他开发者的 beta20 工作树。收尾基线为 [1.4.1-beta1，77d62bf](https://github.com/huoguotiankong/source-core-8d7/commit/77d62bf402029accdb4d8a9e6264703435568900)，书源文件 SHA-256 为 313cf26efa4f53e9ea8b46336205a8fa2aefc739f53cdf6d223a1963e0cb9a44。与 2d61e6a 相比，既有段评模块及 QF_OfficialClient 代码未变。
- 本地 Node 在内存读取测试版 jsLib，适配宿主方法，使用现有客户端生成请求并调用其 parseJson。未提供账号 Cookie。重复实验使用同一内存存储上下文，验证连续调用取得相同安装标识。没有修改源文件，未直接运行 Android WebView。书源 reader_ext 的 User-Agent 版本为 7.9.394，与研究 APK 有差别。截图手机的实际版本和账号过滤设置未知。
- 用户提供三张 00:01 的章名段评截图。按楼层、点赞、回复、身份标识和音频时长核对。不保存原图、个人资料、评论原文、媒体 URL、凭证、设备值或完整响应。
- 统计按主评论 Id 字符串去重。长整数必须在 JSON 解析阶段保留精度。检查 HTTP 状态、业务 Result 和 Data 三层，HTTP 200 也可能携带错误。

## -1206 对照与请求入口

同一章名、同一参数的 getparagraphscomments 请求，圈子 argusSpec 返回 HTTP 200、Result=-1206“设备标识缺失”。reader_legacy 对照也出现该错误。reader_ext 返回 Result=0 和 DataList。已在后续版本复测。建议保留阅读客户端既有安装上下文，单独诊断请求配置、存储可用性及业务错误。遇到 -1206 不要将其缓存为无评论，也不应把圈子请求当段评通用后备。未验证新装、重启和换设备场景。

以下为 /argus/api/ 下的路径。相关 Retrofit 元数据在 classes4.dex 的 Lza/k，页面调用见 classes6.dex 的 chapter/list/NewParagraphCommentListActivity。

|功能|路径及方法定位|参数说明|
|---|---|---|
|段落计数|v1/chapterreview/getparagraphscommentcounts|bookId、chapterId。先核对 DataList 的 ParagraphId、CommentCount、TextCount、AudioCount|
|文字主流|v2/chapterreview/getparagraphscomments，H|bookId、chapterId、paragraphId、pg、pz、type、anchorId、from、nextCursor。样本 anchorId=0，from=0|
|配图|v1/chapterreview/getparagraphsallimgreviews，l|前三个 ID、pg、pz、type、nextCursor。页面图片调用出现 type=1|
|配音|v1/chapterreview/getparagraphsaudiocomments，M|前三个 ID、pg、pz、roleId。样本 roleId=0|
|楼中楼|v2/chapterreview/getparagraphscommentsreview，S|前三个 ID、pg、pz、rootReviewId、type、scene、nextCursor。实测普通回复 type=0、scene=0|

MainContainListView.e 的选择分支把选项 1、2 映射到十六进制 0x64、0x65，其他走 0。onSelectSortEvent 传入 loadData，列表加载类 $n 传给 H。主流测试中 type=1、2、3 返回空行但保有总数，不能用其代替三种排序。

## 主流与翻页

每组从 pg=1 开始，pz=10。样本 PagingMode=0、NextCursor 为空，按页号推进。若遇其他模式应另验，不将空游标直接视为末页。原始行中 ReviewType=1 为主评论、2 为回复、4 为展开等控制行，保留关联但分别计数。不要按原始数组长度推导总评论数。

|章名排序|第 1/2/3 页原始行|第 1/2/3 页主评论|唯一主评论|跨页重复|
|---|---|---|---|---|
|默认 0|16/11/10|13/10/10|33|0|
|热门 100|20/16/13|10/10/10|30|0|
|最新 101|10/11/10|10/10/10|30|0|

三组独立计数，排序间可重叠。正文第一段另测两页，默认 23、热门 20、最新 20 个唯一主评论，总数 5505。未遍历万条文字至末页。

## 与真机截图逐项对照

|项目|截图|本次实测|
|---|---|---|
|全部|12019|首轮计数与文字均为 12019，复测 12023。TextCount 11910 后为 11914，AudioCount 均为 43|
|默认|3 秒神配音，5536 赞，21 回复。随后 1137、1943 楼|首条音频、点赞、回复以及舵主、十年元老标记匹配。其后多出 1 楼，1137 楼第 3，首屏推荐区未见 1943 楼|
|热门|1137、1943、1296 楼，分别 6711、353、167 赞|三条均命中，分别第 2、3、5。额外第 1、4 位是 1 楼和 850 楼。前两条目标回复 18、7 一致|
|最新|13385、13384、13382、13381、13380 楼|首轮从 13267，复测从 13271 开始。复测首项 CreateTime 对应北京时间 2026-11-28 16:55，比截图明显旧。不能用总数相近证明新鲜度|
|配图|62|图片专页返回 186 条，见下文。主流 ExcellentImgCount=0。三项口径未证实一致|
|配音|43|去重后 43|

差异原因尚未确定。可对照同刻同版官方客户端的可见范围、折叠选项、相同楼层和媒体分类。不可硬删 1 楼、850 楼，不要将 186 除以三，也不要将 TotalCount 减 TextCount 再减 AudioCount 所得的 66 当成截图中的 62。

## 配图与配音

- 配图 type=1，pz=20。第 1–9 页各 20 条主评论，第 10 页 6 条，第 11 页为空。186 个唯一评论 ID，对应 181 个不同的 PreImage 地址。图片地址重复不代表评论重复。type=0 与 1 的首屏抽查均报 186。一次图片 HEAD 返回 200、image/jpeg、446208 字节。
- 配音 roleId=0，pz=10。前五页主评论为 13/10/10/10/3，累计唯一 ID 为 13/23/33/43/43，第五页 3 条全部重复。首屏含额外推荐；达到可信总数后可停，仍需无新增保护。一次音频 HEAD 返回 200、audio/mp4、25993 字节。未在手机上播放或解码媒体。
- 默认首条有 AudioTime=3、HotAudioStatus=1、ShowType=53，推荐文字可见 ShowType=49。只作为样本观察，勿把单个字段当成所有版本的固定展示规则。

## 楼中楼与分享接口差异

取实际主评论 Id 作为 rootReviewId，固定 paragraphId=-1、type=0、scene=0、pz=10。按 ReviewType=2 统计，每条 RootReviewId 都匹配，无跨页重复。

|主评论|截图回复数|逐页有效回复|去重总数|
|---|---|---|---|
|首条神配音|21|10/10/1|21|
|1137 楼|18|10/8|18|
|1943 楼|7|7|7|

1137 楼改用 type=3 后，TotalCount 仍为 18，实际只有一条 ReviewType=4 控制行。1943 楼 type=3 返回总数 7、列表为空。不能将有总数或有任意一行当成已得到回复。

H5 getparagraphreviewshare 对照中 1137 楼首屏附根评论与 10 条回复，和 Reader 首屏仅 2 条同 ID，第二页返回空；神配音 H5 第二页也为空。两条数据路径不能只按页码或数组下标合并。按 rootReviewId、回复 Id 关联，身份补全不应改变主列表顺序。

## 给接手开发者

- 先核对最新 review_local_ui。基线 pullReader 已优先 reader_ext，但主流 type 固定为 0，非默认有 allPages 后 sortRows 本地排序分支。建议普通段评和章名切换官方 type、分别保存页码、滚动位置和请求代次；保留本章说和作者说现有独立路径。
- 检查 qfReplyV2Page2971、qfReplySharePage2938 和展开入口。普通回复优先验证 type=0 的真实子行数，避免 share 空页提前结束。作者说特殊情况需独立回归。
- 视图参考两行导航、头像框、身份称号、侧边点赞、楼层/时间/地区、配音和回复折叠。保留诊断入口，区分业务失败、空页、重复页与真实末页。
- 下一轮重点为同一时刻的最新楼层、配图标签统计、不同账号可见性、真机 WebView 音频播放和分页状态恢复。结论只适用于本次样本。
