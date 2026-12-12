// IV.2 – Crea la colección ventas repartida por hash del folio y carga 50,000 ventas.
// Uso: mongosh --port 27040 02_cargar_ventas.js

const TOTAL = 50000;
db = db.getSiblingDB("farmabajio");

db.ventas.drop();
sh.enableSharding("farmabajio");
sh.shardCollection("farmabajio.ventas", { folio: "hashed" });
print('Colección farmabajio.ventas con shard key { folio: "hashed" }\n');

const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const nombres = ["María", "José", "Juan", "Guadalupe", "Luis", "Ana", "Carlos", "Sofía", "Miguel", "Fernanda"];
const apellidos = ["López", "García", "Hernández", "Martínez", "Pérez", "Sánchez", "Ramírez", "Torres"];
const azar = (a) => a[Math.floor(Math.random() * a.length)];

const inicio = new Date();
let lote = [];
for (let folio = 1; folio <= TOTAL; folio++) {
  lote.push({
    folio,                                    // va en aumento: 1, 2, 3...
    sucursal: azar(sucursales),
    fecha: new Date(2026, 0, 1 + Math.floor(Math.random() * 365), Math.floor(Math.random() * 14) + 8),
    cliente: `${azar(nombres)} ${azar(apellidos)}`,
    total: Math.round((50 + Math.random() * 1950) * 100) / 100
  });
  if (lote.length === 5000) { db.ventas.insertMany(lote, { ordered: false }); lote = []; }
}
if (lote.length) db.ventas.insertMany(lote, { ordered: false });

print(`Ventas cargadas: ${db.ventas.countDocuments()}  (en ${(new Date() - inicio) / 1000} s)\n`);

// Cuántos documentos quedaron físicamente en cada shard
const porShard = db.ventas.aggregate([{ $collStats: { count: {} } }]).toArray();
console.table(porShard.map(s => ({
  shard: s.shard,
  ventas: s.count,
  porcentaje: (s.count * 100 / TOTAL).toFixed(1) + " %"
})));

print("Detalle de MongoDB:");
printjson(db.ventas.getShardDistribution());
