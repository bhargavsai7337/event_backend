import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface EventAttributes {
  id: number;
  title: string;
  location?: string;
  bg_type: string;
  bg_color: string;
  bg_image_path?: string;
  description: string;
  start_date: Date;
  end_date: Date;
  on_sale_date?: Date;
  account_id: number;
  user_id: number;
  currency_id?: number;
  sales_volume: number;
  organiser_fees_volume: number;
  organiser_fee_fixed: number;
  organiser_fee_percentage: number;
  organiser_id: number;
  venue_name?: string;
  venue_name_full?: string;
  location_lat?: number;
  location_long?: number;
  location_address?: string;
  location_country?: string;
  location_country_code?: string;
  location_state?: string;
  location_address_line_1?: string;
  location_address_line_2?: string;
  location_post_code?: string;
  location_street_number?: string;
  location_google_place_id?: string;
  location_is_manual: boolean;
  event_seating_enable: boolean;
  theatre_id?: number;
  is_live: boolean;
  social_share_text?: string;
  social_show_facebook: boolean;
  social_show_twitter: boolean;
  social_show_linkedin: boolean;
  social_show_email: boolean;
  social_show_whatsapp: boolean;
  ticket_border_color?: string;
  ticket_bg_color?: string;
  ticket_text_color?: string;
  ticket_sub_text_color?: string;
  barcode_type?: string;
  is_1d_barcode_enabled: boolean;
  enable_offline_payments: boolean;
  offline_payment_instructions?: string;
  questions_collection_type?: string;
  checkout_timeout_after?: number;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface EventCreationAttributes extends Optional<EventAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class Event extends Model<EventAttributes, EventCreationAttributes> implements EventAttributes {
  public id!: number;
  public title!: string;
  public location?: string;
  public bg_type!: string;
  public bg_color!: string;
  public bg_image_path?: string;
  public description!: string;
  public start_date!: Date;
  public end_date!: Date;
  public on_sale_date?: Date;
  public account_id!: number;
  public user_id!: number;
  public currency_id?: number;
  public sales_volume!: number;
  public organiser_fees_volume!: number;
  public organiser_fee_fixed!: number;
  public organiser_fee_percentage!: number;
  public organiser_id!: number;
  public venue_name?: string;
  public venue_name_full?: string;
  public location_lat?: number;
  public location_long?: number;
  public location_address?: string;
  public location_country?: string;
  public location_country_code?: string;
  public location_state?: string;
  public location_address_line_1?: string;
  public location_address_line_2?: string;
  public location_post_code?: string;
  public location_street_number?: string;
  public location_google_place_id?: string;
  public location_is_manual!: boolean;
  public event_seating_enable!: boolean;
  public theatre_id?: number;
  public is_live!: boolean;
  public social_share_text?: string;
  public social_show_facebook!: boolean;
  public social_show_twitter!: boolean;
  public social_show_linkedin!: boolean;
  public social_show_email!: boolean;
  public social_show_whatsapp!: boolean;
  public ticket_border_color?: string;
  public ticket_bg_color?: string;
  public ticket_text_color?: string;
  public ticket_sub_text_color?: string;
  public barcode_type?: string;
  public is_1d_barcode_enabled!: boolean;
  public enable_offline_payments!: boolean;
  public offline_payment_instructions?: string;
  public questions_collection_type?: string;
  public checkout_timeout_after?: number;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Helper methods
  public isHappeningNow(): boolean {
    const now = new Date();
    return now >= this.start_date && now <= this.end_date;
  }

  public getFixedFee(): number {
    // This should be calculated based on config + organiser_fee_fixed
    return this.organiser_fee_fixed || 0;
  }

  public getPercentageFee(): number {
    // This should be calculated based on config + organiser_fee_percentage
    return this.organiser_fee_percentage || 0;
  }
}

Event.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bg_type: {
      type: DataTypes.STRING(15),
      defaultValue: 'color'
    },
    bg_color: {
      type: DataTypes.STRING,
      defaultValue: '#1ab394'
    },
    bg_image_path: {
      type: DataTypes.STRING,
      allowNull: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    start_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    end_date: {
      type: DataTypes.DATE,
      allowNull: false
    },
    on_sale_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    account_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    currency_id: {
      type: DataTypes.INTEGER.UNSIGNED,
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
    organiser_fee_fixed: {
      type: DataTypes.DECIMAL(13, 2),
      defaultValue: 0
    },
    organiser_fee_percentage: {
      type: DataTypes.DECIMAL(4, 3),
      defaultValue: 0
    },
    organiser_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    venue_name: {
      type: DataTypes.STRING,
      allowNull: true
    },
    venue_name_full: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_lat: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true
    },
    location_long: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true
    },
    location_address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    location_country: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_country_code: {
      type: DataTypes.STRING(2),
      allowNull: true
    },
    location_state: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_address_line_1: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_address_line_2: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_post_code: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_street_number: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_google_place_id: {
      type: DataTypes.STRING,
      allowNull: true
    },
    location_is_manual: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    event_seating_enable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    theatre_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    is_live: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    social_share_text: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    social_show_facebook: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    social_show_twitter: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    social_show_linkedin: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    social_show_email: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    social_show_whatsapp: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    ticket_border_color: {
      type: DataTypes.STRING(20),
      defaultValue: '#000000'
    },
    ticket_bg_color: {
      type: DataTypes.STRING(20),
      defaultValue: '#FFFFFF'
    },
    ticket_text_color: {
      type: DataTypes.STRING(20),
      defaultValue: '#000000'
    },
    ticket_sub_text_color: {
      type: DataTypes.STRING(20),
      defaultValue: '#999999'
    },
    barcode_type: {
      type: DataTypes.STRING(20),
      defaultValue: 'QRCODE'
    },
    is_1d_barcode_enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    enable_offline_payments: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    offline_payment_instructions: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    questions_collection_type: {
      type: DataTypes.STRING(10),
      defaultValue: 'buyer'
    },
    checkout_timeout_after: {
      type: DataTypes.INTEGER,
      defaultValue: 8
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  },
  {
    sequelize,
    tableName: 'events',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at'
  }
);

export default Event;