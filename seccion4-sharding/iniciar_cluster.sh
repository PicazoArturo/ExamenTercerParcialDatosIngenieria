#!/usr/bin/env bash
# IV.1 – Inicia los replica sets del config server y de los dos shards,
#        y registra los shards en el mongos.
# Uso: ./iniciar_cluster.sh   (después de docker compose up -d)
set -e

iniciar_rs() {   # contenedor  nombreRS  esConfig
  echo ">> Iniciando replica set $2 en $1"
  docker exec "$1" mongosh --quiet --eval "
    try { rs.initiate({ _id: '$2', configsvr: $3, members: [{ _id: 0, host: '$1:27017' }] }) }
    catch (e) { print('   ya estaba iniciado') }
    while (!db.hello().isWritablePrimary) sleep(500);
    print('   $2 listo, primario: ' + db.hello().me);"
}

iniciar_rs fb-cfg    cfgRS    true
iniciar_rs fb-shard1 shard1RS false
iniciar_rs fb-shard2 shard2RS false

echo ">> Esperando al mongos..."
until docker exec fb-mongos mongosh --quiet --eval 'db.adminCommand({ping:1}).ok' >/dev/null 2>&1; do sleep 1; done

echo ">> Registrando los shards en el clúster"
docker exec fb-mongos mongosh --quiet --eval '
  for (const s of ["shard1RS/fb-shard1:27017", "shard2RS/fb-shard2:27017"])
    print("   agregado: " + sh.addShard(s).shardAdded);'

docker exec fb-mongos mongosh --quiet /scripts/01_estado_cluster.js
