require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const Product = require('./models/Product');
const { P } = require('./config');

const item = (name, price, category, image, stock, description) => ({
  name, price, category, stock, description, image: `/images/${image}.svg`
});

const products = [
  item('Johnny Collar Relaxed Polo', 2500, 'Men', 'polo', 25, 'A relaxed fit polo with a soft johnny collar, cut from breathable cotton pique.'),
  item('Zip Bomber Jacket', 7990, 'Men', 'jacket', 4, 'A lightweight zip-front bomber with a ribbed collar, elasticated hem and two side pockets.'),
  item('Straight Fit Jeans', 4790, 'Men', 'jeans', 12, 'Classic five-pocket straight fit jeans in mid-weight washed denim.'),
  item('Knit Midi Dress', 6490, 'Women', 'dress', 9, 'A ribbed knit midi dress with a clean neckline and a gently fitted shape.'),
  item('Belted Trench Coat', 9990, 'Women', 'coat', 0, 'A double-breasted trench coat with a tie belt, made for layering in cooler weather.'),
  item('Relaxed Poplin Blouse', 3990, 'Women', 'shirt', 18, 'A crisp poplin blouse with a relaxed silhouette and buttoned cuffs.'),
  item('Boys Graphic Tee', 1490, 'Kids', 'tshirt', 30, 'Soft cotton jersey T-shirt with a printed front, made for everyday play.'),
  item('Girls Knit Sweater', 2990, 'Kids', 'sweater', 6, 'A warm pull-on sweater with ribbed cuffs and hem.'),
  item('Kids Canvas Sneakers', 3490, 'Kids', 'sneakers', 15, 'Lace-up canvas sneakers with a cushioned, grippy sole.'),
  item('Tortoise Sunglasses', 2490, 'Accessories', 'sunglasses', 3, 'Tortoiseshell frames with UV-protective lenses.'),
  item('Leather Belt', 1990, 'Accessories', 'belt', 20, 'A smooth leather belt with a brushed metal buckle.')
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
    await Product.deleteMany({}); // delete first, so running twice never duplicates
    await Product.insertMany(products.slice(0, P));
    console.log(`Seeded ${await Product.countDocuments()} products`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
