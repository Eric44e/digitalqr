import { Schema, model, models, type Document, Types } from "mongoose";
import { ORDER_STATUSES, PAYMENT_STATUSES, type OrderStatus, type PaymentStatus } from "@/lib/orderStatus";

export interface IOrderItem {
  menuItemId: Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface IOrder extends Document {
  orderNumber: string; // short human-friendly code, e.g. "A-104"
  restaurantId: Types.ObjectId;
  tableId: Types.ObjectId;
  tableNumber: string;
  items: IOrderItem[];
  subtotal: number;
  serviceFee: number;
  totalAmount: number;
  specialInstructions?: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: Date }[];
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  guestSessionId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>(
  {
    menuItemId: { type: Schema.Types.ObjectId, ref: "MenuItem", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    notes: { type: String },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    tableId: { type: Schema.Types.ObjectId, ref: "Table", required: true, index: true },
    tableNumber: { type: String, required: true },
    items: { type: [OrderItemSchema], required: true, validate: (v: unknown[]) => v.length > 0 },
    subtotal: { type: Number, required: true },
    serviceFee: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    specialInstructions: { type: String },
    status: { type: String, enum: ORDER_STATUSES, default: "received", index: true },
    statusHistory: {
      type: [{ status: { type: String, enum: ORDER_STATUSES }, at: Date }],
      default: () => [{ status: "received", at: new Date() }],
    },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "unpaid" },
    paymentMethod: { type: String },
    guestSessionId: { type: Schema.Types.ObjectId, ref: "GuestSession", index: true },
  },
  { timestamps: true }
);

OrderSchema.index({ restaurantId: 1, status: 1, createdAt: -1 });

export default models.Order || model<IOrder>("Order", OrderSchema);
