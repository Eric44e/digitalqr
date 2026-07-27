import { Schema, model, models, type Document, Types } from "mongoose";

export type NotificationType =
  | "new_order"
  | "order_accepted"
  | "order_ready"
  | "payment_confirmed"
  | "system_alert";

export interface INotification extends Document {
  restaurantId: Types.ObjectId;
  type: NotificationType;
  message: string;
  recipient: "staff" | "customer";
  orderId?: Types.ObjectId;
  read: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    type: {
      type: String,
      enum: ["new_order", "order_accepted", "order_ready", "payment_confirmed", "system_alert"],
      required: true,
    },
    message: { type: String, required: true },
    recipient: { type: String, enum: ["staff", "customer"], required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export default models.Notification || model<INotification>("Notification", NotificationSchema);
