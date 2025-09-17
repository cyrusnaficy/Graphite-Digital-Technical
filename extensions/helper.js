const axios = require('axios');
require('dotenv').config();

// Create a .env file with the GOOGLE_MAPS_API_KEY. It's not in the GitHub to avoid my API key being exposed.
const KEY = process.env.GOOGLE_MAPS_API_KEY;

async function geocode(city) {
    const geo = await axios.get(`https://maps.googleapis.com/maps/api/geocode/json?address=${city}&key=${KEY}`);
    return geo.data.results[0].geometry.location;
}

module.exports = { geocode };