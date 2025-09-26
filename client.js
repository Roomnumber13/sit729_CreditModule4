const request = require('request');

// 1. Submit a new reading
let reading = {
  name: "Kitchen sensor",
  address: "221 Burwood Hwy, Burwood VIC 3125",
  latitude: -37.840935,
  longitude: 145.113082,
  temperature: Math.floor(Math.random() * 30) + 10
};

request.post({
  url: 'http://localhost:6000/readings',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(reading)
}, (err, res, body) => {
  if (err) return console.error(err);
  console.log("Created:", body);

  // 2. Get all readings
  request('http://localhost:6000/readings', (err, res, body) => {
    if (err) return console.error(err);
    console.log("All readings:", body);

    // 3. Get latest reading
    request('http://localhost:6000/latest', (err, res, body) => {
      if (err) return console.error(err);
      console.log("Latest:", body);

      // 4. Get live weather for Sydney, AU
      request('http://localhost:6000/weather?location=Sydney, AU', (err, res, body) => {
        if (err) return console.error(err);
        console.log("Weather Sydney:", body);
      });
    });
  });
});
