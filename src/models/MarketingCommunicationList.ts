import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface MarketingCommunicationListAttributes {
  id: number;
  event_id: number;
  subject: string;
  message: string;
  recipients: string;
  sent_at?: Date;
  created_by: number;
  created_at?: Date;
  updated_at?: Date;
}

interface MarketingCommunicationListCreationAttributes extends Optional<MarketingCommunicationListAttributes, 'id' | 'sent_at' | 'created_at' | 'updated_at'> {}

class MarketingCommunicationList extends Model<MarketingCommunicationListAttributes, MarketingCommunicationListCreationAttributes> implements MarketingCommunicationListAttributes {
  public id!: number;
  public event_id!: number;
  public subject!: string;
  public message!: string;
  public recipients!: string;
  public sent_at?: Date;
  public created_by!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

MarketingCommunicationList.init(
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
    subject: {
      type: DataTypes.STRING,
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    recipients: {
      type: DataTypes.STRING,
      allowNull: false
    },
    sent_at: {
      type: DataTypes.DATE,
      allowNull: true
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
    tableName: 'marketing_communication_list',
    timestamps: true
  }
);

export default MarketingCommunicationList;