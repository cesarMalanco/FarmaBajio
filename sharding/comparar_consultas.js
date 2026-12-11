const farmacia = db.getSiblingDB("farmabajio");

function analizarConsulta(filtro) {
    const resultado = farmacia.ventas
        .find(filtro)
        .explain("executionStats");

    const plan = resultado.queryPlanner.winningPlan;
    const estadisticas = resultado.executionStats;

    printjson({
        consulta: filtro,
        estrategia: plan.stage,
        shards_consultados: plan.shards.length,
        shards: plan.shards.map(s => s.shardName),
        ventas_encontradas: estadisticas.nReturned,
        documentos_examinados: estadisticas.totalDocsExamined,
        tiempo_ms: estadisticas.executionTimeMillis
    });
}

print("=== BUSQUEDA POR FOLIO ===");

analizarConsulta({
    folio: "VEN-00001"
});

print("=== BUSQUEDA POR SUCURSAL ===");

analizarConsulta({
    sucursal: "Aguascalientes"
});