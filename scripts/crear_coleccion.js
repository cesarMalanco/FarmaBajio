const farmacia = db.getSiblingDB("farmabajio");

farmacia.createCollection("recetas", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: [
                "paciente_id",
                "medico_id",
                "fecha",
                "sucursal",
                "medicamentos"
            ],
            properties: {
                _id: {
                    bsonType: "string"
                },
                paciente_id: {
                    bsonType: "string",
                    minLength: 1
                },
                medico_id: {
                    bsonType: "string",
                    minLength: 1
                },
                fecha: {
                    bsonType: "date"
                },
                sucursal: {
                    enum: ["Aguascalientes", "Zacatecas", "Jalisco"]
                },
                medicamentos: {
                    bsonType: "array",
                    minItems: 1,
                    items: {
                        bsonType: "object",
                        required: ["medicamento_id", "nombre", "dosis"],
                        properties: {
                            medicamento_id: {
                                bsonType: "string",
                                minLength: 1
                            },
                            nombre: {
                                bsonType: "string",
                                minLength: 1
                            },
                            dosis: {
                                bsonType: "string",
                                minLength: 1
                            }
                        }
                    }
                }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});

print("Colección recetas creada correctamente.");