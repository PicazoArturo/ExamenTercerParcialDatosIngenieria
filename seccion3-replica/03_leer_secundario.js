// III.2 – Comprueba que las recetas también están en un SECUNDARIO.
// Uso: docker exec -it fb-rs2 mongosh --quiet /scripts/03_leer_secundario.js
// (ejecutar en un nodo que sea SECONDARY; revisa antes con estado.js)

const yo = db.hello();
print(`Servidor: ${yo.me}   ¿Es primario?: ${yo.isWritablePrimary}   ¿Es secundario?: ${yo.secondary}`);

// Por defecto un secundario no acepta lecturas; se permite explícitamente
db.getMongo().setReadPref("secondaryPreferred");
db = db.getSiblingDB("farmabajio");

print("Recetas encontradas en este secundario: " + db.recetas.countDocuments());
console.table(db.recetas.find({}, { _id: 0, folio: 1, "paciente.nombre": 1, "sucursal.nombre": 1 }).toArray()
  .map(r => ({ folio: r.folio, paciente: r.paciente.nombre, sucursal: r.sucursal.nombre })));
