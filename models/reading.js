const mongoose = require('mongoose');

module.exports = mongoose.model('Reading', new mongoose.Schema({
  name: String,
  address: String,
  latitude: Number,
  longitude: Number,
  time: { type: Date, default: Date.now },
  temperature: Number
}));
