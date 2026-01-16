import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface ReservedTicketsAttributes {
  id: number;
  ticket_id: number;
  quantity_reserved: number;
  expires_at: Date;
  session_id: string;
  hold_token?: string;
  created_at?: Date;
  updated_at?: Date;
}

interface ReservedTicketsCreationAttributes extends Optional<ReservedTicketsAttributes, 'id' | 'created_at' | 'updated_at'> {}

class ReservedTickets extends Model<ReservedTicketsAttributes, ReservedTicketsCreationAttributes> implements ReservedTicketsAttributes {
  public id!: number;
  public ticket_id!: number;
  public quantity_reserved!: number;
  public expires_at!: Date;
  public session_id!: string;
  public hold_token?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

// Initialize model only if sequelize is available
if (sequelize) {
  ReservedTickets.init(
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      ticket_id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false
      },
      quantity_reserved: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      session_id: {
        type: DataTypes.STRING,
        allowNull: false
      },
      hold_token: {
        type: DataTypes.STRING,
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
      tableName: 'reserved_tickets',
      timestamps: true
    }
  );
}

export default ReservedTickets;