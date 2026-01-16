import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

interface OrganiserAttributes {
  id: number;
  account_id: number;
  name: string;
  about: string;
  email: string;
  phone?: string;
  confirmation_key: string;
  facebook: string;
  twitter: string;
  logo_path?: string;
  is_email_confirmed: boolean;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface OrganiserCreationAttributes extends Optional<OrganiserAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class Organiser extends Model<OrganiserAttributes, OrganiserCreationAttributes> implements OrganiserAttributes {
  public id!: number;
  public account_id!: number;
  public name!: string;
  public about!: string;
  public email!: string;
  public phone!: string;
  public confirmation_key!: string;
  public facebook!: string;
  public twitter!: string;
  public logo_path!: string;
  public is_email_confirmed!: boolean;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Organiser.init(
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
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    about: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    confirmation_key: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    facebook: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: ''
    },
    twitter: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: ''
    },
    logo_path: {
      type: DataTypes.STRING,
      allowNull: true
    },
    is_email_confirmed: {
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
    tableName: 'organisers',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at',
    hooks: {
      beforeCreate: async (organiser: Organiser) => {
        if (!organiser.confirmation_key) {
          organiser.confirmation_key = uuidv4().replace(/-/g, '').substring(0, 20);
        }
      }
    }
  }
);

export default Organiser;