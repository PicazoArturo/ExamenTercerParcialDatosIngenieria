// II.3 – Búsqueda de las recetas de un paciente ANTES y DESPUÉS del índice.
// Uso: mongosh --port 27030 04_indice_paciente.js

db = db.getSiblingDB("farmabajio");

// Se toma un paciente real de los datos cargados
const idPaciente = db.recetas.findOne().paciente._id;
const filtro = { "paciente._id": idPaciente };
print("Buscando recetas del paciente " + idPaciente + "\n");

function resumen(titulo) {
  const exp = db.recetas.find(filtro).explain("executionStats");
  const st = exp.executionStats;
  let etapa = exp.queryPlanner.winningPlan;
  const etapas = [];
  while (etapa) { etapas.push(etapa.stage + (etapa.indexName ? ` (${etapa.indexName})` : "")); etapa = etapa.inputStage; }
  print("=== " + titulo + " ===");
  print("Plan ganador:            " + etapas.join(" <- "));
  print("Recetas devueltas:       " + st.nReturned);
  print("Documentos revisados:    " + st.totalDocsExamined);
  print("Claves de índice leídas: " + st.totalKeysExamined);
  print("Tiempo (ms):             " + st.executionTimeMillis + "\n");
}

// Asegurar que no exista el índice para la medición "antes"
try { db.recetas.dropIndex("idx_paciente"); } catch (e) {}

resumen("ANTES del índice");

db.recetas.createIndex({ "paciente._id": 1, fecha: -1 }, { name: "idx_paciente" });
print("Índice creado: { 'paciente._id': 1, fecha: -1 }\n");

resumen("DESPUÉS del índice");

print("Índices de la colección recetas:");
printjson(db.recetas.getIndexes().map(i => ({ name: i.name, key: i.key })));
