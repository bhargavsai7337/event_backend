import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface QuestionAttributes {
  id: number;
  title: string;
  instructions: string;
  question_type_id: number;
  account_id: number;
  is_required: boolean;
  is_enabled: boolean;
  sort_order?: number;
  deleted_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface QuestionCreationAttributes extends Optional<QuestionAttributes, 'id' | 'deleted_at' | 'created_at' | 'updated_at'> {}

class Question extends Model<QuestionAttributes, QuestionCreationAttributes> implements QuestionAttributes {
  public id!: number;
  public title!: string;
  public instructions!: string;
  public question_type_id!: number;
  public account_id!: number;
  public is_required!: boolean;
  public is_enabled!: boolean;
  public sort_order!: number;
  public deleted_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Question.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    instructions: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    question_type_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    account_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    is_required: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    sort_order: {
      type: DataTypes.INTEGER,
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
    tableName: 'questions',
    timestamps: true,
    underscored: false,
    paranoid: true,
    deletedAt: 'deleted_at'
  }
);

export default Question;