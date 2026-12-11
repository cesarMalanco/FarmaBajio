const farmacia = db.getSiblingDB("farmabajio");

printjson(sh.enableSharding("farmabajio"));

printjson(farmacia.createCollection("ventas"));

print(farmacia.ventas.createIndex({
    folio: "hashed"
}));

printjson(sh.shardCollection("farmabajio.ventas", {
    folio: "hashed"
}));

print("=== SHARD KEY CONFIGURADA ===");

printjson(db.getSiblingDB("config").collections.findOne(
    { _id: "farmabajio.ventas" },
    { _id: 1, key: 1 }
));