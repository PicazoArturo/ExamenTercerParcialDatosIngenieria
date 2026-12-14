// Busca las recetas de un paciente (de la más reciente a la más antigua) y muestra cómo trabajó MongoDB
db = db.getSiblingDB("farmabajio");
const filtro = { "paciente.paciente_id": "P00042" };
const orden = { fecha: -1 };
const exp = db.recetas.find(filtro).sort(orden).explain("executionStats");
const wp = exp.queryPlanner.winningPlan;
const plan = wp.queryPlan || wp;
const etapas = (p) => p.stage + (p.indexName ? "(" + p.indexName + ")" : "") + (p.inputStage ? " <- " + etapas(p.inputStage) : "");
const s = exp.executionStats;
print("Consulta: db.recetas.find(" + JSON.stringify(filtro) + ").sort(" + JSON.stringify(orden) + ")");
print("Índices de la colección: " + db.recetas.getIndexes().map(i => i.name).join(", "));
print("Plan ganador ............ " + etapas(plan));
print("Recetas encontradas ..... " + s.nReturned);
print("Llaves de índice leídas . " + s.totalKeysExamined);
print("Documentos revisados .... " + s.totalDocsExamined);
print("Tiempo (ms) ............. " + s.executionTimeMillis);
print("\nRecetas del paciente:");
db.recetas.find(filtro, { _id: 0, folio: 1, fecha: 1, sucursal: 1 }).sort(orden).forEach(r =>
  print("  " + r.folio + "  " + r.fecha.toISOString().slice(0, 10) + "  " + r.sucursal));
