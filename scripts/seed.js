require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/product-browser';
const TOTAL_PRODUCTS = 200000;
const BATCH_SIZE = 10000;

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  await Product.deleteMany({});
  console.log('Cleared existing products');

  const categories = ['Electronics', 'Books', 'Clothing', 'Home', 'Sports'];

  for (let i = 0; i < TOTAL_PRODUCTS; i += BATCH_SIZE) {
    const products = [];
    for (let j = 0; j < BATCH_SIZE; j++) {
      const id = i + j;
      if (id >= TOTAL_PRODUCTS) break;

      products.push({
        name: `Product ${id}`,
        category: categories[id % categories.length],
        price: parseFloat((Math.random() * 1000).toFixed(2)),
     
        created_at: new Date(Date.now() - (TOTAL_PRODUCTS - id) * 1000),
        updated_at: new Date()
      });
    }

    await Product.insertMany(products);
    console.log(`Inserted ${i + BATCH_SIZE} products...`);
  }

  console.log('Seeding completed successfully!');
  await mongoose.connection.close();
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
