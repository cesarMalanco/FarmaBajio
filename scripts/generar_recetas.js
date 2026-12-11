const farmacia = db.getSiblingDB("farmabajio");

const sucursales = [
    "Aguascalientes",
    "Zacatecas",
    "Jalisco"
];

const medicamentos = [
    {
        medicamento_id: "FAR-001",
        nombre: "Ibuprofeno",
        dosis: "200 mg"
    },
    {
        medicamento_id: "FAR-002",
        nombre: "Naproxeno",
        dosis: "500 mg"
    },
    {
        medicamento_id: "FAR-003",
        nombre: "Paracetamol",
        dosis: "500 mg"
    },
    {
        medicamento_id: "FAR-004",
        nombre: "Loratadina",
        dosis: "10 mg"
    }
];

const recetas = [];

for (let i = 2; i <= 10001; i++) {

    const receta = {
        _id: "REC-" + String(i).padStart(3, "0"),

        paciente_id: "PAC-" +
            String((i % 1000) + 1).padStart(3, "0"),

        medico_id: "MED-" +
            String((i % 50) + 1).padStart(3, "0"),

        fecha: new Date(Date.UTC(2026, 11, (i % 11) + 1)),

        sucursal: sucursales[i % sucursales.length],

        medicamentos: [
            medicamentos[i % medicamentos.length]
        ]
    };

    recetas.push(receta);
}

const resultado = farmacia.recetas.insertMany(recetas);

print("Recetas insertadas: " +
    Object.keys(resultado.insertedIds).length);

print("Total de recetas: " +
    farmacia.recetas.countDocuments());