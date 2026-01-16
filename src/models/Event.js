const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  location: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  bg_type: {
    type: DataTypes.STRING(15),
    defaultValue: 'color'
  },
  bg_color: {
    type: DataTypes.STRING(20),
    defaultValue: '#152E4D'
  },
  bg_image_path: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  start_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  end_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  on_sale_date: {
    type: DataTypes.DATE,
    allowNull: true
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
  organiser_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'organisers',
      key: 'id'
    }
  },
  currency_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: true,
    references: {
      model: 'currencies',
      key: 'id'
    }
  },
  sales_volume: {
    type: DataTypes.DECIMAL(13, 2),
    defaultValue: 0
  },
  organiser_fees_volume: {
    type: DataTypes.DECIMAL(13, 2),
    defaultValue: 0
  },
  organiser_fee_fixed: {
    type: DataTypes.DECIMAL(13, 2),
    defaultValue: 0
  },
  organiser_fee_percentage: {
    type: DataTypes.DECIMAL(4, 3),
    defaultValue: 0
  },
  venue_name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  venue_name_full: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  location_address: {
    type: DataTypes.STRING(355),
    allowNull: true
  },
  location_address_line_1: {
    type: DataTypes.STRING(355),
    allowNull: true
  },
  location_address_line_2: {
    type: DataTypes.STRING(355),
    allowNull: true
  },
  location_country: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  location_country_code: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  location_state: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  location_post_code: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  location_street_number: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  location_lat: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  location_long: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  location_google_place_id: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  location_is_manual: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  is_live: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  pre_order_display_message: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  post_order_display_message: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  social_share_text: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  social_show_facebook: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  social_show_linkedin: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  social_show_twitter: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  social_show_email: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  ask_for_all_attendees_info: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  deleted_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'events',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  paranoid: true,
  deletedAt: 'deleted_at'
});

module.exports = Event;
