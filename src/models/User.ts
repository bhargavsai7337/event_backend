import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

interface UserAttributes {
  id: number;
  account_id: number;
  first_name: string;
  last_name: string;
  phone?: string;
  email: string;
  password: string;
  confirmation_code?: string;
  is_registered: boolean;
  is_confirmed: boolean;
  is_parent: boolean;
  remember_token?: string;
  api_token?: string;
  email_verified_at?: Date;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: number;
  public account_id!: number;
  public first_name!: string;
  public last_name!: string;
  public phone!: string;
  public email!: string;
  public password!: string;
  public confirmation_code!: string;
  public is_registered!: boolean;
  public is_confirmed!: boolean;
  public is_parent!: boolean;
  public remember_token?: string;
  public api_token?: string;
  public email_verified_at?: Date;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Instance methods
  public async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }

  public getFullName(): string {
    return `${this.first_name} ${this.last_name}`;
  }
}

User.init(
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
    first_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    confirmation_code: {
      type: DataTypes.STRING,
      allowNull: true
    },
    is_registered: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_confirmed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_parent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    remember_token: {
      type: DataTypes.STRING,
      allowNull: true
    },
    api_token: {
      type: DataTypes.STRING,
      allowNull: true
    },
    email_verified_at: {
      type: DataTypes.DATE,
      allowNull: true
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
    tableName: 'users',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at',
    hooks: {
      beforeCreate: async (user: User) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 10);
        }
        if (!user.confirmation_code) {
          user.confirmation_code = uuidv4().replace(/-/g, '').substring(0, 32);
        }
        if (!user.api_token) {
          user.api_token = uuidv4().replace(/-/g, '');
        }
      },
      beforeUpdate: async (user: User) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      }
    }
  }
);

export default User;