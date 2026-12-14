// Inserta 5 recetas; la conexión con replicaSet=rsFarma siempre escribe en el primario
db = db.getSiblingDB("farmabajio");
print("Escribiendo en el PRIMARIO: " + db.hello().primary);
const docs = [];
for (let i = 1; i <= 5; i++) {
  docs.push({
    folio: "RS-" + String(i).padStart(4, "0"),
    paciente: { paciente_id: "P0000" + i, nombre: "Paciente réplica " + i },
    medico: { cedula: "CED-1001", nombre: "Dra. Laura Méndez" },
    fecha: new Date(),
    sucursal: ["Aguascalientes", "Zacatecas", "Jalisco"][i % 3],
    medicamentos: [{ medicamento_id: "MED-002", nombre: "Paracetamol 500 mg", dosis: "1 tableta cada 6 h" }]
  });
}
const r = db.recetas.insertMany(docs, { writeConcern: { w: "majority" } });
print("Recetas insertadas: " + Object.keys(r.insertedIds).length);
print("Total de recetas en el primario: " + db.recetas.countDocuments());
