#!/bin/sh
# 把 sgmodule 里的 YOUR_GITHUB_NAME 换成你的 GitHub 用户名
# 用法： ./make-module.sh 你的用户名

set -e
P="$1"
if [ -z "$P" ]; then
    echo "用法: ./make-module.sh <你的GitHub用户名>"
    exit 1
fi

perl -pi -e "s#YOUR_GITHUB_NAME#${P}#g" bili-clean.sgmodule

echo "OK，脚本地址已写成："
echo "  https://cdn.jsdelivr.net/gh/${P}/bili-clean@main/bili-clean.js"
echo "模块安装地址："
echo "  https://cdn.jsdelivr.net/gh/${P}/bili-clean@main/bili-clean.sgmodule"
echo
grep -o 'script-path=[^,]*' bili-clean.sgmodule | sort -u
echo
echo "下一步： git add -A && git commit -m 'init' && git push"
