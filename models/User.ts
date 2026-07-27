import { Schema, model, models, type Document, Types } from "mongoose";

export type UserRole = "owner" | "manager" | "kitchen" | "server";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  restaurantId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["owner", "manager", "kitchen", "server"],
      default: "server",
    },
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
  },
  { timestamps: true }
);

export default models.User || model<IUser>("User", UserSchema);
