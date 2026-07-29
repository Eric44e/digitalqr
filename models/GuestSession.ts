import { Schema, model, models, type Document, Types } from "mongoose";

export type GuestSessionStatus = "active" | "completed" | "expired";

export interface IGuestSession extends Document {
  token: string;
  restaurantId: Types.ObjectId;
  tableId: Types.ObjectId;
  status: GuestSessionStatus;
  expiresAt: Date;
  startedAt: Date;
  lastSeenAt: Date;
  completedAt?: Date;
  orderIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const GuestSessionSchema = new Schema<IGuestSession>(
  {
    token: { type: String, required: true, unique: true, index: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    tableId: { type: Schema.Types.ObjectId, ref: "Table", required: true, index: true },
    status: {
      type: String,
      enum: ["active", "completed", "expired"],
      default: "active",
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
    startedAt: { type: Date, default: () => new Date() },
    lastSeenAt: { type: Date, default: () => new Date() },
    completedAt: { type: Date },
    orderIds: [{ type: Schema.Types.ObjectId, ref: "Order" }],
  },
  { timestamps: true }
);

GuestSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default models.GuestSession || model<IGuestSession>("GuestSession", GuestSessionSchema);
