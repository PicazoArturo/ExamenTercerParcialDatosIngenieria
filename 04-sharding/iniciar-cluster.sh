#!/usr/bin/env bash
# Inicializa el servidor de configuración y los dos shards (cada uno es un replica set de 1 nodo)
set -euo pipefail
echo ">> Servidor de configuración (rsConfig)"
docker exec fb-config mongosh --quiet --eval 'rs.initiate({_id:"rsConfig", configsvr:true, members:[{_id:0, host:"configsvr:27017"}]}).ok'
echo ">> Shard 1 (rsShard1)"
docker exec fb-shard1 mongosh --quiet --eval 'rs.initiate({_id:"rsShard1", members:[{_id:0, host:"shard1:27017"}]}).ok'
echo ">> Shard 2 (rsShard2)"
docker exec fb-shard2 mongosh --quiet --eval 'rs.initiate({_id:"rsShard2", members:[{_id:0, host:"shard2:27017"}]}).ok'
echo ">> Esperando a que cada uno elija su primario..."
sleep 15
echo ">> Registrando los shards en el mongos"
docker exec fb-mongos mongosh --quiet /scripts/01-agregar-shards.js
