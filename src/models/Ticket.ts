import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TicketAttributes {
  id: number;
  edited_by_user_id?: number;
  account_id: number;
  order_id?: number;
  event_id: number;
  title: string;
  description: string;
  price: number;
  max_per_person?: number;
  min_per_person?: number;
  quantity_available?: number;
  quantity_sold: number;
  start_sale_date?: Date;
  end_sale_date?: Date;
  sales_volume: number;
  organiser_fees_volume: number;
  is_paused: boolean;
  public_id?: number;
  user_id: number;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface TicketCreationAttributes extends Optional<TicketAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class Ticket extends Model<TicketAttributes, TicketCreationAttributes> implements TicketAttributes {
  public id!: number;
  public edited_by_user_id!: number;
  public account_id!: number;
  public order_id!: number;
  public event_id!: number;
  public title!: string;
  public description!: string;
  public price!: number;
  public max_per_person!: number;
  public min_per_person!: number;
  public quantity_available!: number;
  public quantity_sold!: number;
  public start_sale_date!: Date;
  public end_sale_date!: Date;
  public sales_volume!: number;
  public organiser_fees_volume!: number;
  public is_paused!: boolean;
  public public_id!: number;
  public user_id!: number;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public isAvailable(): boolean {
    if (this.is_paused) return false;
    if (this.quantity_available !== null && this.quantity_sold >= this.quantity_available) return false;
    
    const now = new Date();
    if (this.start_sale_date && now < this.start_sale_date) return false;
    if (this.end_sale_date && now > this.end_sale_date) return false;
    
    return true;
  }

  public getRemainingQuantity(): number | null {
    if (this.quantity_available === null) return null;
    return Math.max(0, this.quantity_available - this.quantity_sold);
  }
}

Ticket.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    edited_by_user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    account_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    order_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    event_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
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
    public_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true
    },
    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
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
    tableName: 'tickets',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at'
  }
);

export default Ticket;