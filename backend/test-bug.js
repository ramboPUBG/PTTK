const mongoose = require('mongoose');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1:27017/test', { useNewUrlParser: true }); // We don't know the exact URI, let me check .env
  
  console.log("Done");
  process.exit(0);
}
test();
