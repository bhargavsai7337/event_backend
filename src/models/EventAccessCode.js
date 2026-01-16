const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const EventAccessCode = sequelize.define('EventAccessCode', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true
  },
  event_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'events',
      key: 'id'
    }
  },
  code: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  usage_limit: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  usage_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  amounts: {
    type: DataTypes.TEXT,
    allowNull: true // JSON string storing ticket_id => discount mapping
  }
}, {
  tableName: 'event_access_codes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = EventAccessCode;
