import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface EventStatsAttributes {
  id: number;
  date: Date;
  views: number;
  unique_views: number;
  tickets_sold: number;
  sales_volume: number;
  organiser_fees_volume: number;
  event_id: number;
}

interface EventStatsCreationAttributes extends Optional<EventStatsAttributes, 'id'> {}

class EventStats extends Model<EventStatsAttributes, EventStatsCreationAttributes> implements EventStatsAttributes {
  public id!: number;
  public date!: Date;
  public views!: number;
  public unique_views!: number;
  public tickets_sold!: number;
  public sales_volume!: number;
  public organiser_fees_volume!: number;
  public event_id!: number;

  public static async updateViewCount(eventId: number): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [stats, created] = await EventStats.findOrCreate({
      where: {
        event_id: eventId,
        date: today
      },
      defaults: {
        event_id: eventId,
        date: today,
        views: 1,
        unique_views: 1,
        tickets_sold: 0,
        sales_volume: 0,
        organiser_fees_volume: 0
      }
    });

    if (!created) {
      await stats.increment('views');
    }
  }
}

EventStats.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    views: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    unique_views: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    tickets_sold: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    sales_volume: {
      type: DataTypes.DECIMAL(13, 2),
      defaultValue: 0
    },
    organiser_fees_volume: {
      type: DataTypes.DECIMAL(13, 2),
      defaultValue: 0
    },
    event_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'event_stats',
    timestamps: false
  }
);

export default EventStats;