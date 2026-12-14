// Crea la colección recetas con validación: sin paciente o sin medicamentos se rechaza
db = db.getSiblingDB("farmabajio");
db.recetas.drop();
db.createCollection("recetas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["folio", "paciente", "medico", "fecha", "sucursal", "medicamentos"],
      properties: {
        folio: { bsonType: "string" },
        paciente: {
          bsonType: "object",
          required: ["paciente_id", "nombre"],
          properties: {
            paciente_id: { bsonType: "string" },
            nombre: { bsonType: "string" }
          }
        },
        medico: {
          bsonType: "object",
          required: ["cedula", "nombre"]
        },
        fecha: { bsonType: "date" },
        sucursal: { enum: ["Aguascalientes", "Zacatecas", "Jalisco"] },
        medicamentos: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["medicamento_id", "nombre", "dosis"],
            properties: {
              medicamento_id: { bsonType: "string" },
              nombre: { bsonType: "string" },
              dosis: { bsonType: "string" }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});
print("Colección creada. Reglas de validación:");
printjson(db.getCollectionInfos({ name: "recetas" })[0].options.validator.$jsonSchema.required);
