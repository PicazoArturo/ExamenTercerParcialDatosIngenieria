// Crea la colección ventas repartida por hash del folio y carga 50,000 ventas
db = db.getSiblingDB("farmabajio");
db.ventas.drop();
sh.enableSharding("farmabajio");
sh.shardCollection("farmabajio.ventas", { folio: "hashed" });
print("Colección farmabajio.ventas fragmentada con shard key { folio: 'hashed' }");

const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
const TOTAL = 50000, LOTE = 5000;
const inicio = Date.now();
for (let desde = 1; desde <= TOTAL; desde += LOTE) {
  const docs = [];
  for (let folio = desde; folio < desde + LOTE; folio++) {
    docs.push({
      folio: folio,
      sucursal: azar(sucursales),
      fecha: new Date(2026, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28), 9 + Math.floor(Math.random() * 12)),
      cliente: "C" + String(1 + Math.floor(Math.random() * 5000)).padStart(5, "0"),
      total: Math.round((50 + Math.random() * 2950) * 100) / 100
    });
  }
  db.ventas.insertMany(docs, { ordered: false });
}
print("Ventas cargadas: " + db.ventas.countDocuments() + " (en " + (Date.now() - inicio) + " ms)");
print("Ejemplo de venta: " + JSON.stringify(db.ventas.findOne({ folio: 1 }, { _id: 0 })));

print("\nReparto por shard:");
const uuid = db.getSiblingDB("config").collections.findOne({ _id: "farmabajio.ventas" }).uuid;
db.ventas.aggregate([{ $collStats: { count: {} } }]).toArray()
  .sort((a, b) => a.shard.localeCompare(b.shard))
  .forEach(r => {
    const chunks = db.getSiblingDB("config").chunks.countDocuments({ uuid: uuid, shard: r.shard });
    print("  " + r.shard + ": " + r.count + " ventas (" + (r.count * 100 / TOTAL).toFixed(1) + " %), " + chunks + " chunks");
  });
