const farmacia = db.getSiblingDB("farmabajio");

const indice = farmacia.recetas.createIndex({
    paciente_id: 1
});

print("Índice creado: " + indice);

printjson(farmacia.recetas.getIndexes());