const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const { v4: uuidv4 } = require('uuid');

const Attendee = sequelize.define('Attendee', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true
  },
  order_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'orders',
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
  ticket_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'tickets',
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
  reference: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  private_reference_number: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  is_cancelled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_refunded: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  has_arrived: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  arrival_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'attendees',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at',
  hooks: {
    beforeCreate: (attendee) => {
      if (!attendee.reference) {
        attendee.reference = generateReference();
      }
      if (!attendee.private_reference_number) {
        attendee.private_reference_number = generatePrivateReference();
      }
    }
  }
});

function generateReference() {
  return Math.random().toString(36).substr(2, 15).toUpperCase();
}

function generatePrivateReference() {
  return Math.floor(Math.random() * 900000) + 100000; // 6 digit number
}

module.exports = Attendee;
