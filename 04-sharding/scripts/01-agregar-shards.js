// Se ejecuta en el mongos: registra los dos shards y muestra que el clúster los reconoce
sh.addShard("rsShard1/shard1:27017");
sh.addShard("rsShard2/shard2:27017");
const r = db.adminCommand({ listShards: 1 });
print("Shards registrados en el clúster: " + r.shards.length);
r.shards.forEach(s => print("  " + s._id.padEnd(10) + s.host + "   state=" + s.state));
