const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const { v4: uuidv4 } = require('uuid');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true
  },
  account_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'accounts',
      key: 'id'
    }
  },
  event_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'events',
      key: 'id'
    }
  },
  order_status_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    defaultValue: 1
  },
  first_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  last_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  order_reference: {
    type: DataTypes.STRING(15),
    allowNull: false,
    unique: true
  },
  transaction_id: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  amount: {
    type: DataTypes.DECIMAL(13, 2),
    allowNull: false
  },
  taxamt: {
    type: DataTypes.DECIMAL(13, 2),
    defaultValue: 0
  },
  discount: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true
  },
  booking_fee: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true
  },
  organiser_booking_fee: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true
  },
  amount_refunded: {
    type: DataTypes.DECIMAL(13, 2),
    allowNull: true,
    defaultValue: 0
  },
  ticket_pdf_path: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  order_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_deleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_cancelled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_partially_refunded: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_refunded: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_business: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at',
  hooks: {
    beforeCreate: (order) => {
      if (!order.order_reference) {
        // Generate unique order reference
        order.order_reference = generateOrderReference();
      }
      if (!order.order_date) {
        order.order_date = new Date();
      }
    }
  }
});

function generateOrderReference() {
  return 'EVT-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

module.exports = Order;
