import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';
import moment from 'moment';

interface OrderAttributes {
  id: number;
  account_id: number;
  order_status_id: number;
  first_name: string;
  last_name: string;
  email: string;
  ticket_pdf_path?: string;
  order_reference: string;
  transaction_id?: string;
  discount?: number;
  booking_fee?: number;
  organiser_booking_fee?: number;
  order_date?: Date;
  notes?: string;
  is_deleted: boolean;
  is_cancelled: boolean;
  is_partially_refunded: boolean;
  is_refunded: boolean;
  amount: number;
  amount_refunded?: number;
  event_id: number;
  taxamt?: number;
  is_business: boolean;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface OrderCreationAttributes extends Optional<OrderAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class Order extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  public id!: number;
  public account_id!: number;
  public order_status_id!: number;
  public first_name!: string;
  public last_name!: string;
  public email!: string;
  public ticket_pdf_path!: string;
  public order_reference!: string;
  public transaction_id!: string;
  public discount!: number;
  public booking_fee!: number;
  public organiser_booking_fee!: number;
  public order_date!: Date;
  public notes!: string;
  public is_deleted!: boolean;
  public is_cancelled!: boolean;
  public is_partially_refunded!: boolean;
  public is_refunded!: boolean;
  public amount!: number;
  public amount_refunded!: number;
  public event_id!: number;
  public taxamt!: number;
  public is_business!: boolean;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public getFullName(): string {
    return `${this.first_name} ${this.last_name}`;
  }

  public getOrganiserAmount(): number {
    return this.amount + (this.organiser_booking_fee || 0) + (this.taxamt || 0);
  }

  public getTotalAmount(): number {
    return this.amount + (this.organiser_booking_fee || 0) + (this.booking_fee || 0);
  }
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    account_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    order_status_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    ticket_pdf_path: {
      type: DataTypes.STRING(155),
      allowNull: true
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
    order_date: {
      type: DataTypes.DATEONLY,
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
    amount: {
      type: DataTypes.DECIMAL(13, 2),
      allowNull: false
    },
    amount_refunded: {
      type: DataTypes.DECIMAL(13, 2),
      allowNull: true
    },
    event_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    taxamt: {
      type: DataTypes.DECIMAL(13, 2),
      allowNull: true,
      defaultValue: 0
    },
    is_business: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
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
    tableName: 'orders',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at',
    hooks: {
      beforeCreate: async (order: Order) => {
        if (!order.order_reference) {
          // Generate order reference: random 5 chars + day of year (1-365/366)
          const dayOfYear = moment().dayOfYear();
          const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
          order.order_reference = `${randomStr}${dayOfYear}`;
        }
      }
    }
  }
);

export default Order;