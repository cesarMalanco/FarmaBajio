const farmacia = db.getSiblingDB("farmabajio");

const sucursales = [
    "Aguascalientes",
    "Zacatecas",
    "Jalisco"
];

const ventas = [];

for (let i = 1; i <= 50000; i++) {

    const venta = {
        folio: "VEN-" + String(i).padStart(5, "0"),

        sucursal: sucursales[i % sucursales.length],

        fecha: new Date(Date.UTC(2026, 11, (i % 11) + 1)),

        cliente: "CLI-" +
            String((i % 5000) + 1).padStart(3, "0"),

        total: Number(
            (50 + Math.random() * 1950).toFixed(2)
        )
    };

    ventas.push(venta);
}

const resultado = farmacia.ventas.insertMany(ventas);

print("=== GENERACION DE VENTAS ===");

print("Ventas insertadas: " +
    Object.keys(resultado.insertedIds).length);

print("Total de ventas: " +
    farmacia.ventas.countDocuments());