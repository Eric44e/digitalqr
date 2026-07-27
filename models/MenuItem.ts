import { Schema, model, models, type Document, Types } from "mongoose";

export interface IMenuItem extends Document {
  restaurantId: Types.ObjectId;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  dietary: string[]; // e.g. ["vegetarian", "gluten-free", "spicy"]
  available: boolean;
  featured: boolean;
  prepTimeMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const MenuItemSchema = new Schema<IMenuItem>(
  {
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: "" },
    category: { type: String, required: true, trim: true },
    dietary: { type: [String], default: [] },
    available: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    prepTimeMinutes: { type: Number, default: 12 },
  },
  { timestamps: true }
);

MenuItemSchema.index({ restaurantId: 1, category: 1 });

export default models.MenuItem || model<IMenuItem>("MenuItem", MenuItemSchema);
