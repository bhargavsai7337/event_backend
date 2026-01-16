import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface PaymentGatewayAttributes {
  id: number;
  provider_name: string;
  provider_url: string;
  is_on_site: boolean;
  can_refund: boolean;
  name: string;
}

interface PaymentGatewayCreationAttributes extends Optional<PaymentGatewayAttributes, 'id'> {}

class PaymentGateway extends Model<PaymentGatewayAttributes, PaymentGatewayCreationAttributes> implements PaymentGatewayAttributes {
  public id!: number;
  public provider_name!: string;
  public provider_url!: string;
  public is_on_site!: boolean;
  public can_refund!: boolean;
  public name!: string;

  public static async getAllWithDefaultSet(): Promise<PaymentGateway[]> {
    const gateways = await PaymentGateway.findAll();
    // Set default logic here if needed
    return gateways;
  }

  public static async getDefaultPaymentGatewayId(): Promise<number> {
    const defaultGateway = await PaymentGateway.findOne({
      where: { id: 1 } // Assuming 1 is default
    });
    return defaultGateway?.id || 1;
  }
}

PaymentGateway.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    provider_name: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    provider_url: {
      type: DataTypes.STRING,
      allowNull: false
    },
    is_on_site: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    can_refund: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false
    }
  },
  {
    sequelize,
    tableName: 'payment_gateways',
    timestamps: false
  }
);

export default PaymentGateway;