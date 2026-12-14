// Intenta guardar una receta completa y tres incompletas
db = db.getSiblingDB("farmabajio");

// Resume en una línea por regla lo que MongoDB reporta en errInfo
function motivos(detalle) {
  const out = [];
  (function recorrer(x, ruta) {
    if (Array.isArray(x)) return x.forEach(y => recorrer(y, ruta));
    if (!x || typeof x !== "object") return;
    if (x.propertyName) ruta = ruta + x.propertyName + " -> ";
    if (x.missingProperties) out.push(ruta + "missingProperties: [" + x.missingProperties.join(", ") + "]");
    if (x.operatorName === "minItems") out.push(ruta + "minItems: " + x.specifiedAs.minItems + ", numberOfItems: " + x.numberOfItems);
    for (const k in x) if (typeof x[k] === "object") recorrer(x[k], ruta);
  })(detalle, "");
  return out;
}

function intentar(titulo, doc) {
  print("\n=== " + titulo + " ===");
  try {
    const r = db.recetas.insertOne(doc);
    print("ACEPTADA  _id: " + r.insertedId);
  } catch (e) {
    print("RECHAZADA (" + e.message + ")");
    if (e.errInfo) motivos(e.errInfo.details).forEach(m => print("   motivo: " + m));
  }
}

const paciente = { paciente_id: "P00001", nombre: "Juan Pérez López" };
const medico = { cedula: "CED-1001", nombre: "Dra. Laura Méndez" };
const meds = [{ medicamento_id: "MED-001", nombre: "Amoxicilina 500 mg", dosis: "1 cápsula cada 8 h" }];

intentar("1) Receta completa", {
  folio: "R-PRUEBA-1", paciente, medico, fecha: new Date(), sucursal: "Aguascalientes", medicamentos: meds });
intentar("2) Receta SIN paciente", {
  folio: "R-PRUEBA-2", medico, fecha: new Date(), sucursal: "Zacatecas", medicamentos: meds });
intentar("3) Receta con lista de medicamentos VACÍA", {
  folio: "R-PRUEBA-3", paciente, medico, fecha: new Date(), sucursal: "Jalisco", medicamentos: [] });
intentar("4) Receta SIN el campo medicamentos", {
  folio: "R-PRUEBA-4", paciente, medico, fecha: new Date(), sucursal: "Jalisco" });

print("\nRecetas guardadas en la colección: " + db.recetas.countDocuments());
