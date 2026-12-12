// II.2 – Crea la base farmabajio y la colección recetas con validación.
// MongoDB rechaza cualquier receta sin paciente o sin medicamentos.
// Uso: mongosh --port 27030 01_crear_coleccion.js

db = db.getSiblingDB("farmabajio");

// Empezar limpio cada vez que se ejecute
db.recetas.drop();
db.pacientes.drop();
db.medicos.drop();
db.sucursales.drop();

db.createCollection("recetas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      title: "Receta médica de FarmaBajío",
      required: ["folio", "paciente", "medico", "fecha", "sucursal", "medicamentos"],
      properties: {
        folio: { bsonType: "string", description: "Folio de la receta, obligatorio" },
        paciente: {
          bsonType: "object",
          required: ["_id", "nombre"],
          description: "Paciente obligatorio: referencia + nombre",
          properties: {
            _id: { bsonType: "objectId" },
            nombre: { bsonType: "string" }
          }
        },
        medico: {
          bsonType: "object",
          required: ["_id", "nombre", "cedula"],
          properties: {
            _id: { bsonType: "objectId" },
            nombre: { bsonType: "string" },
            cedula: { bsonType: "string" }
          }
        },
        fecha: { bsonType: "date" },
        sucursal: {
          bsonType: "object",
          required: ["_id", "nombre"],
          properties: {
            _id: { bsonType: "string" },
            nombre: { enum: ["Aguascalientes", "Zacatecas", "Jalisco"] }
          }
        },
        medicamentos: {
          bsonType: "array",
          minItems: 1,
          description: "Al menos un medicamento con su dosis",
          items: {
            bsonType: "object",
            required: ["nombre", "dosis"],
            properties: {
              nombre: { bsonType: "string" },
              presentacion: { bsonType: "string" },
              dosis: { bsonType: "string" },
              cantidad: { bsonType: "int", minimum: 1 }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",   // valida todas las inserciones y actualizaciones
  validationAction: "error"    // si no cumple, la rechaza (no solo avisa)
});

// Colecciones referenciadas (datos completos que no se copian en cada receta)
db.createCollection("pacientes");
db.createCollection("medicos");
db.createCollection("sucursales");

db.sucursales.insertMany([
  { _id: "AGS", nombre: "Aguascalientes", direccion: "Av. Madero 120, Centro", telefono: "449-100-2000" },
  { _id: "ZAC", nombre: "Zacatecas",      direccion: "Av. Hidalgo 45, Centro",  telefono: "492-300-4000" },
  { _id: "JAL", nombre: "Jalisco",        direccion: "Av. Juárez 800, Guadalajara", telefono: "33-5000-6000" }
]);

print("Colecciones creadas en farmabajio:");
printjson(db.getCollectionNames().sort());
print("\nValidador de la colección recetas:");
printjson(db.getCollectionInfos({ name: "recetas" })[0].options.validator.$jsonSchema.required);
