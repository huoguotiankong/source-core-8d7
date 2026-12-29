#!/usr/bin/env node
'use strict';
/**
 * Daily health check for 聚合阅读 (qidian-next Beta):
 * - Offline integrity gate (parse, vm.Script compile, Registry=10, SHA-256 sync)
 * - 8 Core tri-home API probes (Qidian / QQ Reading / Qimao including dynamically signed endpoints)
 * - 10 Active automatic replacement provider reachability probes (5 优选 + 5 兜底; 69书吧为手动终极兜底不自动探测)
 *
 * Pure Node.js 20+ built-ins, zero external dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import http from 'node:http';
import https from 'node:https';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const OUT_PATH = outIdx >= 0 && args[outIdx + 1] ? path.resolve(args[outIdx + 1]) : '';
const STRICT = args.includes('--strict');

const BETA_PATH = path.join(ROOT, 'sources/novel/qidian-next/qidian-next-beta.json');
const MANIFEST_PATH = path.join(ROOT, 'manifest.json');
const SUB_BETA_PATH = path.join(ROOT, 'subscription/beta.json');
const UA_MOBILE = 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

function requestUrl(urlStr, headers = {}, timeoutMs = 10000, method = 'GET', bodyStr = '') {
  return new Promise((resolve, reject) => {
    let parsed;
    try { parsed = new URL(urlStr); } catch (e) { return reject(e); }
    const mod = parsed.protocol === 'http:' ? http : https;
    const req = mod.request({
      protocol: parsed.protocol,
      hostname: parsed.hostname,
      port: parsed.port || (parsed.protocol === 'http:' ? 80 : 443),
      path: parsed.pathname + parsed.search,
      method: method || 'GET',
      headers: Object.assign({ 'User-Agent': UA_MOBILE }, headers, bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {}),
      timeout: timeoutMs
    }, res => {
      const chunks = [];
      let bytes = 0;
      res.on('data', c => {
        if (bytes < 256 * 1024) {
          chunks.push(c);
          bytes += c.length;
        }
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode || 0,
          headers: res.headers || {},
          body: Buffer.concat(chunks).toString('utf8')
        });
      });
    });
    req.on('timeout', () => req.destroy(new Error(`timeout(${timeoutMs}ms)`)));
    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

async function fetchWithRetry(url, headers = {}, timeoutMs = 10000, method = 'GET', bodyStr = '') {
  const t0 = Date.now();
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await requestUrl(url, headers, timeoutMs, method, bodyStr);
      return { ...res, ms: Date.now() - t0 };
    } catch (e) {
      lastErr = e;
    }
  }
  return { status: 0, body: '', headers: {}, ms: Date.now() - t0, error: String(lastErr && lastErr.message || lastErr) };
}

function getPack(jsLib) {
  const ps = jsLib.indexOf('var QF_MOD38_PACK=');
  const el = jsLib.indexOf('\nvar QF_MOD38_EXPORTS=', ps);
  const pe = jsLib.lastIndexOf('};', el);
  return JSON.parse(jsLib.slice(jsLib.indexOf('{', ps), pe + 1));
}

function runStaticGate() {
  const issues = [];
  let beta = null;
  let sha256 = '';
  let qqHeaders = null;
  let version = '';
  let registryCount = 0;
  let sizeBytes = 0;
  let modCount = 0;

  try {
    const raw = fs.readFileSync(BETA_PATH, 'utf8');
    sizeBytes = Buffer.byteLength(raw, 'utf8');
    sha256 = crypto.createHash('sha256').update(Buffer.from(raw, 'utf8')).digest('hex');
    const arr = JSON.parse(raw);
    beta = Array.isArray(arr) ? arr[0] : arr;
    if (!beta || !beta.jsLib) throw new Error('missing jsLib');

    new vm.Script(beta.jsLib, { filename: 'jsLib.js' });
    new vm.Script(String(beta.loginUrl || ''), { filename: 'loginUrl.js' });
    new vm.Script(String(beta.exploreUrl || '').replace(/^@js:\s*/, ''), { filename: 'exploreUrl.js' });

    const pack = getPack(beta.jsLib);
    modCount = Object.keys(pack).length;
    if (modCount !== 29) issues.push(`module count=${modCount} (expected 29)`);

    const sb = {
      console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error,
      parseInt, parseFloat, isFinite, isNaN, encodeURIComponent, decodeURIComponent,
      java: { get: () => '', put: () => {}, log: () => {}, toast: () => {}, longToast: () => {} },
      source: { get: () => '', put: () => '', getVariable: () => '{}', setVariable: () => {}, getKey: () => beta.bookSourceUrl },
      book: { name: '', author: '', bookUrl: '', getVariable: () => '', putVariable: () => {} },
      cache: { get: () => '', put: () => '', getFromMemory: () => '', putMemory: () => {} },
      chapter: null
    };
    vm.createContext(sb);
    vm.runInContext(beta.jsLib, sb);
    const rv = sb.QF_ProviderRegistry.validate();
    registryCount = rv.count;
    if (!rv.ok || rv.count !== 11) issues.push(`registry invalid: ${JSON.stringify(rv)}`);

    // Extract dynamic QQ signed headers from review_qq module
    if (pack.review_qq) {
      const rqq = pack.review_qq.startsWith('gz:')
        ? zlib.gunzipSync(Buffer.from(pack.review_qq.slice(3), 'base64')).toString('utf8')
        : pack.review_qq;
      const qCtx = { console, Date, Math, JSON, Object, Array, String, Number, Boolean, RegExp, Error, encodeURIComponent, decodeURIComponent };
      vm.createContext(qCtx);
      const cut = rqq.indexOf('function qfQqStripHtmlV130');
      vm.runInContext(cut > 0 ? rqq.slice(0, cut) : rqq, qCtx);
      qqHeaders = qCtx.qfQqSignedHeadersV130();
    }

    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    const mItem = (manifest.sources || []).find(x => x.id === 'qidian-next-beta');
    const subBeta = JSON.parse(fs.readFileSync(SUB_BETA_PATH, 'utf8'));
    const sItem = (subBeta.items || []).find(x => x.id === 'qidian-next-beta');
    version = (mItem && mItem.version) || '';
    if (!mItem || mItem.sha256 !== sha256) issues.push('manifest.json sha256 mismatch');
    if (!sItem || sItem.sha256 !== sha256) issues.push('subscription/beta.json sha256 mismatch');
  } catch (e) {
    issues.push(String(e && e.message || e));
  }
  return { ok: issues.length === 0, version, sizeBytes, modCount, registryCount, sha256, issues, qqHeaders };
}

function isChallengeWall(body, status) {
  if (status === 403 && /cloudflare|cf-browser-verification|just a moment|attention required|turnstile/i.test(body)) return 'CF_403_WALL';
  if (/var\s+buid\s*=|人机验证/i.test(body) && body.length < 15000) return 'JS_CHALLENGE';
  return '';
}

async function runCoreChecks(qqHeaders) {
  const specs = [
    {
      name: '起点分类筛选',
      url: 'https://m.qidian.com/majax/category/list?catId=21&gender=male&isFinish=1&size=5&pageNum=1&_csrfToken=hc123',
      headers: { Cookie: '_csrfToken=hc123' },
      check: r => {
        if (r.status !== 200) return { ok: false, detail: `HTTP ${r.status}` };
        const j = JSON.parse(r.body);
        const n = (j.data && j.data.records && j.data.records.length) || 0;
        return { ok: n > 0, detail: `records=${n}` };
      }
    },
    {
      name: '起点月票榜',
      url: 'https://m.qidian.com/majax/rank/yuepiaolist?gender=male&pageNum=1&_csrfToken=hc123',
      headers: { Cookie: '_csrfToken=hc123' },
      check: r => {
        if (r.status !== 200) return { ok: false, detail: `HTTP ${r.status}` };
        const j = JSON.parse(r.body);
        const n = (j.data && j.data.records && j.data.records.length) || 0;
        return { ok: n > 0, detail: `records=${n}` };
      }
    },
    {
      name: 'QQ阅读分类筛选',
      url: 'https://wxmini.reader.qq.com/api/category/categories?c2=20001&order=0&c3=&tag=&free=-1&status=0&word=6&pageNo=1&pageSize=5',
      check: r => {
        if (r.status !== 200) return { ok: false, detail: `HTTP ${r.status}` };
        const j = JSON.parse(r.body);
        const n = (j.data && j.data.books && j.data.books.length) || 0;
        return { ok: n > 0, detail: `books=${n}` };
      }
    },
    {
      name: 'QQ阅读会员榜',
      url: 'https://wxmini.reader.qq.com/api/rank/detail?cid=556259&pageNo=1&pageSize=5',
      check: r => {
        if (r.status !== 200) return { ok: false, detail: `HTTP ${r.status}` };
        const j = JSON.parse(r.body);
        const n = (j.data && ((j.data.books && j.data.books.length) || (j.data.bookList && j.data.bookList.length))) || 0;
        return { ok: n > 0, detail: `books=${n}` };
      }
    },
    {
      name: 'QQ阅读书籍详情',
      url: 'https://book.qq.com/api/book/detail?bid=59534860',
      check: r => {
        if (r.status !== 200) return { ok: false, detail: `HTTP ${r.status}` };
        const j = JSON.parse(r.body);
        const bid = j.data && j.data.bid;
        return { ok: !!bid, detail: `bid=${bid || '-'}` };
      }
    },
    {
      name: 'QQ阅读段评计数(动态签名)',
      url: 'https://commontgw.reader.qq.com/v7_6_6/paraComment/getParagraphNoteCount/note?bid=59534860&fromcid=1&fromuuid=0&count=1&resType=1',
      headers: qqHeaders || {},
      check: r => {
        if (r.status !== 200) return { ok: false, detail: `HTTP ${r.status}` };
        const j = JSON.parse(r.body);
        const n = (j.noteCount && j.noteCount[0] && j.noteCount[0].data && j.noteCount[0].data.length) || 0;
        return { ok: String(j.code) === '0' && n > 0, detail: `code=${j.code}, paras=${n}` };
      }
    }
  ];

  const results = [];
  for (const sp of specs) {
    const r = await fetchWithRetry(sp.url, sp.headers || {}, 10000);
    if (r.error) {
      results.push({ name: sp.name, status: 0, ok: false, ms: r.ms, detail: r.error });
      continue;
    }
    try {
      const c = sp.check(r);
      results.push({ name: sp.name, status: r.status, ok: !!c.ok, ms: r.ms, detail: c.detail });
    } catch (e) {
      results.push({ name: sp.name, status: r.status, ok: false, ms: r.ms, detail: `parse-err: ${e.message}` });
    }
  }
  return results;
}


const QM_HC_SECRET = 'd3dGiJc651gSQ8w1';
const QM_HC_APP_VER = '80400';
const QM_HC_CHANNEL = 'qm-guanfang_lf';
const QM_HC_APP_ID = 'com.kmxs.reader';
const QM_HC_B64 = '+/0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const QM_HC_PMAP = 'PXMUlErYWbdJ9saI0oy_HGitgNA8Fk3hfRqC4pmBOuc6Kx5T-2zSZ1VvjQ7DwnLe';
const QM_HC_CMAP = '5NhEilDnz01JC67qSmT89-FkGKor4stuHvBwxOILcdMeAfgPQRbyU2p3VjWX_YZa';
function qmHcMd5(s) { return crypto.createHash('md5').update(String(s)).digest('hex'); }
function qmHcSign(s) { return qmHcMd5(String(s) + QM_HC_SECRET); }
function qmHcUrlSign(o) { return qmHcSign(Object.keys(o).sort().map(k => k + '=' + o[k]).join('')); }
function qmHcMap(s, f, t) { let r = ''; for (const ch of String(s)) { const i = f.indexOf(ch); r += i >= 0 ? t[i] : ch; } return r; }
function qmHcDecode(v) { let b = qmHcMap(v, QM_HC_CMAP, QM_HC_B64); while (b.length % 4) b += '='; return Buffer.from(b, 'base64').toString('utf8'); }
function qmHcParse(txt) { const j = JSON.parse(String(txt || '').replace(/^\uFEFF/, '').trim()); return j && j.v ? JSON.parse(qmHcDecode(j.v)) : j; }
function qmHcHeaders(token, uid) {
  const dev = { gender: '0', static_score: '0.4', uuid: crypto.randomUUID(), 'device-id': '20261229000000' + crypto.randomBytes(24).toString('hex'), mac: '02:11:22:33:44:55', sourceuid: crypto.randomBytes(8).toString('hex'), 'sys-ver': '12', 'phone-level': 'M', app_ver: QM_HC_APP_VER, imei: '', model: '23117RK66C', 'wlb-imei': '', 'wlb-uid': 'hc1', 'client-id': 'hc1', brand: 'Redmi', make: 'Redmi', net_env: '1' };
  const qp = qmHcMap(Buffer.from(JSON.stringify(dev)).toString('base64').replace(/[=\r\n]/g, ''), QM_HC_B64, QM_HC_PMAP);
  const vals = { AUTHORIZATION: token || '', 'app-version': QM_HC_APP_VER, 'application-id': QM_HC_APP_ID, channel: QM_HC_CHANNEL, 'is-white': '0', 'net-env': '1', platform: 'android', 'qm-params': qp, reg: '' };
  const order = ['AUTHORIZATION','app-version','application-id','channel','is-white','net-env','platform','qm-params','reg'];
  const now = Math.floor(Date.now() / 1000);
  return { authorization: token || '', 'app-version': QM_HC_APP_VER, 'application-id': QM_HC_APP_ID, channel: QM_HC_CHANNEL, 'is-white': '0', 'net-env': '1', platform: 'android', 'qm-params': qp, reg: '', sign: qmHcSign(order.map(k => k + '=' + vals[k]).join('')), 'qm-uaf': '20261229-' + (uid || ''), 'qm-it': String(now), 'qm-ii': String(now % 1e10), 'no-permiss': '3', 'user-agent': 'webviewversion/0', 'qm-request-id': qmHcSign(String(Date.now())) };
}
async function runQimaoCoreChecks() {
  const out = [];
  const t0 = Date.now();
  let token = '', uid = '';
  try {
    const f = { cancell_check: '1', gender: '0' };
    f.sign = qmHcUrlSign(f);
    const body = Object.keys(f).sort().map(k => encodeURIComponent(k) + '=' + encodeURIComponent(f[k])).join('&');
    const hdr = Object.assign(qmHcHeaders('', ''), { 'content-type': 'application/x-www-form-urlencoded' });
    const lr = await fetchWithRetry('https://xiaoshuo.wtzw.com/api/v1/login/tourist', hdr, 10000, 'POST', body);
    const lj = qmHcParse(lr.body);
    token = (lj.data && lj.data.token) || '';
    uid = String((lj.data && lj.data.id) || '');
    if (!token) {
      out.push({ name: '七猫游客登录+推荐榜', status: lr.status, ok: false, ms: Date.now() - t0, detail: 'tourist login failed' });
      out.push({ name: '七猫书籍书评', status: 0, ok: false, ms: 0, detail: 'skipped (no token)' });
      return out;
    }
    const rp = { rank_type: 'rec_list', category_id: '0', tab_type: '1', category_type: '0', read_preference: '4', from: '6', new_user: '1', refresh_state: '4', book_privacy: '1' };
    const rq = Object.keys(rp).sort().map(k => encodeURIComponent(k) + '=' + encodeURIComponent(rp[k])).concat('sign=' + qmHcUrlSign(rp)).join('&');
    const rr = await fetchWithRetry('https://api-bc.wtzw.com/api/v1/leader-board?' + rq, qmHcHeaders(token, uid), 10000);
    const rj = qmHcParse(rr.body);
    const bn = (rj.data && Array.isArray(rj.data.books) && rj.data.books.length) || 0;
    out.push({ name: '七猫游客登录+推荐榜', status: rr.status, ok: bn > 0, ms: Date.now() - t0, detail: 'books=' + bn });
  } catch (e) {
    out.push({ name: '七猫游客登录+推荐榜', status: 0, ok: false, ms: Date.now() - t0, detail: String(e && e.message || e) });
  }
  const t1 = Date.now();
  try {
    const bp = { circle_id: '195631', need_common: '0', tag_id: '1', book_id: '195631', sort: '0' };
    const bq = Object.keys(bp).sort().map(k => encodeURIComponent(k) + '=' + encodeURIComponent(bp[k])).concat('sign=' + qmHcUrlSign(bp)).join('&');
    const br = await fetchWithRetry('https://api-cmnt.wtzw.com/api/v2/community/book-evaluates?' + bq, qmHcHeaders(token, uid), 10000);
    const bj = qmHcParse(br.body);
    const ln = (bj.data && Array.isArray(bj.data.list) && bj.data.list.length) || 0;
    out.push({ name: '七猫书籍书评', status: br.status, ok: ln > 0, ms: Date.now() - t1, detail: 'list=' + ln });
  } catch (e) {
    out.push({ name: '七猫书籍书评', status: 0, ok: false, ms: Date.now() - t1, detail: String(e && e.message || e) });
  }
  return out;
}


async function runFanqieCoreChecks() {
  const out = [];
  const t0 = Date.now();
  try {
    const r = await fetchWithRetry('https://novel.snssdk.com/api/novel/channel/homepage/new_category/book_list/v1/?aid=1967&category_id=262&offset=0&limit=5&gender=-1&creation_status=-1&word_count=-1&sort=0', {}, 10000);
    const j = JSON.parse(r.body);
    const n = (j.data && Array.isArray(j.data.data) && j.data.data.length) || 0;
    out.push({ name: '番茄书城分类', status: r.status, ok: r.status === 200 && n > 0, ms: Date.now() - t0, detail: 'books=' + n });
  } catch (e) {
    out.push({ name: '番茄书城分类', status: 0, ok: false, ms: Date.now() - t0, detail: String(e && e.message || e) });
  }
  const t1 = Date.now();
  try {
    const r = await fetchWithRetry('https://api5-normal-sinfonlineb.fqnovel.com/reading/ugc/novel_comment/book/v/?book_id=7276384138653862966&count=5&offset=0&aid=1967', {}, 10000);
    const j = JSON.parse(r.body);
    const n = (j.data && Array.isArray(j.data.comment) && j.data.comment.length) || 0;
    out.push({ name: '番茄书籍书评', status: r.status, ok: r.status === 200 && n > 0, ms: Date.now() - t1, detail: 'comments=' + n });
  } catch (e) {
    out.push({ name: '番茄书籍书评', status: 0, ok: false, ms: Date.now() - t1, detail: String(e && e.message || e) });
  }
  return out;
}

async function runProviderChecks() {
  const providers = [
    { tier: '优选', code: '21', name: '七猫', url: 'https://api-bc.wtzw.com/' },
    { tier: '优选', code: '22', name: '书旗', url: 'https://ocean.shuqireader.com/' },
    { tier: '优选', code: '23', name: 'QQ浏览器', url: 'https://so.html5.qq.com/' },
    { tier: '优选', code: '25', name: '酷我', url: 'http://appi.kuwo.cn/novels/api/book' },
    { tier: '优选', code: '26', name: '小说迷', url: 'https://novel.wowonongjia.com/' },
    { tier: '兜底', code: '31', name: '顶点', url: 'https://d.yutinglu.com/' },
    { tier: '兜底', code: '32', name: '得奇', url: 'https://www.deqixs.cc/' },
    { tier: '兜底', code: '35', name: '万相', url: 'https://www.wwxsc.com/plus/search.php?q=%E5%85%A8%E8%81%8C%E6%B3%95%E5%B8%88', expectText: '全职法师' },
    { tier: '兜底', code: '37', name: '飘天', url: 'https://www.piaotia.com/' },
    { tier: '兜底', code: '38', name: '梦溪阁', url: 'https://s.folongteng.com/' }
  ];
  const results = [];
  for (const p of providers) {
    const r = await fetchWithRetry(p.url, {}, 10000);
    if (r.error) {
      results.push({ ...p, status: 0, ok: false, state: 'fail', ms: r.ms, detail: r.error });
      continue;
    }
    const wall = isChallengeWall(r.body, r.status);
    if (wall) {
      results.push({ ...p, status: r.status, ok: false, state: 'warn', ms: r.ms, detail: wall });
      continue;
    }
    if (p.expectText) {
      const hit = r.status === 200 && r.body.includes(p.expectText);
      results.push({ ...p, status: r.status, ok: hit, state: hit ? 'ok' : 'fail', ms: r.ms, detail: hit ? `hit=${p.expectText}` : `HTTP ${r.status} miss=${p.expectText}` });
    } else if (r.status >= 200 && r.status < 500) {
      const st = r.status === 403 ? 'warn' : 'ok';
      results.push({ ...p, status: r.status, ok: st === 'ok', state: st, ms: r.ms, detail: `HTTP ${r.status} (${r.body.length}B)` });
    } else {
      results.push({ ...p, status: r.status, ok: false, state: 'fail', ms: r.ms, detail: `HTTP ${r.status}` });
    }
  }
  return results;
}

function buildMarkdown(report) {
  const lines = [];
  lines.push(`### 聚合阅读（${report.static.version || 'unknown'}）接口巡检报告`);
  lines.push(`- 时间：\`${report.timestamp}\``);
  lines.push(`- 离线门禁：${report.static.ok ? '✅ 通过' : '❌ 失败'}（${(report.static.sizeBytes / 1024).toFixed(1)} KB / ${report.static.modCount} 模块 / ${report.static.registryCount} 源）`);
  if (report.static.issues.length) lines.push(`  - 问题：${report.static.issues.join('；')}`);
  lines.push(`- 核心接口：${report.summary.coreOk}/${report.summary.coreTotal} 正常`);
  lines.push(`- 替换源：${report.summary.providerOk}/${report.summary.providerTotal} 正常（${report.summary.providerWarn} 告警，${report.summary.providerFail} 失败）`);
  lines.push(`- 告警状态：${report.alert ? '⚠️ **需要关注**' : '✅ 全部健康'}`);
  lines.push('');
  lines.push('#### 四主页核心接口（起点 / QQ阅读 / 七猫 / 番茄）');
  lines.push('| 接口 | 状态 | HTTP | 耗时 | 详情 |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  for (const c of report.core) {
    lines.push(`| ${c.name} | ${c.ok ? '✅' : '❌'} | ${c.status} | ${c.ms}ms | ${c.detail} |`);
  }
  lines.push('');
  lines.push('#### 10 个自动替换源连通性（另含 1 个手动终极兜底：69书吧）');
  lines.push('| 类别 | 代码 | 源 | 状态 | HTTP | 耗时 | 详情 |');
  lines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const p of report.providers) {
    const icon = p.state === 'ok' ? '✅' : (p.state === 'warn' ? '⚠️' : '❌');
    lines.push(`| ${p.tier} | ${p.code} | ${p.name} | ${icon} | ${p.status} | ${p.ms}ms | ${p.detail} |`);
  }
  return lines.join('\n') + '\n';
}

(async () => {
  const staticRes = runStaticGate();
  const [coreBase, qmCore, fqCore, providers] = await Promise.all([
    runCoreChecks(staticRes.qqHeaders),
    runQimaoCoreChecks(),
    runFanqieCoreChecks(),
    runProviderChecks()
  ]);
  const core = coreBase.concat(qmCore, fqCore);

  const coreOk = core.filter(x => x.ok).length;
  const coreFailed = core.length - coreOk;
  const providerOk = providers.filter(x => x.state === 'ok').length;
  const providerWarn = providers.filter(x => x.state === 'warn').length;
  const providerFail = providers.filter(x => x.state === 'fail').length;
  const alert = !staticRes.ok || coreFailed > 0 || providerFail >= 2;

  const { qqHeaders, ...staticPublic } = staticRes;
  const report = {
    timestamp: new Date().toISOString(),
    alert,
    summary: {
      coreOk,
      coreTotal: core.length,
      coreFailed,
      providerOk,
      providerWarn,
      providerFail,
      providerTotal: providers.length
    },
    static: staticPublic,
    core,
    providers
  };
  const markdown = buildMarkdown(report);
  report.markdown = markdown;

  console.log(markdown);
  if (OUT_PATH) {
    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    fs.writeFileSync(OUT_PATH, JSON.stringify(report, null, 2) + '\n', 'utf8');
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown, 'utf8');
  }
  if (STRICT && alert) process.exit(1);
})().catch(err => {
  console.error('health_check_sources fatal:', err);
  process.exit(1);
});
