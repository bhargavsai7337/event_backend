import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface TheatreSeatAttributes {
  id: number;
  theatre_id: number;
  seat_no: string;
  is_wheel_chair: boolean;
  created_by: number;
  created_at?: Date;
  updated_at?: Date;
}

interface TheatreSeatCreationAttributes extends Optional<TheatreSeatAttributes, 'id' | 'is_wheel_chair' | 'created_at' | 'updated_at'> {}

class TheatreSeat extends Model<TheatreSeatAttributes, TheatreSeatCreationAttributes> implements TheatreSeatAttributes {
  public id!: number;
  public theatre_id!: number;
  public seat_no!: string;
  public is_wheel_chair!: boolean;
  public created_by!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

TheatreSeat.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    theatre_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    seat_no: {
      type: DataTypes.STRING,
      allowNull: false
    },
    is_wheel_chair: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    created_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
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
    tableName: 'theatre_seats',
    timestamps: true
  }
);

export default TheatreSeat;