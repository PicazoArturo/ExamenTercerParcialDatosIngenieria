db = db.getSiblingDB("farmabajio");
print("Índice creado: " + db.recetas.createIndex({ "paciente.paciente_id": 1, fecha: -1 }, { name: "idx_paciente_fecha" }));
printjson(db.recetas.getIndexes());
