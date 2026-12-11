# FarmaBajío

Tercer examen parcial de Ingeniería de Datos I. Proyecto donde se  utiliza MongoDB para implementar la validación de recetas médicas, la optimización de consultas mediante índices, la replicación entre tres servidores y la distribución de ventas mediante sharding.

## Requisitos

- Docker
- Docker Compose v2
- Bash

No es necesario instalar MongoDB localmente ni descargar bases de datos, ya que los scripts generan los datos de prueba.

Todos los comandos deben ejecutarse desde la raíz del repositorio.

## Estructura del proyecto

- `examples/`: ejemplos de documentos de recetas y ventas.
- `scripts/`: scripts de inicialización, creación de colecciones, generación de recetas e implementación de índices.
- `tests/`: pruebas de validación y failover.
- `sharding/`: configuración del clúster de sharding, generación de ventas y comparación de consultas.
- `compose.yaml`: configuración de los servidores del replica set.
- `.gitignore`: exclusión de archivos innecesarios del repositorio.

## 1. Creación, validación e indexación de recetas

### Inicialización de MongoDB

Levantar el servidor correspondiente a Aguascalientes:

```bash
docker compose up -d mongo1
```

Inicializar el replica set:

```bash
docker compose exec -T mongo1 mongosh --quiet < scripts/inicializar_replicas.js
```

Verificar que el servidor sea primario:

```bash
docker compose exec -T mongo1 mongosh --quiet --eval 'db.hello().isWritablePrimary'
```

Continuar una vez que el resultado sea `true`.

### Creación de la colección y pruebas de validación

Crear la colección `recetas` con su esquema de validación:

```bash
docker compose exec -T mongo1 mongosh --quiet < scripts/crear_coleccion.js
```

Ejecutar las pruebas de validación:

```bash
docker compose exec -T mongo1 mongosh --quiet < tests/pruebas_validacion.js
```

Se realizan tres pruebas:

- Inserción de una receta sin paciente.
- Inserción de una receta sin medicamentos.
- Inserción de una receta completa.

Las primeras dos deben ser rechazadas y la tercera debe almacenarse correctamente.

### Generación de recetas

Generar e insertar 10,000 recetas de prueba:

```bash
docker compose exec -T mongo1 mongosh --quiet < scripts/generar_recetas.js
```

El total esperado es de 10,001 recetas, considerando la receta válida insertada anteriormente.

### Creación y evaluación del índice

Realizar una búsqueda antes de implementar el índice:

```bash
docker compose exec -T mongo1 mongosh --quiet < scripts/comparar_indice.js
```

Crear el índice sobre el campo `paciente_id`:

```bash
docker compose exec -T mongo1 mongosh --quiet < scripts/crear_indice.js
```

Realizar nuevamente la búsqueda:

```bash
docker compose exec -T mongo1 mongosh --quiet < scripts/comparar_indice.js
```

Comparar las estadísticas obtenidas antes y después de implementar el índice.

## 2. Replicación en MongoDB

El replica set `rs0` está conformado por tres servidores que representan las sucursales de FarmaBajío:

| Servicio | Contenedor | Sucursal |
|---|---|---|
| mongo1 | mongo-aguascalientes | Aguascalientes |
| mongo2 | mongo-zacatecas | Zacatecas |
| mongo3 | mongo-jalisco | Jalisco |

### Configuración del replica set

Levantar los tres servidores:

```bash
docker compose up -d
docker compose ps
```

Ingresar al servidor de Aguascalientes:

```bash
docker compose exec mongo1 mongosh
```

Incorporar el servidor de Zacatecas:

```javascript
rs.add("mongo2:27017")
```

Verificar su estado:

```javascript
rs.status().members.map(m => ({
    servidor: m.name,
    estado: m.stateStr
}))
```

Una vez que Zacatecas aparezca como secundario, incorporar Jalisco:

```javascript
rs.add("mongo3:27017")
```

Verificar nuevamente el estado de los servidores:

```javascript
rs.status().members.map(m => ({
    servidor: m.name,
    estado: m.stateStr
}))
```

El resultado inicial esperado es un servidor primario y dos secundarios.

Salir de MongoDB mediante `exit`.

### Comprobación de la replicación

Insertar tres nuevas recetas en el servidor primario:

```bash
docker compose exec -T mongo1 mongosh --quiet < scripts/insertar_recetas_replica.js
```

Ingresar al servidor secundario de Zacatecas:

```bash
docker compose exec mongo2 mongosh
```

Habilitar las lecturas en el secundario y seleccionar la base de datos:

```javascript
db.getMongo().setReadPref("secondary")
use farmabajio
```

Consultar las recetas insertadas anteriormente:

```javascript
db.recetas.find({
    _id: {
        $in: ["REC-10002", "REC-10003", "REC-10004"]
    }
})
```

Las tres recetas deben encontrarse disponibles en el servidor secundario una vez completada la replicación.

Salir mediante `exit`.

### Prueba de failover

Ejecutar el siguiente script:

```bash
bash tests/prueba_failover.sh
```

El script realiza las siguientes operaciones:

- Verifica los roles iniciales de los servidores.
- Apaga el servidor primario de Aguascalientes.
- Detecta el nuevo servidor primario.
- Registra el tiempo aproximado de recuperación.
- Reinicia el servidor original.
- Verifica los roles finales del replica set.

Para ejecutar esta prueba, Aguascalientes debe ser el primario inicial. El servidor elegido y el tiempo de recuperación pueden variar entre ejecuciones.

Antes de continuar con el clúster de sharding, detener los servidores del replica set:

```bash
docker compose stop
```

## 3. Sharding en MongoDB

El clúster está conformado por dos shards, un servidor de configuración y un mongos.

### Inicialización del clúster

Levantar el servidor de configuración y los dos shards:

```bash
docker compose -f sharding/compose.yaml up -d configsvr shard1 shard2
```

Una vez que los servidores estén disponibles, ejecutar el script de inicialización:

```bash
bash sharding/inicializar_cluster.sh
```

Este script inicializa los replica sets, pone en funcionamiento mongos e incorpora los dos shards al clúster.

### Creación de la colección de ventas

Crear la colección `ventas` y configurar el folio con hash como shard key:

```bash
docker compose -f sharding/compose.yaml cp sharding/crear_ventas.js mongos:/tmp/crear_ventas.js
```

```bash
docker compose -f sharding/compose.yaml exec mongos mongosh --quiet --file /tmp/crear_ventas.js
```

La shard key utilizada es:

```javascript
{ folio: "hashed" }
```

### Generación de ventas

Generar e insertar 50,000 ventas correspondientes a las tres sucursales de FarmaBajío:

```bash
docker compose -f sharding/compose.yaml cp sharding/generar_ventas.js mongos:/tmp/generar_ventas.js
```

```bash
docker compose -f sharding/compose.yaml exec mongos mongosh --quiet --file /tmp/generar_ventas.js
```

Cada venta contiene un folio, sucursal, fecha, cliente y total.

### Verificación de la distribución

Ingresar a mongos:

```bash
docker compose -f sharding/compose.yaml exec mongos mongosh
```

Seleccionar la base de datos y consultar la distribución de los documentos:

```javascript
use farmabajio
db.ventas.getShardDistribution()
```

Las 50,000 ventas deben encontrarse distribuidas entre los dos shards.

Salir mediante `exit`.

### Comparación de consultas

Ejecutar el script que compara las búsquedas por folio y por sucursal:

```bash
docker compose -f sharding/compose.yaml cp sharding/comparar_consultas.js mongos:/tmp/comparar_consultas.js
```

```bash
docker compose -f sharding/compose.yaml exec mongos mongosh --quiet --file /tmp/comparar_consultas.js
```

El script muestra la estrategia de búsqueda, los shards consultados, las ventas encontradas, los documentos examinados y el tiempo de ejecución.

Se espera que la búsqueda por folio consulte un solo shard, mientras que la búsqueda por sucursal consulte ambos.

## 4. Detener los servicios

Para detener los servidores del replica set:

```bash
docker compose stop
```

Para detener el clúster de sharding:

```bash
docker compose -f sharding/compose.yaml stop
```

Los datos se conservan en los volúmenes de Docker.
