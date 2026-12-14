// Compara a cuántos shards va MongoDB en una búsqueda por folio y en una por sucursal
db = db.getSiblingDB("farmabajio");
function analizar(titulo, filtro) {
  const exp = db.ventas.find(filtro).explain("executionStats");
  const wp = exp.queryPlanner.winningPlan;
  const shards = wp.shards.map(s => s.shardName);
  print("\n=== " + titulo + " ===");
  print("Consulta ........... db.ventas.find(" + JSON.stringify(filtro) + ")");
  print("Etapa del mongos ... " + wp.stage);
  print("Shards consultados . " + shards.length + "  -> " + shards.join(", "));
  print("Ventas encontradas . " + exp.executionStats.nReturned);
  print("Tiempo (ms) ........ " + exp.executionStats.executionTimeMillis);
  exp.executionStats.executionStages.shards.forEach(s =>
    print("   " + s.shardName + ": revisó " + s.totalDocsExamined + " documentos, devolvió " + s.nReturned));
}
analizar("1) Una venta por su folio", { folio: 12345 });
analizar("2) Todas las ventas de una sucursal", { sucursal: "Zacatecas" });
