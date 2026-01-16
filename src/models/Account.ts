import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface AccountAttributes {
  id: number;
  first_name?: string;
  last_name?: string;
  email?: string;
  timezone_id?: number;
  date_format_id?: number;
  datetime_format_id?: number;
  currency_id?: number;
  name?: string;
  last_ip?: string;
  last_login_date?: Date;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country_id?: number;
  email_footer?: string;
  is_active: boolean;
  is_banned: boolean;
  is_beta: boolean;
  stripe_access_token?: string;
  stripe_refresh_token?: string;
  stripe_secret_key?: string;
  stripe_publishable_key?: string;
  stripe_data_raw?: string;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface AccountCreationAttributes extends Optional<AccountAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class Account extends Model<AccountAttributes, AccountCreationAttributes> implements AccountAttributes {
  public id!: number;
  public first_name!: string;
  public last_name!: string;
  public email!: string;
  public timezone_id!: number;
  public date_format_id!: number;
  public datetime_format_id!: number;
  public currency_id!: number;
  public name!: string;
  public last_ip!: string;
  public last_login_date!: Date;
  public address1!: string;
  public address2!: string;
  public city!: string;
  public state!: string;
  public postal_code!: string;
  public country_id!: number;
  public email_footer!: string;
  public is_active!: boolean;
  public is_banned!: boolean;
  public is_beta!: boolean;
  public stripe_access_token!: string;
  public stripe_refresh_token!: string;
  public stripe_secret_key!: string;
  public stripe_publishable_key!: string;
  public stripe_data_raw!: string;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Account.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    first_name: { type: DataTypes.STRING, allowNull: true },
    last_name: { type: DataTypes.STRING, allowNull: true },
    email: { type: DataTypes.STRING, allowNull: true },
    timezone_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    date_format_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    datetime_format_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    currency_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    name: { type: DataTypes.STRING, allowNull: true },
    last_ip: { type: DataTypes.STRING, allowNull: true },
    last_login_date: { type: DataTypes.DATE, allowNull: true },
    address1: { type: DataTypes.STRING, allowNull: true },
    address2: { type: DataTypes.STRING, allowNull: true },
    city: { type: DataTypes.STRING, allowNull: true },
    state: { type: DataTypes.STRING, allowNull: true },
    postal_code: { type: DataTypes.STRING, allowNull: true },
    country_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    email_footer: { type: DataTypes.TEXT, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_banned: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_beta: { type: DataTypes.BOOLEAN, defaultValue: false },
    stripe_access_token: { type: DataTypes.STRING, allowNull: true },
    stripe_refresh_token: { type: DataTypes.STRING, allowNull: true },
    stripe_secret_key: { type: DataTypes.STRING, allowNull: true },
    stripe_publishable_key: { type: DataTypes.STRING, allowNull: true },
    stripe_data_raw: { type: DataTypes.TEXT, allowNull: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
  },
  {
    sequelize,
    tableName: 'accounts',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at'
  }
);

export default Account;