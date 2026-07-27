import { Schema, model, models, type Document } from "mongoose";

export interface IRestaurant extends Document {
  name: string;
  slug: string;
  logo?: string;
  tagline?: string;
  settings: {
    serviceFeePercent: number;
    currency: string;
    soundEnabled: boolean;
    accentColor: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const RestaurantSchema = new Schema<IRestaurant>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String },
    tagline: { type: String, trim: true },
    settings: {
      serviceFeePercent: { type: Number, default: 5 },
      currency: { type: String, default: "USD" },
      soundEnabled: { type: Boolean, default: true },
      accentColor: { type: String, default: "#E2A33B" },
    },
  },
  { timestamps: true }
);

export default models.Restaurant || model<IRestaurant>("Restaurant", RestaurantSchema);
