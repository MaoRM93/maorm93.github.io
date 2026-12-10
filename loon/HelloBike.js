// Loon compatibility loader for ZenMoFiShi's personal-use HelloBike script.
// Upstream source remains hosted by its author; no user data is sent to it.
(function () {
  var url = "https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/easybike-ad.js";
  var finished = false;
  function finish(value) { if (!finished) { finished = true; $done(value || {}); } }
  var req = Object.assign({}, $request);
  var res = typeof $response === "object" && $response ? Object.assign({}, $response, {statusCode: $response.status}) : undefined;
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
    if (res && typeof v.body === "string") return finish({body:v.body});
    return finish({});
  }
  function run(source) {
    try {
      if (typeof source !== "string" || source.length > 500000 || source.indexOf("hbeCleanResponse") < 0) return finish({});
      new Function("$request","$response","$prefs","$notify","$done",source)(req,res,prefs,notify,complete);
      if (!finished) finish({});
    } catch(e) { finish({}); }
  }
  try {
    var cacheKey = "HBE.Loon.upstream.v1";
    var cached = JSON.parse($persistentStore.read(cacheKey) || "null");
    if (cached && Date.now()-cached.time < 86400000 && typeof cached.source === "string") return run(cached.source);
  } catch(e) {}
  $httpClient.get(url,function(err,resp,body) {
    if (err || !resp || Number(resp.status) !== 200 || typeof body !== "string" || body.length > 500000 || body.indexOf("hbeCleanResponse") < 0) return finish({});
    try { $persistentStore.write(JSON.stringify({time:Date.now(),source:body}),"HBE.Loon.upstream.v1"); } catch(e) {}
    run(body);
  });
}());
