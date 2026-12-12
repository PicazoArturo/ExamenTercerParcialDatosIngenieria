# FarmaBajío – Examen Tercer Parcial (Ingeniería de Datos)

Base de datos `farmabajio` en MongoDB 7 montada con Docker: recetas con validación e índices, replica set de tres servidores y clúster con sharding.

## Requisitos

- Docker Desktop (con Docker Compose v2)
- `mongosh` en la computadora (`brew install mongosh`)

Todos los contenedores usan la imagen `mongo:7` y puertos **27030 en adelante**, así que no chocan con un Mongo local en 27017.

| Sección | Carpeta | Contenedores | Puerto(s) en tu equipo |
|---|---|---|---|
| II. Recetas | `seccion2-recetas/` | `fb-mongo` | 27030 |
| III. Replica set | `seccion3-replica/` | `fb-rs1`, `fb-rs2`, `fb-rs3` | 27031, 27032, 27033 |
| IV. Sharding | `seccion4-sharding/` | `fb-cfg`, `fb-shard1`, `fb-shard2`, `fb-mongos` | 27040 (mongos) |

---

## Sección II – Recetas médicas

```bash
cd seccion2-recetas
docker compose up -d
mongosh --port 27030 01_crear_coleccion.js     # crea farmabajio y la colección recetas con $jsonSchema
mongosh --port 27030 02_probar_validacion.js   # intenta guardar recetas incompletas -> rechazadas
mongosh --port 27030 03_cargar_recetas.js      # 2,000 pacientes, 60 médicos y 10,000 recetas
mongosh --port 27030 04_indice_paciente.js     # explain antes y después del índice { "paciente._id": 1, fecha: -1 }
```

**Diseño:** cada receta incrusta lo que siempre se lee junto con ella: los medicamentos con su dosis y una copia corta del paciente, el médico y la sucursal (id + nombre). Los datos completos (CURP, alergias, especialidad, dirección…) viven en las colecciones `pacientes`, `medicos` y `sucursales`.

## Sección III – Replica set `rsFarma`

```bash
cd seccion3-replica
docker compose up -d
docker exec -it fb-rs1 mongosh --quiet /scripts/01_iniciar_replica.js        # inicia el replica set y muestra PRIMARY / SECONDARY

# Guardar recetas en el primario
docker exec -it fb-rs1 mongosh --quiet "mongodb://fb-rs1,fb-rs2,fb-rs3/?replicaSet=rsFarma" /scripts/02_insertar_recetas.js

# Leerlas desde un secundario (usa uno que estado.js marque como SECONDARY)
docker exec -it fb-rs2 mongosh --quiet /scripts/03_leer_secundario.js

# Apagar el primario, medir la elección del nuevo y volver a encenderlo
./failover.sh          # apagado normal (docker stop)
./failover.sh kill     # falla repentina (docker kill)

# Ver el estado en cualquier momento (desde cualquier nodo encendido)
docker exec -it fb-rs2 mongosh --quiet /scripts/estado.js
```

## Sección IV – Clúster con sharding

```bash
cd seccion4-sharding
docker compose up -d
./iniciar_cluster.sh                          # inicia cfgRS, shard1RS y shard2RS, y registra los shards en el mongos
mongosh --port 27040 01_estado_cluster.js     # shards que reconoce el clúster
mongosh --port 27040 02_cargar_ventas.js      # ventas con shard key { folio: "hashed" } + 50,000 ventas y su reparto
mongosh --port 27040 03_busquedas.js          # búsqueda por folio (1 shard) vs. por sucursal (2 shards)
```

## Apagar y limpiar

En cada carpeta:

```bash
docker compose down -v    # -v borra también los datos
```
