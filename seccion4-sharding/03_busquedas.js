// IV.3 – Compara a cuántos shards va MongoDB en dos búsquedas.
// Uso: mongosh --port 27040 03_busquedas.js

db = db.getSiblingDB("farmabajio");

function analizar(titulo, filtro) {
  const exp = db.ventas.find(filtro).explain("executionStats");
  const stages = exp.executionStats.executionStages;
  print(`\n=== ${titulo} ===`);
  print("Filtro: " + JSON.stringify(filtro));
  print("Tipo de consulta en el mongos: " + exp.queryPlanner.winningPlan.stage);
  print(`Shards consultados: ${stages.shards.length} de 2`);
  console.table(stages.shards.map(s => ({
    shard: s.shardName,
    "ventas devueltas": s.nReturned,
    "documentos revisados": s.totalDocsExamined,
    plan: s.executionStages.stage === "SHARDING_FILTER" ? s.executionStages.inputStage.stage : s.executionStages.stage
  })));
  print("Total devuelto: " + exp.executionStats.nReturned);
}

analizar("Búsqueda 1: una venta por su folio", { folio: 12345 });
analizar("Búsqueda 2: todas las ventas de una sucursal", { sucursal: "Zacatecas" });
