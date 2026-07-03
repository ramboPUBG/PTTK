const mongoose = require('mongoose');

async function test() {
  try {
    await mongoose.connect('mongodb+srv://tahn:nhat2811@cluster0.jcdhh6h.mongodb.net/sachcu?appName=Cluster0');
    console.log("Connected");
    
    const book = await mongoose.connection.collection('books').findOne({ title: { $regex: /Chứng khoán cơ bản/i } });
    if (book) {
      console.log("Found Book:");
      console.log("- _id:", book._id);
      console.log("- status:", book.status);
      console.log("- categoryId:", book.categoryId, typeof book.categoryId);
    } else {
      console.log("Book not found.");
    }
    
    const category = await mongoose.connection.collection('categories').findOne({ name: { $regex: /Kinh tế/i } });
    if (category) {
      console.log("\nFound Category:");
      console.log("- _id:", category._id, typeof category._id);
    }

  } catch(e) {
    console.error(e);
  }
  process.exit(0);
}
test();
