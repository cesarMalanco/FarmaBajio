const farmacia = db.getSiblingDB("farmabajio");

const resultado = farmacia.recetas.find({
    paciente_id: "PAC-001"
}).explain("executionStats");

printjson(resultado.executionStats);