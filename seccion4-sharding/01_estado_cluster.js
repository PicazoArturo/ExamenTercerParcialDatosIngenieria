// IV.1 – Muestra los shards que reconoce el clúster.
// Uso: mongosh --port 27040 01_estado_cluster.js

const shards = db.adminCommand({ listShards: 1 }).shards;
print(`\nShards registrados en el clúster: ${shards.length}`);
console.table(shards.map(s => ({ shard: s._id, servidor: s.host, estado: s.state === 1 ? "activo" : s.state })));

const cfg = db.adminCommand({ getShardMap: 1 }).map.config;
print("Servidor de configuración: " + cfg);
print("Conectado a: " + db.getMongo().getURI().split("?")[0] + "  -> " + (db.hello().msg === "isdbgrid" ? "es el router mongos" : "NO es un mongos"));
