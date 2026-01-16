import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface EventAccessCodesAttributes {
  id: number;
  event_id: number;
  code: string;
  usage_count: number;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface EventAccessCodesCreationAttributes extends Optional<EventAccessCodesAttributes, 'id' | 'usage_count' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class EventAccessCodes extends Model<EventAccessCodesAttributes, EventAccessCodesCreationAttributes> implements EventAccessCodesAttributes {
  public id!: number;
  public event_id!: number;
  public code!: string;
  public usage_count!: number;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  public static async logUsage(eventId: number, accessCode: string): Promise<void> {
    await EventAccessCodes.increment('usage_count', {
      where: {
        event_id: eventId,
        code: accessCode
      }
    });
  }

  public static async findFromCode(code: string, eventId: number): Promise<EventAccessCodes[]> {
    return await EventAccessCodes.findAll({
      where: {
        code: code.toUpperCase(),
        event_id: eventId
      }
    });
  }
}

// Initialize model only if sequelize is available
if (sequelize) {
  EventAccessCodes.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    event_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    code: {
      type: DataTypes.STRING,
      allowNull: false
    },
    usage_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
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
    tableName: 'event_access_codes',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at'
  }
);

export default EventAccessCodes;