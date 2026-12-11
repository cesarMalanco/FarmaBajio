#!/bin/bash

set -e

compose() {
    docker compose -f sharding/compose.yaml "$@"
}

echo "=== INICIALIZACION DEL CONFIG SERVER ==="

compose exec -T configsvr mongosh --port 27019 --quiet --eval '
    rs.initiate({
        _id: "configRS",
        configsvr: true,
        members: [
            { _id: 0, host: "configsvr:27019" }
        ]
    })
'

echo "=== INICIALIZACION DEL SHARD 1 ==="

compose exec -T shard1 mongosh --port 27018 --quiet --eval '
    rs.initiate({
        _id: "shard1RS",
        members: [
            { _id: 0, host: "shard1:27018" }
        ]
    })
'

echo "=== INICIALIZACION DEL SHARD 2 ==="

compose exec -T shard2 mongosh --port 27018 --quiet --eval '
    rs.initiate({
        _id: "shard2RS",
        members: [
            { _id: 0, host: "shard2:27018" }
        ]
    })
'

echo "=== VERIFICACION DE LOS REPLICA SETS ==="

esperar_primario() {
    for intento in {1..30}; do
        if [ "$(compose exec -T "$1" mongosh \
            --port "$2" --quiet --eval \
            'print(db.hello().isWritablePrimary)' \
            2>/dev/null)" = "true" ]; then
            echo "$1 listo"
            return 0
        fi
        sleep 1
    done

    echo "Error: $1 no esta disponible"
    return 1
}

esperar_primario configsvr 27019
esperar_primario shard1 27018
esperar_primario shard2 27018

echo "=== INICIO DE MONGOS ==="

compose up -d mongos

echo "=== VERIFICACION DE MONGOS ==="

for intento in {1..30}; do
    if compose exec -T mongos mongosh --quiet \
        --eval 'db.adminCommand({ ping: 1 })' \
        >/dev/null 2>&1; then
        break
    fi
    sleep 1
done

echo "=== INCORPORACION DE LOS SHARDS ==="

compose exec -T mongos mongosh --quiet --eval '
    printjson(sh.addShard("shard1RS/shard1:27018"));
    printjson(sh.addShard("shard2RS/shard2:27018"));
'

echo "=== SHARDS REGISTRADOS ==="

compose exec -T mongos mongosh --quiet --eval '
    printjson(db.adminCommand({ listShards: 1 }))
'