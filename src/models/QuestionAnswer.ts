import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface QuestionAnswerAttributes {
  id: number;
  question_id: number;
  attendee_id: number;
  answer_text: string;
  created_at?: Date;
  updated_at?: Date;
}

interface QuestionAnswerCreationAttributes extends Optional<QuestionAnswerAttributes, 'id' | 'created_at' | 'updated_at'> {}

class QuestionAnswer extends Model<QuestionAnswerAttributes, QuestionAnswerCreationAttributes> implements QuestionAnswerAttributes {
  public id!: number;
  public question_id!: number;
  public attendee_id!: number;
  public answer_text!: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

QuestionAnswer.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    question_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    attendee_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    },
    answer_text: {
      type: DataTypes.TEXT,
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
    tableName: 'question_answers',
    timestamps: true
  }
);

export default QuestionAnswer;