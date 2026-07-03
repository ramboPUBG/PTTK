const mongoose = require('mongoose');
const { setServers } = require('node:dns');

// Fix DNS resolution issue on Windows
setServers(['8.8.8.8', '1.1.1.1']);

const uri = "mongodb+srv://tahn:nhat2811@cluster0.jcdhh6h.mongodb.net/sachcu?appName=Cluster0";

async function check() {
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
  const db = mongoose.connection.db;
  const books = await db.collection('books').find({}).sort({ createdAt: -1 }).limit(10).toArray();
  console.log("Latest 5 books:");
  books.slice(0, 5).forEach(b => {
    console.log(`ID: ${b._id}, Title: ${b.title}, Status: ${b.status}`);
    console.log(`Images:`, JSON.stringify(b.images, null, 2));
    console.log('---');
  });
  process.exit(0);
}

check().catch(err => {
  console.error(err);
  process.exit(1);
});
