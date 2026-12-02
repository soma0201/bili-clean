/************************************************************
 * 贴吧 · 抓包探针 v2（弹通知版）
 * 作用：贴吧每个不同路径的请求，弹一条通知告诉你
 *       方法 + 路径 + 响应类型 + 大小。
 * 只观察，不修改任何响应。诊断完删掉这个模块。
 ************************************************************/

const url = String($request && $request.url ? $request.url : '');
const raw = $response && $response.body ? $response.body : '';
const path = url.split('?')[0];

// binary-body-mode 下 body 是 base64：JSON 必然以 eyJ 开头（= '{"'）
let kind = 'empty';
if (raw) kind = /^eyJ|^\s*\{/.test(String(raw)) ? 'json' : 'binary';

// ---- 同一路径只弹一次（靠持久存储去重；不支持时退化为每次都弹）----
let first = true;
try {
    const store = (typeof $persistentStore !== 'undefined') ? $persistentStore : $prefs;
    const key = 'tieba_dbg_seen';
    const old = String(store.read(key) || '');
    const arr = old ? old.split('|') : [];
    first = arr.indexOf(path) === -1;
    if (first) {
        arr.push(path);
        store.write(arr.slice(-40).join('|'), key);
    }
} catch (e) {
    first = true;
}

console.log('[tieba-dbg] ' + ($request.method || 'GET') + ' ' + url + ' | ' + kind + ' ' + raw.length + 'B');

if (first) {
    try {
        $notify(
            '贴吧请求 ' + kind + ' ' + raw.length + 'B',
            ($request.method || 'GET') + ' ' + path,
            url.indexOf('?') > -1 ? url.slice(url.indexOf('?')).slice(0, 100) : '(无参数)'
        );
    } catch (e) { /* 通知不可用就算了，日志里还有 */ }
}

$done({});   // 原样放行
