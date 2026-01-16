const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Ticket = sequelize.define('Ticket', {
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
  account_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'accounts',
      key: 'id'
    }
  },
  user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  edited_by_user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  price: {
    type: DataTypes.DECIMAL(13, 2),
    allowNull: false
  },
  max_per_person: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  min_per_person: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  quantity_available: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  quantity_sold: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  start_sale_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  end_sale_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  sales_volume: {
    type: DataTypes.DECIMAL(13, 2),
    defaultValue: 0
  },
  organiser_fees_volume: {
    type: DataTypes.DECIMAL(13, 2),
    defaultValue: 0
  },
  is_paused: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_hidden: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  public_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'tickets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = Ticket;
