import { Schema, model, models, type Document, Types } from "mongoose";

export type TableStatus = "available" | "occupied" | "needs_attention";

export interface ITable extends Document {
  restaurantId: Types.ObjectId;
  tableNumber: string;
  qrCode: string; // the encoded URL, generated on demand from restaurant/table ids
  status: TableStatus;
  seats: number;
  createdAt: Date;
  updatedAt: Date;
}

const TableSchema = new Schema<ITable>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    tableNumber: { type: String, required: true, trim: true },
    qrCode: { type: String, required: true },
    status: {
      type: String,
      enum: ["available", "occupied", "needs_attention"],
      default: "available",
    },
    seats: { type: Number, default: 2 },
  },
  { timestamps: true }
);

TableSchema.index({ restaurantId: 1, tableNumber: 1 }, { unique: true });

export default models.Table || model<ITable>("Table", TableSchema);
