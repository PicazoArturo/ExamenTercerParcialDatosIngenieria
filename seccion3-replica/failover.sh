#!/usr/bin/env bash
# III.3 – Apaga el primario, mide cuánto tarda otro servidor en tomar su lugar
#          y después lo vuelve a encender para ver con qué rol regresa.
# Uso: ./failover.sh         -> apagado normal (docker stop)
#      ./failover.sh kill    -> falla repentina (docker kill, como si se fuera la luz)

MODO=${1:-stop}

NODOS=(fb-rs1 fb-rs2 fb-rs3)
ahora() { python3 -c 'import time; print(f"{time.time():.3f}")'; }

primario() {
  for n in "${NODOS[@]}"; do
    [ "$n" = "$1" ] && continue   # saltar el nodo apagado
    r=$(docker exec "$n" mongosh --quiet --eval 'db.hello().isWritablePrimary' 2>/dev/null)
    [ "$r" = "true" ] && { echo "$n"; return; }
  done
}

ANTERIOR=$(primario)
[ -z "$ANTERIOR" ] && { echo "No hay primario. ¿Iniciaste el replica set?"; exit 1; }
VIVO=$(for n in "${NODOS[@]}"; do [ "$n" != "$ANTERIOR" ] && echo "$n" && break; done)

echo "Primario actual: $ANTERIOR"
echo ">> Apagando $ANTERIOR con docker $MODO ($(date '+%H:%M:%S'))"
T0=$(ahora)
docker "$MODO" "$ANTERIOR" > /dev/null &   # en segundo plano: medimos la elección, no el apagado

NUEVO=""
while [ -z "$NUEVO" ]; do sleep 0.5; NUEVO=$(primario "$ANTERIOR"); done
T1=$(ahora)

echo ">> Nuevo primario: $NUEVO ($(date '+%H:%M:%S'))"
python3 -c "print(f'>> Tiempo hasta tener nuevo primario: {$T1 - $T0:.1f} segundos ')"
wait   # esperar a que el contenedor termine de apagarse
echo ">> $ANTERIOR ya está apagado."
docker exec "$VIVO" mongosh --quiet /scripts/estado.js

read -r -p $'\nToma tu captura. Presiona Enter para volver a encender '"$ANTERIOR"'... '
docker start "$ANTERIOR" > /dev/null
echo ">> $ANTERIOR encendido. Esperando a que se sincronice..."
until [ "$(docker exec "$ANTERIOR" mongosh --quiet --eval 'db.hello().secondary || db.hello().isWritablePrimary' 2>/dev/null)" = "true" ]; do sleep 1; done
sleep 2
docker exec "$ANTERIOR" mongosh --quiet /scripts/estado.js
