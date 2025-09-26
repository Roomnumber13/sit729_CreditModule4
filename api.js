const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const weather = require('weather-js');
const Reading = require('./models/reading');

// REPLACE the uri with your MongoDB Atlas details
const MONGOURI = 'mongodb+srv://rajkumarrajendran197:oT2IvOX3UmMzcj96@cluster0.0vjc21h.mongodb.net';
mongoose.connect(MONGOURI);

const app = express();
const port = 6000;
app.use(bodyParser.json());

// Keeping a latest temperature in-memory for quick lookup
let latestTemperature = null;

// Middleware to update latestTemperature whenever DB changes
async function updateLatest() {
  const latest = await Reading.findOne().sort({ time: -1 });
  if (latest) latestTemperature = latest;
}

// Create reading
app.post('/readings', async (req, res) => {
  try {
    const r = new Reading(req.body);
    await r.save();
    await updateLatest();
    res.status(201).send(r);
  } catch (e) {
    res.status(400).send({ error: e.message });
  }
});

// Read all readings
app.get('/readings', async (req, res) => {
  const docs = await Reading.find({});
  res.send(docs);
});

// Read by id
app.get('/readings/:id', async (req, res) => {
  const doc = await Reading.findById(req.params.id);
  if (!doc) return res.status(404).send({ error: "Not found" });
  res.send(doc);
});

// Update by id
app.put('/readings/:id', async (req, res) => {
  const doc = await Reading.findByIdAndUpdate(req.params.id, req.body, { new: true });
  await updateLatest();
  if (!doc) return res.status(404).send({ error: "Not found" });
  res.send(doc);
});

// Delete by id
app.delete('/readings/:id', async (req, res) => {
  const doc = await Reading.findByIdAndDelete(req.params.id);
  await updateLatest();
  if (!doc) return res.status(404).send({ error: "Not found" });
  res.send({ deleted: doc });
});

// Get latest temperature
app.get('/latest', async (req, res) => {
  if (!latestTemperature) await updateLatest();
  if (!latestTemperature) return res.status(404).send({ error: "No readings" });
  res.send(latestTemperature);
});

// Get weather for specific location using weather-js
app.get('/weather', (req, res) => {
  const { location } = req.query; // e.g., /weather?location=Melbourne, AU
  if (!location) return res.status(400).send({ error: "location query required" });
  weather.find({ search: location, degreeType: 'C' }, function(err, result) {
    if (err || !result || !result.length) return res.status(404).send({ error: "Weather not found" });
    res.send(result[0]);
  });
});

app.listen(port, () => {
  console.log(`Weather web-service running on http://localhost:${port}`);
});
