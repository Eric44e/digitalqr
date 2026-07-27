import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error(
    "MONGODB_URI is not set. Copy .env.example to .env.local and fill it in."
  );
}

// Reuse the connection across hot reloads / serverless invocations instead
// of opening a new one per request.
type CachedConnection = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line no-var
  var __tablefareMongoose: CachedConnection | undefined;
}

const cached: CachedConnection = global.__tablefareMongoose ?? {
  conn: null,
  promise: null,
};
global.__tablefareMongoose = cached;

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
