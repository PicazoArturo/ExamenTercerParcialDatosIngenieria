// III.1 / III.3 – Muestra qué servidor es PRIMARY y cuáles son SECONDARY.
// Uso: docker exec -it fb-rs2 mongosh --quiet /scripts/estado.js   (cualquier nodo encendido)

const st = rs.status();
print(`\nReplica set: ${st.set}   (consultado desde ${db.hello().me})`);
console.table(st.members.map(m => ({
  servidor: m.name,
  estado: m.stateStr,
  salud: m.health === 1 ? "OK" : "CAÍDO",
  prioridad: rs.conf().members.find(c => c._id === m._id).priority,
  "primario desde": m.electionDate ? m.electionDate.toISOString() : ""
})));
