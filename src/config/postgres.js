const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.PG_DATABASE,
  process.env.PG_USER,
  process.env.PG_PASSWORD,
  {
    host: process.env.PG_HOST,
    port: process.env.PG_PORT || 5432,
    dialect: 'postgres',
    logging: false,
  }
);

const connectPostgres = async () => {
  await sequelize.authenticate();
  await sequelize.sync({ alter: true });
  console.log('PostgreSQL connected and synced.');
};

module.exports = { sequelize, connectPostgres };
