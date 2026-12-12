// II.3 – Genera datos de prueba: 2,000 pacientes, 60 médicos y 10,000 recetas.
// Uso: mongosh --port 27030 03_cargar_recetas.js

db = db.getSiblingDB("farmabajio");

const TOTAL_RECETAS = 10000;
const TOTAL_PACIENTES = 2000;
const TOTAL_MEDICOS = 60;

const nombres   = ["María", "José", "Juan", "Guadalupe", "Luis", "Ana", "Carlos", "Sofía", "Miguel", "Fernanda", "Jorge", "Valeria", "Ricardo", "Daniela", "Arturo", "Paola"];
const apellidos = ["López", "García", "Hernández", "Martínez", "Pérez", "Sánchez", "Ramírez", "Torres", "Flores", "Rivera", "Gómez", "Díaz", "Reyes", "Cruz", "Morales", "Ortiz"];
const especialidades = ["Medicina general", "Pediatría", "Cardiología", "Ginecología", "Dermatología", "Medicina interna"];
const catalogo = [
  { nombre: "Paracetamol",  presentacion: "Tabletas 500 mg",  dosis: "1 cada 8 horas por 3 días" },
  { nombre: "Ibuprofeno",   presentacion: "Tabletas 400 mg",  dosis: "1 cada 12 horas por 5 días" },
  { nombre: "Amoxicilina",  presentacion: "Cápsulas 500 mg",  dosis: "1 cada 8 horas por 7 días" },
  { nombre: "Omeprazol",    presentacion: "Cápsulas 20 mg",   dosis: "1 en ayunas por 14 días" },
  { nombre: "Metformina",   presentacion: "Tabletas 850 mg",  dosis: "1 con cada comida" },
  { nombre: "Losartán",     presentacion: "Tabletas 50 mg",   dosis: "1 diaria" },
  { nombre: "Loratadina",   presentacion: "Tabletas 10 mg",   dosis: "1 diaria por 10 días" },
  { nombre: "Salbutamol",   presentacion: "Inhalador 100 mcg", dosis: "2 disparos cada 6 horas" },
  { nombre: "Azitromicina", presentacion: "Tabletas 500 mg",  dosis: "1 diaria por 3 días" },
  { nombre: "Naproxeno",    presentacion: "Tabletas 250 mg",  dosis: "1 cada 12 horas por 5 días" }
];
const sucursales = db.sucursales.find({}, { nombre: 1 }).toArray();

const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];
const nombreCompleto = () => `${azar(nombres)} ${azar(apellidos)} ${azar(apellidos)}`;

// Pacientes
const pacientes = [];
for (let i = 0; i < TOTAL_PACIENTES; i++) {
  pacientes.push({
    _id: ObjectId(),
    nombre: nombreCompleto(),
    curp: "CURP" + String(i).padStart(14, "0"),
    fechaNacimiento: new Date(1950 + Math.floor(Math.random() * 70), Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)),
    telefono: "449" + String(1000000 + i),
    alergias: Math.random() < 0.2 ? [azar(["Penicilina", "Sulfas", "Aspirina"])] : []
  });
}
db.pacientes.insertMany(pacientes);

// Médicos
const medicos = [];
for (let i = 0; i < TOTAL_MEDICOS; i++) {
  medicos.push({
    _id: ObjectId(),
    nombre: "Dr(a). " + nombreCompleto(),
    cedula: String(10000000 + i),
    especialidad: azar(especialidades)
  });
}
db.medicos.insertMany(medicos);

// Recetas en lotes de 1,000
const inicio = new Date();
let lote = [];
for (let i = 1; i <= TOTAL_RECETAS; i++) {
  const p = azar(pacientes), m = azar(medicos), s = azar(sucursales);
  const cuantos = 1 + Math.floor(Math.random() * 3);
  const elegidos = [...catalogo].sort(() => Math.random() - 0.5).slice(0, cuantos);
  lote.push({
    folio: "R-" + String(i).padStart(6, "0"),
    paciente: { _id: p._id, nombre: p.nombre },
    medico:   { _id: m._id, nombre: m.nombre, cedula: m.cedula },
    fecha:    new Date(2026, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)),
    sucursal: { _id: s._id, nombre: s.nombre },
    medicamentos: elegidos.map(med => ({ ...med, cantidad: NumberInt(1 + Math.floor(Math.random() * 3)) }))
  });
  if (lote.length === 1000) { db.recetas.insertMany(lote); lote = []; }
}
if (lote.length) db.recetas.insertMany(lote);

print(`Pacientes:  ${db.pacientes.countDocuments()}`);
print(`Médicos:    ${db.medicos.countDocuments()}`);
print(`Sucursales: ${db.sucursales.countDocuments()}`);
print(`Recetas:    ${db.recetas.countDocuments()}  (cargadas en ${(new Date() - inicio) / 1000} s)`);
print("\nEjemplo de receta guardada:");
printjson(db.recetas.findOne());
