var clearing = /[?&]clear=1(?:&|$)/.test($request.url);
if(clearing) $persistentStore.write("", "HBE.Loon.debug");
var log=$persistentStore.read("HBE.Loon.debug")||"No HelloBike diagnostics yet";
var safe=log.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
var html='<!doctype html><html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>HelloBike Debug</title><style>body{font:16px system-ui;padding:20px}textarea{width:100%;height:65vh;box-sizing:border-box}button{padding:12px;margin-bottom:12px}</style><h2>HelloBike V7 Debug</h2><p><a href="/logs?clear=1">清空旧日志</a> · <a href="/logs">刷新日志</a></p><button onclick="var t=document.querySelector(\'textarea\');t.select();try{document.execCommand(\'copy\')}catch(e){}">复制全部</button><textarea readonly>'+safe+'</textarea></html>';
$done({response:{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"},body:html}});