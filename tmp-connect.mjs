import mongoose from 'mongoose';

const uri = 'mongodb://irakozealine304_db_user:283eKUty3l2eFgAS@ac-68w8pxe-shard-00-00.wr5aqcr.mongodb.net:27017,ac-68w8pxe-shard-00-01.wr5aqcr.mongodb.net:27017,ac-68w8pxe-shard-00-02.wr5aqcr.mongodb.net:27017/digital?replicaSet=atlas-8e8p4w-shard-0&authSource=admin';

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 20000 });
  console.log('connected');
  await mongoose.disconnect();
} catch (err) {
  console.error(err);
  process.exit(1);
}
