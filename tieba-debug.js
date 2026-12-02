/************************************************************
 * 贴吧 · 抓包探针（一次性诊断用，看完就删）
 * 只打日志，绝对不改任何响应。
 ************************************************************/

const url = String($request && $request.url ? $request.url : '');
const raw = $response && $response.body ? $response.body : '';

// 开了 binary-body-mode 后 body 是 base64：JSON 的 base64 一定以 eyJ 开头（= '{"'）
let kind = 'empty';
if (raw) {
    if (/^eyJ|^\s*\{/.test(String(raw))) kind = 'json';
    else kind = 'binary';
}

console.log(
    '[tieba-dbg] ' + ($request.method || 'GET') + ' ' + url +
    ' | ' + kind + ' ' + raw.length + 'B' +
    ' [' + String(raw).slice(0, 24) + ']'
);

$done({});   // 原样放行，不修改
