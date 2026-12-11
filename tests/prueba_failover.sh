#!/bin/bash

set -e

consultar() {
    docker compose exec -T "$1" mongosh --quiet --eval "$2"
}

estado() {
    consultar "$1" 'printjson(rs.status().members.map(m => ({
        servidor: m.name,
        estado: m.stateStr
    })))'
}

echo "=== ESTADO INICIAL ==="
estado mongo1

if [ "$(consultar mongo1 'print(db.hello().isWritablePrimary)')" != "true" ] ||
   [ "$(consultar mongo2 'print(db.hello().secondary)')" != "true" ] ||
   [ "$(consultar mongo3 'print(db.hello().secondary)')" != "true" ]; then
    echo "Los servidores no tienen los roles iniciales esperados."
    exit 1
fi

echo ""
echo "=== CAIDA DEL PRIMARIO ==="
echo "Apagando servidor de Aguascalientes..."

SECONDS=0
docker compose stop mongo1

nuevo_primario=""

while [ "$SECONDS" -lt 60 ]; do
    for nodo in mongo2 mongo3; do
        if [ "$(consultar "$nodo" \
            'print(db.hello().isWritablePrimary)' 2>/dev/null)" = "true" ]; then
            nuevo_primario="$nodo"
            break 2
        fi
    done

    sleep 1
done

tiempo=$SECONDS

if [ -z "$nuevo_primario" ]; then
    echo "No se detectó un nuevo primario."
    docker compose start mongo1
    exit 1
fi

echo ""
echo "=== RESULTADO DE LA ELECCION ==="
echo "Nuevo primario: $nuevo_primario"
echo "Tiempo de deteccion: $tiempo segundos"

estado "$nuevo_primario"

echo ""
echo "=== REINCORPORACION DE AGUASCALIENTES ==="

docker compose start mongo1

SECONDS=0

while [ "$SECONDS" -lt 60 ]; do
    rol=$(consultar mongo1 '
        const h = db.hello();
        print(h.secondary ? "SECONDARY" :
              h.isWritablePrimary ? "PRIMARY" : "PENDIENTE");
    ' 2>/dev/null) || rol="PENDIENTE"

    if [ "$rol" = "SECONDARY" ] || [ "$rol" = "PRIMARY" ]; then
        echo "Aguascalientes regreso como: $rol"

        echo ""
        echo "=== ESTADO FINAL ==="
        estado mongo1
        exit 0
    fi

    sleep 1
done

echo "No se pudo confirmar la reincorporacion."
exit 1