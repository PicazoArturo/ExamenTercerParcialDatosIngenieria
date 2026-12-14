# Examen FarmaBajío: MongoDB con Docker

Evidencia del examen del 3er parcial de Ingeniería de Datos. Cada carpeta es independiente: se levanta, se prueba y se apaga antes de pasar a la siguiente.

Requisitos: Docker Desktop. No hace falta instalar MongoDB: todos los comandos usan el `mongosh` que trae la imagen `mongo:7`.

| Carpeta | Qué monta | Puerto en tu Mac |
|---|---|---|
| `02-recetas` | 1 servidor con la colección `recetas` validada | 27030 |
| `03-replica` | Replica set `rsFarma` de 3 servidores | 27031, 27032, 27033 |
| `04-sharding` | Config server + 2 shards + mongos | 27040 (mongos) |

## 02-recetas: validación e índice

```bash
cd 02-recetas && docker compose up -d
docker exec fb-recetas mongosh --quiet /scripts/01-crear-coleccion.js   # colección con $jsonSchema
docker exec fb-recetas mongosh --quiet /scripts/02-probar-validacion.js # recetas incompletas rechazadas
docker exec fb-recetas mongosh --quiet /scripts/03-cargar-datos.js      # 10,000 recetas
docker exec fb-recetas mongosh --quiet /scripts/04-buscar-paciente.js   # búsqueda sin índice (COLLSCAN)
docker exec fb-recetas mongosh --quiet /scripts/05-crear-indice.js      # índice por paciente
docker exec fb-recetas mongosh --quiet /scripts/04-buscar-paciente.js   # búsqueda con índice (IXSCAN)
docker compose down -v
```

## 03-replica: replica set y failover

```bash
cd 03-replica && docker compose up -d
docker exec fb-mongo1 mongosh --quiet /scripts/01-iniciar-replica.js
docker exec fb-mongo1 mongosh --quiet /scripts/02-estado.js             # quién es PRIMARY y quién SECONDARY
docker exec fb-mongo1 mongosh --quiet "mongodb://mongo1,mongo2,mongo3/?replicaSet=rsFarma" /scripts/03-insertar-recetas.js
docker exec fb-mongoX mongosh --quiet "mongodb://localhost:27017/?directConnection=true&readPreference=secondaryPreferred" /scripts/04-leer-secundario.js
./failover.sh          # apaga el primario y mide el tiempo de elección (./failover.sh kill simula una caída)
docker start fb-mongoX # vuelve a encender el que se apagó; regresa como SECONDARY
docker compose down -v
```

`fb-mongoX` es un contenedor que esté como SECONDARY o el que se apagó, según el paso.

## 04-sharding: ventas repartidas por folio hasheado

```bash
cd 04-sharding && docker compose up -d
./iniciar-cluster.sh                                          # inicia config y shards, y los registra en el mongos
docker exec fb-mongos mongosh --quiet /scripts/02-ventas.js     # 50,000 ventas con shard key { folio: "hashed" }
docker exec fb-mongos mongosh --quiet /scripts/03-consultas.js  # folio = 1 shard; sucursal = 2 shards
docker compose down -v
```
