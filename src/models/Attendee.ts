import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

interface AttendeeAttributes {
  id: number;
  order_id: number;
  event_id: number;
  ticket_id: number;
  first_name: string;
  last_name: string;
  email: string;
  reference: string;
  private_reference_number: number;
  is_cancelled: boolean;
  has_arrived: boolean;
  arrival_time?: Date;
  account_id: number;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface AttendeeCreationAttributes extends Optional<AttendeeAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class Attendee extends Model<AttendeeAttributes, AttendeeCreationAttributes> implements AttendeeAttributes {
  public id!: number;
  public order_id!: number;
  public event_id!: number;
  public ticket_id!: number;
  public first_name!: string;
  public last_name!: string;
  public email!: string;
  public reference!: string;
  public private_reference_number!: number;
  public is_cancelled!: boolean;
  public has_arrived!: boolean;
  public arrival_time!: Date;
  public account_id!: number;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public getFullName(): string {
    return `${this.first_name} ${this.last_name}`;
  }
}

Attendee.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    order_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    event_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    ticket_id: {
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
    reference: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    private_reference_number: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    is_cancelled: {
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
    account_id: {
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
    tableName: 'attendees',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at',
    hooks: {
      beforeCreate: async (attendee: Attendee) => {
        if (!attendee.reference) {
          attendee.reference = uuidv4().replace(/-/g, '').substring(0, 20);
        }
        if (!attendee.private_reference_number) {
          attendee.private_reference_number = Math.floor(100000000 + Math.random() * 900000000);
        }
      }
    }
  }
);

export default Attendee;