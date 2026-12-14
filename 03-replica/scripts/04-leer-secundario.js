// Lee directamente desde un servidor secundario
db = db.getSiblingDB("farmabajio");
const h = db.hello();
print("Leyendo desde: " + h.me + "   ¿es secundario? " + h.secondary);
print("Recetas en este servidor: " + db.recetas.countDocuments());
db.recetas.find({}, { _id: 0, folio: 1, "paciente.nombre": 1, sucursal: 1 }).sort({ folio: 1 }).forEach(d => printjson(d));
