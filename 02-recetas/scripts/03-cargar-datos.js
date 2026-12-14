// Genera catálogos y 10,000 recetas de prueba
db = db.getSiblingDB("farmabajio");
const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"];
const nombres = ["Ana", "Luis", "María", "José", "Sofía", "Carlos", "Fernanda", "Miguel", "Valeria", "Jorge"];
const apellidos = ["García", "López", "Martínez", "Hernández", "Pérez", "Ramírez", "Torres", "Flores", "Ruiz", "Díaz"];
const meds = [
  ["MED-001", "Amoxicilina 500 mg", "1 cápsula cada 8 h por 7 días"],
  ["MED-002", "Paracetamol 500 mg", "1 tableta cada 6 h si hay fiebre"],
  ["MED-003", "Ibuprofeno 400 mg", "1 tableta cada 8 h por 5 días"],
  ["MED-004", "Omeprazol 20 mg", "1 cápsula en ayunas por 14 días"],
  ["MED-005", "Losartán 50 mg", "1 tableta cada 24 h"],
  ["MED-006", "Metformina 850 mg", "1 tableta con cada comida"],
  ["MED-007", "Loratadina 10 mg", "1 tableta cada 24 h por 10 días"],
  ["MED-008", "Salbutamol inhalador", "2 disparos cada 6 h si hay falta de aire"]
];
const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pad = (n, w) => String(n).padStart(w, "0");

// Colecciones aparte: datos completos que cambian o se comparten entre recetas
db.pacientes.drop(); db.medicos.drop(); db.medicamentos.drop();
const pacientes = [];
for (let i = 1; i <= 2000; i++) {
  pacientes.push({ _id: "P" + pad(i, 5), nombre: azar(nombres) + " " + azar(apellidos) + " " + azar(apellidos),
    telefono: "449" + pad(Math.floor(Math.random() * 1e7), 7), alergias: Math.random() < 0.2 ? ["Penicilina"] : [] });
}
db.pacientes.insertMany(pacientes);
const medicos = [];
for (let i = 1; i <= 50; i++) {
  medicos.push({ _id: "CED-" + (1000 + i), nombre: "Dr(a). " + azar(nombres) + " " + azar(apellidos),
    especialidad: azar(["General", "Pediatría", "Medicina interna", "Neumología"]) });
}
db.medicos.insertMany(medicos);
db.medicamentos.insertMany(meds.map(m => ({ _id: m[0], nombre: m[1], requiere_receta: true })));

// 10,000 recetas en lotes de 1,000
let total = 0;
const inicio = Date.now();
for (let lote = 0; lote < 10; lote++) {
  const docs = [];
  for (let j = 0; j < 1000; j++) {
    const n = lote * 1000 + j + 1;
    const p = azar(pacientes), m = azar(medicos);
    const cuantos = 1 + Math.floor(Math.random() * 3);
    const items = [];
    for (let k = 0; k < cuantos; k++) {
      const med = azar(meds);
      items.push({ medicamento_id: med[0], nombre: med[1], dosis: med[2] });
    }
    docs.push({
      folio: "R-" + pad(n, 6),
      paciente: { paciente_id: p._id, nombre: p.nombre },
      medico: { cedula: m._id, nombre: m.nombre },
      fecha: new Date(2026, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)),
      sucursal: azar(sucursales),
      medicamentos: items
    });
  }
  db.recetas.insertMany(docs);
  total += docs.length;
}
print("Recetas insertadas por el script: " + total + " (en " + (Date.now() - inicio) + " ms, lotes de 1,000)");
print("Total en la colección recetas: " + db.recetas.countDocuments());
print("Pacientes: " + db.pacientes.countDocuments() + " | Médicos: " + db.medicos.countDocuments() + " | Medicamentos: " + db.medicamentos.countDocuments());
