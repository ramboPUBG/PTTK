const mongoose = require('mongoose');

async function test() {
  await mongoose.connect('mongodb+srv://tahn:nhat2811@cluster0.jcdhh6h.mongodb.net/sachcu?appName=Cluster0');
  console.log("Connected");
  
  const books = await mongoose.connection.collection('books').find().toArray();
  console.log("Books:");
  books.forEach(b => console.log(`- ${b.title}: ${b.categoryId}`));
  
  const categories = await mongoose.connection.collection('categories').find().toArray();
  console.log("\nCategories:");
  categories.forEach(c => console.log(`- ${c.name}: ${c._id}`));

  process.exit(0);
}
test();
