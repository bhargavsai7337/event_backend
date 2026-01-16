import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TheatreRequestAttributes {
  id: number;
  name: string;
  address_id: number;
  contact_number?: string;
  theatre_status: string;
  status: string;
  external_id?: string;
  created_by: number;
  organiser_id: number;
  email?: string;
  reject_reason?: string;
  status_modified_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface TheatreRequestCreationAttributes extends Optional<TheatreRequestAttributes, 'id' | 'contact_number' | 'external_id' | 'email' | 'reject_reason' | 'status_modified_at' | 'created_at' | 'updated_at'> {}

class TheatreRequest extends Model<TheatreRequestAttributes, TheatreRequestCreationAttributes> implements TheatreRequestAttributes {
  public id!: number;
  public name!: string;
  public address_id!: number;
  public contact_number?: string;
  public theatre_status!: string;
  public status!: string;
  public external_id?: string;
  public created_by!: number;
  public organiser_id!: number;
  public email?: string;
  public reject_reason?: string;
  public status_modified_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

TheatreRequest.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    address_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    contact_number: {
      type: DataTypes.STRING,
      allowNull: true
    },
    theatre_status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'active'
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending'
    },
    external_id: {
      type: DataTypes.STRING,
      allowNull: true
    },
    created_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    organiser_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true
    },
    reject_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status_modified_at: {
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
    tableName: 'theatre_requests',
    timestamps: true
  }
);

export default TheatreRequest;