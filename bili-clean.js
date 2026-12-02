/************************************************************
 * BiliBili 净化 · 精简版（Shadowrocket / 通用 http-response 脚本）
 *
 * 只做四件事，其它接口一律原样放行：
 *   1. 开屏广告      /x/v2/splash/show（展示）、/x/v2/splash/list（预加载）
 *   2. 底栏按钮      /x/resource/show/tab —— 去掉「发布」「会员购」
 *   3. 搜索默认填词  /x/v2/search/defaultwords
 *   4. 搜索热搜      /x/v2/search/square
 *
 * 说明：只改返回给 App 的 JSON，不改请求、不发任何外部网络请求。
 ************************************************************/

/* ======================= 可改配置区 ======================= */

// 底栏要去掉的按钮名字（简/繁都写上，命中即删）
const KILL_TAB_NAME = ['会员购', '會員購', '发布', '發布'];

// 底栏要去掉的按钮跳转地址关键字（小写匹配，兜底用）
const KILL_TAB_URI = ['mall', 'publish'];

// 底栏要去掉的按钮 id（已知：180 = 会员购；名字匹配失效时靠它兜底）
const KILL_TAB_ID = [180];

// 开屏预加载包被改成这个时间戳（2040-12-27），等于"还没到期但永远用不上"
const FAR_TIME = 2240150400;

/* ========================================================= */

const url = String($request && $request.url ? $request.url : '');
const raw = $response && $response.body ? $response.body : '';

function log(msg) {
    console.log('[bili] ' + msg);
}

// 归一化后回写给 App
function reply(obj) {
    $done({ body: typeof obj === 'string' ? obj : JSON.stringify(obj) });
}

// B 站接口统一外壳：code/message/ttl/data
function emptyShell() {
    return { code: 0, message: '0', ttl: 1, data: {} };
}

function isKillTab(tab) {
    if (!tab || typeof tab !== 'object') return false;

    const hay = [tab.name, tab.tab_id, tab.uri, tab.url]
        .filter(Boolean).join(' ').toLowerCase();

    if (KILL_TAB_NAME.some(k => hay.indexOf(k) !== -1)) return true;
    if (KILL_TAB_URI.some(k => hay.indexOf(k) !== -1)) return true;
    if (KILL_TAB_ID.indexOf(Number(tab.id)) !== -1) return true;

    return false;
}

function dispatch() {
    /* ---------- 1. 开屏 ---------- */
    if (/\/x\/v2\/splash\/show/.test(url)) {
        reply(emptyShell());               // code:0 但没有广告数据 → 开屏直接跳过
        return true;
    }

    if (/\/x\/v2\/splash\/list/.test(url)) {
        // 预加载包清空，避免"先缓存广告、再在下次启动时突然弹一张"
        const j = JSON.parse(raw);
        const d = j.data;
        if (d) {
            if (Array.isArray(d.list)) d.list = [];
            if (Array.isArray(d.show)) d.show = [];
            if (Array.isArray(d.list_show)) d.list_show = [];
            d.duration = 0;
        }
        reply(j);
        return true;
    }

    /* ---------- 2. 底栏「发布」「会员购」 ---------- */
    if (/\/x\/resource\/show\/tab/.test(url)) {
        const j = JSON.parse(raw);
        const d = j.data;
        if (d && Array.isArray(d.bottom)) {
            const before = d.bottom.length;
            d.bottom = d.bottom.filter(t => !isKillTab(t));
            // pos 重排，避免删掉中间项后图标错位
            d.bottom.forEach((t, i) => { t.pos = i + 1; });
            log('bottom ' + before + ' -> ' + d.bottom.length +
                ' [' + d.bottom.map(t => t.id + ':' + t.name).join(', ') + ']');
        }
        reply(j);
        return true;
    }

    /* ---------- 3. 搜索默认填词 ---------- */
    if (/\/x\/v2\/search\/defaultwords/.test(url)) {
        reply(emptyShell());               // 搜索框不再预填词
        return true;
    }

    /* ---------- 4. 搜索热搜 ---------- */
    if (/\/x\/v2\/search\/square/.test(url)) {
        // 保持结构合法，但把内容换成空的"搜索历史"，热搜区自然消失
        const j = JSON.parse(raw);
        j.data = { type: 'history', title: '搜索历史', search_hotword_revision: 2 };
        reply(j);
        return true;
    }

    return false;
}

/* ========================== 入口 ========================== */
try {
    if (!raw) {
        $done({});                         // 没有 body，原样放行
    } else if (!dispatch()) {
        $done({});                         // 不在关心范围内，原样放行
    }
} catch (e) {
    log('error: ' + e);
    $done({});                             // 出错绝不改包，避免白屏
}
