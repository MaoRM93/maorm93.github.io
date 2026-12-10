// Loon compatibility loader for ZenMoFiShi's personal-use HelloBike script.
// Upstream source remains hosted by its author; no user data is sent to it.
(function () {
  function debug(message) {
    console.log(message);
    try { var k="HBE.Loon.debug"; var old=$persistentStore.read(k)||""; $persistentStore.write((old+"\n"+new Date().toISOString()+" "+message).slice(-16000),k); } catch(e) {}
  }
  var url = "https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/easybike-ad.js";
  var finished = false;
  function finish(value) { if (!finished) { finished = true; $done(value || {}); } }
  var req = {url:$request.url, method:$request.method, headers:$request.headers, body:$request.body, sessionIndex:$request.sessionIndex};
  var res = typeof $response === "object" && $response ? {body:$response.body, headers:$response.headers, sessionIndex:$response.sessionIndex, statusCode:Number($response.statusCode || $response.status || 0)} : undefined;
  debug("[HelloBike v6] started; requestBody="+(typeof req.body==="string")+"; responseBody="+(!!res && typeof res.body==="string")+"; status="+(res?res.statusCode:"request"));
  var prefs = {
    valueForKey: function(k) { return $persistentStore.read("HBE.Loon."+k); },
    setValueForKey: function(v,k) { return $persistentStore.write(v,"HBE.Loon."+k); },
    removeValueForKey: function(k) { return $persistentStore.write("","HBE.Loon."+k); }
  };
  function notify(a,b,c) { $notification.post(a,b,c); }
  function complete(v) {
    v = v || {};
    if (!res && typeof v.status === "string") {
      var m = /\b([1-5][0-9]{2})\b/.exec(v.status);
      if (!m || Number(m[1]) !== 200) return finish({});
      return finish({response:{status:Number(m[1]),headers:v.headers||{},body:v.body||""}});
    }
    debug("[HelloBike v6] modified="+(!!res && typeof v.body==="string" && v.body!==res.body));
    if (res && typeof v.body === "string") return finish({body:v.body});
    return finish({});
  }
  function run(source) {
    try {
      if (typeof source !== "string" || source.length > 500000 || source.indexOf("hbeCleanResponse") < 0) return finish({});
      new Function("$request","$response","$prefs","$notify","$done","debug",source.replace(/catch\s*\((hbe\w+)\)\s*\{/g, function(m,n){return m+" debug(\"[HelloBike v6] upstream exception: "+n+" \"+((/^(matching-key-required|key-length|cipher-length|padding-length|padding-byte)$/.test(String("+n+".message)))?String("+n+".message):String("+n+".name||\"Error\")));";}))(req,res,prefs,notify,complete,debug);
      if (!finished) finish({});
    } catch(e) { debug("[HelloBike v6] execution error: "+(e.name||"Error")); finish({}); }
  }
  try {
    var cacheKey = "HBE.Loon.upstream.v6";
    var cached = JSON.parse($persistentStore.read(cacheKey) || "null");
    if (cached && Date.now()-cached.time < 86400000 && typeof cached.source === "string") { debug("[HelloBike v6] cache hit"); return run(cached.source); }
  } catch(e) {}
  $httpClient.get(url,function(err,resp,body) {
    if (err || !resp || Number(resp.status || resp.statusCode) !== 200 || typeof body !== "string" || body.length > 500000 || body.indexOf("hbeCleanResponse") < 0) { debug("[HelloBike v6] upstream download failed"); return finish({}); }
    debug("[HelloBike v6] upstream loaded");
    try { $persistentStore.write(JSON.stringify({time:Date.now(),source:body}),"HBE.Loon.upstream.v6"); } catch(e) {}
    run(body);
  });
}());
