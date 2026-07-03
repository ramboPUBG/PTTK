const mongoose = require('mongoose');

async function migrate() {
  try {
    await mongoose.connect('mongodb+srv://tahn:nhat2811@cluster0.jcdhh6h.mongodb.net/sachcu?appName=Cluster0');
    console.log("Connected to MongoDB");
    const db = mongoose.connection.db;
    
    // Find books with string categoryId
    const books = await db.collection('books').find({ categoryId: { $type: "string" } }).toArray();
    console.log(`Found ${books.length} books with string categoryId`);
    
    for (const book of books) {
      if (mongoose.Types.ObjectId.isValid(book.categoryId)) {
        await db.collection('books').updateOne(
          { _id: book._id },
          { $set: { categoryId: new mongoose.Types.ObjectId(book.categoryId) } }
        );
        console.log(`Updated categoryId for book ${book._id}`);
      }
    }

    // Find books with string sellerId
    const booksSeller = await db.collection('books').find({ sellerId: { $type: "string" } }).toArray();
    console.log(`Found ${booksSeller.length} books with string sellerId`);
    
    for (const book of booksSeller) {
      if (mongoose.Types.ObjectId.isValid(book.sellerId)) {
        await db.collection('books').updateOne(
          { _id: book._id },
          { $set: { sellerId: new mongoose.Types.ObjectId(book.sellerId) } }
        );
        console.log(`Updated sellerId for book ${book._id}`);
      }
    }
    
    console.log("Migration complete");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
migrate();
