const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

const products = [
  { id: 1, name: "Wireless Mouse", price: 1500, category: "Accessories" },
  { id: 2, name: "Mechanical Keyboard", price: 6500, category: "Accessories" },
  { id: 3, name: "USB-C Hub", price: 3200, category: "Electronics" },
  { id: 4, name: "Laptop Stand", price: 2800, category: "Office" },
  { id: 5, name: "Noise-Cancelling Headphones", price: 12000, category: "Audio" }
];

// Exactly one API route: GET /api/products
app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

// Serve the HTML page.
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
