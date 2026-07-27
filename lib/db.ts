import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string | undefined;

async function getMongoUri() {
  if (MONGODB_URI) return MONGODB_URI;

  try {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const mongod = await MongoMemoryServer.create();
    return mongod.getUri();
  } catch (error) {
    throw new Error(
      `MONGODB_URI is not set and a local MongoDB fallback could not be started: ${error}`
    );
  }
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
    const mongoUri = await getMongoUri();
    cached.promise = mongoose.connect(mongoUri, {
      bufferCommands: false,
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
