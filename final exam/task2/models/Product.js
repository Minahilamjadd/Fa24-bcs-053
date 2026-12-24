const mongoose = require('mongoose');

const CATEGORIES = ['Men', 'Women', 'Kids', 'Accessories'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be below 0'],
      cast: 'Price must be a number'
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: 'Please choose a valid category' }
    },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    stock: {
      type: Number,
      default: 10,
      min: [0, 'Stock cannot be below 0'],
      cast: 'Stock must be a number'
    }
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);
Product.CATEGORIES = CATEGORIES;

module.exports = Product;
