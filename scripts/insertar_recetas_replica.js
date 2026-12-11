const farmacia = db.getSiblingDB("farmabajio");

const resultado = farmacia.recetas.insertMany([
    {
        _id: "REC-10002",
        paciente_id: "PAC-001",
        medico_id: "MED-001",
        fecha: ISODate("2026-12-11"),
        sucursal: "Aguascalientes",
        medicamentos: [
            {
                medicamento_id: "FAR-001",
                nombre: "Ibuprofeno",
                dosis: "200 mg"
            }
        ]
    },
    {
        _id: "REC-10003",
        paciente_id: "PAC-002",
        medico_id: "MED-002",
        fecha: ISODate("2026-12-11"),
        sucursal: "Zacatecas",
        medicamentos: [
            {
                medicamento_id: "FAR-003",
                nombre: "Paracetamol",
                dosis: "500 mg"
            }
        ]
    },
    {
        _id: "REC-10004",
        paciente_id: "PAC-003",
        medico_id: "MED-003",
        fecha: ISODate("2026-12-11"),
        sucursal: "Jalisco",
        medicamentos: [
            {
                medicamento_id: "FAR-002",
                nombre: "Naproxeno",
                dosis: "500 mg"
            }
        ]
    }
]);

printjson(resultado);