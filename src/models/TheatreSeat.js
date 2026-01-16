const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const TheatreSeat = sequelize.define('TheatreSeat', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true
  },
  theatre_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'theatres',
      key: 'id'
    }
  },
  seat_number: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  row: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  section: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  is_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  is_wheelchair: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'theatre_seats',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = TheatreSeat;
