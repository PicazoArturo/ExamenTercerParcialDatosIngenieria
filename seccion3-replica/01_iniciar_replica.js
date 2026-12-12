// III.1 – Inicia el replica set con los tres servidores y espera a que haya primario.
// Uso: docker exec -it fb-rs1 mongosh /scripts/01_iniciar_replica.js

try {
  rs.initiate({
    _id: "rsFarma",
    members: [
      { _id: 0, host: "fb-rs1:27017" },
      { _id: 1, host: "fb-rs2:27017" },
      { _id: 2, host: "fb-rs3:27017" }
    ]
  });
  print("Replica set rsFarma iniciado. Esperando elección del primario...");
} catch (e) {
  print("Aviso: " + e.message + " (probablemente ya estaba iniciado)");
}

while (!rs.status().members.some(m => m.stateStr === "PRIMARY")) sleep(1000);

load("/scripts/estado.js");
