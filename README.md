# bili-clean

Shadowrocket 用的 B 站极简净化模块。只做四件事，不动其它界面：

| # | 效果 | 接口 |
|---|---|---|
| 1 | 去开屏广告（含预加载包） | `app.bilibili.com/x/v2/splash/show`、`/x/v2/splash/list` |
| 2 | 去底栏「发布」「会员购」 | `app.bilibili.com/x/resource/show/tab` |
| 3 | 去搜索框默认填词 | `app.bilibili.com/x/v2/search/defaultwords` |
| 4 | 去搜索热搜 | `app.bilibili.com/x/v2/search/square` |

## 安装

1. 把下面两处 `YOUR_GITHUB_NAME` 换成你的 GitHub 用户名（或用 `./make-module.sh 用户名` 自动改）：
   - `bili-clean.sgmodule` 里的 3 处 `script-path`
2. 推送到 GitHub 一个 **public** 仓库，仓库名 `bili-clean`。
3. Shadowrocket → 配置（全局路由设为「配置」）→ 模块 → 右上角 `+` → 填入：

```
https://cdn.jsdelivr.net/gh/YOUR_GITHUB_NAME/bili-clean@main/bili-clean.sgmodule
```

4. 设置 → 证书 → 生成并安装 → 到 iOS「设置 → 通用 → 关于本机 → 证书信任设置」里信任；确认 MITM 已开启。
5. 杀掉 B 站后台重开。

## 为什么用 jsDelivr 而不是 raw.githubusercontent.com

`raw.githubusercontent.com` 国内经常连不上，模块拉不到脚本就会静默失效。jsDelivr 走 `cdn.jsdelivr.net/gh/用户/仓库@main/文件`，国内一般可直连。

## 排障

- **看日志**：Shadowrocket 日志里应出现 `[bili] bottom 5 -> 3 [...]`，说明底栏改写生效。
- **开屏还出现一次**：开屏包有本地缓存，清一次 B 站缓存或重装后再看。
- **底栏没变化**：某些版本「发布」不是 `data.bottom` 里的元素，而是浮层按钮，接口层改不到。
- **改了 js 不生效**：jsDelivr 有缓存，访问一次 `https://purge.jsdelivr.net/gh/用户/bili-clean@main/bili-clean.js` 清一下。

## 可调项

编辑 `bili-clean.js` 顶部：

```js
const KILL_TAB_NAME = ['会员购', '會員購', '发布', '發布'];  // 按名字删
const KILL_TAB_URI  = ['mall', 'publish'];                  // 按跳转地址删
const KILL_TAB_ID   = [180];                                // 按 id 删（180 = 会员购）
```

想保留「发布」只删「会员购」，把 `发布 / 發布 / publish` 去掉即可。

## 说明

脚本只改返回给 App 的 JSON，不改请求、不发外部网络请求、出错时原样放行。仅个人使用。

## v1.0.1 变更：搜索默认词改走 gRPC

新版 App 的搜索框默认词不再走 `x/v2/search/defaultwords`，而是走 gRPC：

```
/bilibili.app.interface.v1.Search/Default
/bilibili.app.interface.v1.Search/DefaultWords
```

且拿不到时会 fallback 到 `app.bilibili.com` / `app.biliapi.com` / `app.biliapi.net` / `app.bilibili.net`。
所以 v1.0.1 增加了一条 `[URL Rewrite]` 一次拦全五个域名，并把它们加进 MITM。

**回滚**：如果加了 `grpc.biliapi.net` 之后 B 站变慢或加载异常，把 `[MITM]` 里除 `app.bilibili.com`
以外的域名删掉、同时删掉 `[URL Rewrite]` 那段，就退回到 v1.0.0 的行为（默认词会回来，但其它功能不受影响）。
