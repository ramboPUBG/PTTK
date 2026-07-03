const mongoose = require('mongoose');

async function test() {
  await mongoose.connect('mongodb+srv://tahn:nhat2811@cluster0.jcdhh6h.mongodb.net/sachcu?appName=Cluster0');
  
  const categories = await mongoose.connection.collection('categories').find({ isActive: true }).toArray();
  const categoryIds = categories.map(cat => cat._id);
  console.log("Types of categoryIds:", categoryIds.map(id => typeof id));

  const counts = await mongoose.connection.collection('books').aggregate([
    {
      $match: {
        categoryId: { $in: categoryIds },
        status: 'approved',
      },
    },
    {
      $group: {
        _id: '$categoryId',
        count: { $sum: 1 },
      },
    }
  ]).toArray();

  console.log("Counts:", counts);

  process.exit(0);
}
test();
