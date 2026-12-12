// III.2 – Guarda recetas en el PRIMARIO.
// Uso: docker exec -it fb-rs1 mongosh "mongodb://fb-rs1,fb-rs2,fb-rs3/?replicaSet=rsFarma" /scripts/02_insertar_recetas.js
// (la cadena con replicaSet hace que mongosh se conecte siempre al primario)

db = db.getSiblingDB("farmabajio");
print("Conectado al primario: " + db.hello().primary);

const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const recetas = [];
for (let i = 1; i <= 5; i++) {
  recetas.push({
    folio: "RS-" + String(i).padStart(4, "0"),
    paciente: { _id: ObjectId(), nombre: "Paciente réplica " + i },
    medico: { _id: ObjectId(), nombre: "Dra. Laura Medina", cedula: "87654321" },
    fecha: new Date(),
    sucursal: { nombre: sucursales[i % 3] },
    medicamentos: [{ nombre: "Paracetamol", presentacion: "Tabletas 500 mg", dosis: "1 cada 8 horas por 3 días", cantidad: 1 }]
  });
}

// w: "majority" -> el primario confirma hasta que la mayoría (2 de 3) ya tiene la copia
const r = db.recetas.insertMany(recetas, { writeConcern: { w: "majority" } });
print(`Insertadas ${Object.keys(r.insertedIds).length} recetas en el primario.`);
print("Total de recetas en el primario: " + db.recetas.countDocuments());
