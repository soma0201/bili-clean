/************************************************************
 * 百度贴吧 · 去开屏广告（Shadowrocket / 通用 http-response 脚本）
 *
 * 接口：https://tiebac.baidu.com/c/f/ad/getSplashAd
 *      https://c.tieba.baidu.com/c/f/ad/getSplashAd
 *
 * 原理：该接口返回 {"error_code":0,"data":{开屏物料}}；
 *      把 error_code 改成非 0、data 置 null，客户端即视为「无开屏」。
 *      只改这一处，其它接口一律原样放行。
 ************************************************************/

const url = String($request && $request.url ? $request.url : '');
const raw = $response && $response.body ? $response.body : '';

function log(msg) {
    console.log('[tieba] ' + msg);
}

try {
    // 不是开屏接口、或没有 body → 原样放行
    if (!raw || url.indexOf('getSplashAd') === -1) {
        $done({});
    } else {
        const body = JSON.parse(raw);

        if (body && body.error_code === 0) {
            log('开屏广告已剔除');
            body.error_code = 2230209;   // 客户端认可的「无广告」错误码
            body.data = null;            // 清掉开屏物料
            $done({ body: JSON.stringify(body) });
        } else {
            log('本来就没有开屏广告，放行');
            $done({});
        }
    }
} catch (e) {
    log('error: ' + e);
    $done({});                       // 出错绝不改包，最多看一眼开屏
}
