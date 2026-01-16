const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Account = sequelize.define('Account', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true
  },
  first_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  last_name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  timezone_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  date_format_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  datetime_format_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  currency_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  last_ip: {
    type: DataTypes.STRING(45),
    allowNull: true
  },
  last_login_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  address1: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  address2: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  city: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  state: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  postal_code: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  country_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true
  },
  email_footer: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_banned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_beta: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  stripe_access_token: {
    type: DataTypes.STRING(55),
    allowNull: true
  },
  stripe_refresh_token: {
    type: DataTypes.STRING(55),
    allowNull: true
  },
  stripe_secret_key: {
    type: DataTypes.STRING(55),
    allowNull: true
  },
  stripe_publishable_key: {
    type: DataTypes.STRING(55),
    allowNull: true
  },
  stripe_data_raw: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'accounts',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = Account;
