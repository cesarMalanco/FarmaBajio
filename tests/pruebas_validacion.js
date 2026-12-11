const farmacia = db.getSiblingDB("farmabajio");

const receta = {
    _id: "REC-001",
    paciente_id: "PAC-001",
    medico_id: "MED-001",
    fecha: ISODate("2026-12-11"),
    sucursal: "Aguascalientes",
    medicamentos: [
        {
            medicamento_id: "FAR-001",
            nombre: "Ibuprofeno",
            dosis: "200 mg"
        },
        {
            medicamento_id: "FAR-002",
            nombre: "Naproxeno",
            dosis: "500 mg"
        }
    ]
};

// Prueba 1: receta sin paciente
const sinPaciente = { ...receta };
delete sinPaciente.paciente_id;

try {
    farmacia.recetas.insertOne(sinPaciente);
    throw new Error("Se aceptó una receta sin paciente");
} catch (error) {
    if (error.code !== 121) throw error;
    print("Receta sin paciente rechazada");
    print(error);
}

// Prueba 2: receta sin medicamentos
const sinMedicamentos = { ...receta };
delete sinMedicamentos.medicamentos;

try {
    farmacia.recetas.insertOne(sinMedicamentos);
    throw new Error("Se aceptó una receta sin medicamentos");
} catch (error) {
    if (error.code !== 121) throw error;
    print("Receta sin medicamentos rechazada");
    print(error);
}

// Prueba 3: receta completa
const resultado = farmacia.recetas.insertOne(receta);

print("Receta completa aceptada");
printjson(resultado);

// Verificación del documento almacenado
printjson(farmacia.recetas.findOne({ _id: "REC-001" }));