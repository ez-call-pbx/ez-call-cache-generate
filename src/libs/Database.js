const mysqlConfig = require('../config/mysql')

const connectionOptions = mysqlConfig;

const Sequelize = require("sequelize");
const sequelize = new Sequelize(
  connectionOptions.database,
  connectionOptions.user,
  connectionOptions.password,
  {
    dialect: "mysql",
    host: connectionOptions.host,
    port: connectionOptions.port,
    logging: false, // Desativa o logging de todas as queries
    pool: {
      max: 5,      // número máximo de conexões no pool
      min: 0,      // número mínimo de conexões no pool
      acquire: 30000,  // tempo máximo em ms para obter uma conexão
      idle: 10000     // tempo máximo em ms que uma conexão pode ficar ociosa
    }
  }
);

module.exports = sequelize;