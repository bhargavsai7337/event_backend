import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface QuestionOptionAttributes {
  id: number;
  name: string;
  question_id: number;
}

interface QuestionOptionCreationAttributes extends Optional<QuestionOptionAttributes, 'id'> {}

class QuestionOption extends Model<QuestionOptionAttributes, QuestionOptionCreationAttributes> implements QuestionOptionAttributes {
  public id!: number;
  public name!: string;
  public question_id!: number;
}

QuestionOption.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    question_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'question_options',
    timestamps: false
  }
);

export default QuestionOption;