// Se ejecuta una sola vez: une los tres servidores en el replica set rsFarma
const r = rs.initiate({
  _id: "rsFarma",
  members: [
    { _id: 0, host: "mongo1:27017" },
    { _id: 1, host: "mongo2:27017" },
    { _id: 2, host: "mongo3:27017" }
  ]
});
printjson(r);
