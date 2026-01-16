import { Sequelize } from 'sequelize';
import * as dotenv from 'dotenv';

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'eventbookingplus',
  process.env.DB_USER || 'ebp',
  process.env.DB_PASSWORD || 'Newteam@3',
  {
    host: process.env.DB_HOST || '10.0.12.116',
    port: parseInt(process.env.DB_PORT || '3306'),
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    timezone: '+00:00', // UTC
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: true
    }
  }
);

export { sequelize };