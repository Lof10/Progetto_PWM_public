const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API FastFood",
      version: "1.0.0",
      description: "Documentazione API FastFood",
    },
    servers: [
      {
        url: "http://localhost:3000", // URL base
      },
    ],
  },
  apis: ["./routes/*.js"], // tutti i file di rotte
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };