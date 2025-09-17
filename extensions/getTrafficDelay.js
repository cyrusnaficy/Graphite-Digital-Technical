const axios = require('axios');
require('dotenv').config();

const { geocode } = require('./helper.js');

// Create a .env file with the GOOGLE_MAPS_API_KEY. It's not in the GitHub to avoid my API key being exposed.
const KEY = process.env.GOOGLE_MAPS_API_KEY;

const getTrafficDelay = async (city) => {

    // Get the latitude and longitude of the city
    const loc = await geocode(city);

    // Get the traffic delay between the center of the city and a nearby point
    const traffic = await axios.get(`https://maps.googleapis.com/maps/api/distancematrix/json?origins=${loc.lat},${loc.lng}&destinations=${loc.lat+0.03},${loc.lng+0.03}&departure_time=now&key=${KEY}`);
    const times = traffic.data.rows[0].elements[0];

    // Return the traffic delay as a percentage. If there is no traffic, return 1.0 (standard, normal traffic)
    return times.duration_in_traffic ? times.duration_in_traffic.value / times.duration.value : 1.0;

};

module.exports = { getTrafficDelay };