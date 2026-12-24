require('dotenv').config({ quiet: true });
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const shopRoutes = require('./routes/shop');
const { notFound, errorHandler } = require('./middleware/errors');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', shopRoutes);

app.use(notFound);     // unknown URLs
app.use(errorHandler); // must be registered last

// Connect to the database first, then start the server
mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB. Check MONGO_URI in .env and that MongoDB is running.');
    console.error(err.message);
    process.exit(1);
  });
