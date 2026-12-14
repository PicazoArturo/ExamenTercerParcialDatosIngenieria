#!/usr/bin/env bash
# Apaga el primario actual y mide cuánto tarda el replica set en elegir uno nuevo.
# Uso: ./failover.sh        -> apagado ordenado (docker stop)
#      ./failover.sh kill   -> caída repentina (docker kill), simula que el servidor se "muere"
set -uo pipefail
MODO="${1:-stop}"
ahora() { python3 -c 'import time; print(time.time())'; }

PRIMARIO=""
for c in fb-mongo1 fb-mongo2 fb-mongo3; do
  PRIMARIO=$(docker exec "$c" mongosh --quiet --eval 'db.hello().primary || ""' 2>/dev/null) && [[ -n "$PRIMARIO" ]] && break
done
CONT_PRIMARIO="fb-${PRIMARIO%%:*}"
for c in fb-mongo1 fb-mongo2 fb-mongo3; do
  [[ "$c" != "$CONT_PRIMARIO" ]] && OBSERVADOR="$c" && break
done

echo "Primario actual ..: $PRIMARIO  (contenedor $CONT_PRIMARIO)"
echo "Observando desde .: $OBSERVADOR"
echo "[$(date +%H:%M:%S)] docker $MODO $CONT_PRIMARIO"
INICIO=$(ahora)
docker "$MODO" "$CONT_PRIMARIO" > /dev/null &

while true; do
  NUEVO=$(docker exec "$OBSERVADOR" mongosh --quiet --eval 'db.hello().primary || ""' 2>/dev/null || true)
  if [[ -n "$NUEVO" && "$NUEVO" != "$PRIMARIO" ]]; then break; fi
  sleep 0.5
done
FIN=$(ahora)
echo "[$(date +%H:%M:%S)] Nuevo primario: $NUEVO"
python3 -c "print(f'Tiempo sin primario: {$FIN - $INICIO:.1f} segundos')"
wait
echo "$CONT_PRIMARIO quedó apagado."
