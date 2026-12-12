// II.2 – Demuestra que la validación funciona.
// Uso: mongosh --port 27030 02_probar_validacion.js

db = db.getSiblingDB("farmabajio");

const paciente = { _id: ObjectId(), nombre: "María López Ruiz" };
const medico   = { _id: ObjectId(), nombre: "Dr. Juan Pérez Soto", cedula: "12345678" };
const sucursal = { _id: "AGS", nombre: "Aguascalientes" };
const meds     = [{ nombre: "Amoxicilina", presentacion: "Cápsulas 500 mg", dosis: "1 cada 8 horas por 7 días", cantidad: NumberInt(21) }];

function intentar(titulo, receta) {
  print("\n=== " + titulo + " ===");
  try {
    const r = db.recetas.insertOne(receta);
    print("ACEPTADA. _id: " + r.insertedId);
  } catch (e) {
    print("RECHAZADA: " + e.errmsg);
    // Detalle de qué regla falló
    if (e.errInfo) printjson(e.errInfo.details.schemaRulesNotSatisfied);
  }
}

intentar("1) Receta completa", {
  folio: "R-PRUEBA-1", paciente, medico, fecha: new Date(), sucursal, medicamentos: meds
});

intentar("2) Receta SIN paciente", {
  folio: "R-PRUEBA-2", medico, fecha: new Date(), sucursal, medicamentos: meds
});

intentar("3) Receta SIN medicamentos", {
  folio: "R-PRUEBA-3", paciente, medico, fecha: new Date(), sucursal
});

intentar("4) Receta con lista de medicamentos VACÍA", {
  folio: "R-PRUEBA-4", paciente, medico, fecha: new Date(), sucursal, medicamentos: []
});

print("\nRecetas guardadas: " + db.recetas.countDocuments());
db.recetas.deleteMany({ folio: /^R-PRUEBA/ });  // limpiar la prueba
