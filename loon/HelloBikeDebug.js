var log=$persistentStore.read("HBE.Loon.debug")||"No HelloBike diagnostics yet";
try {
  if(typeof $clipboard !== "undefined" && typeof $clipboard.set === "function") { $clipboard.set(log); $notification.post("HelloBike Debug","Copied", ""); }
  else { console.log(log); $notification.post("HelloBike Debug","Clipboard unavailable","Open script log to copy diagnostics"); }
} catch(e) { console.log(log); }
$done();