const axios = require('axios');
const { geocode } = require('./helper.js');

async function chanceOfRain(location) {

    // Get the latitude and longitude of the city
    const loc = await geocode(location);

    // Get the weather forecast for the city and return the chance of rain
    const weather = await axios.get(`https://api.weather.gov/points/${loc.lat},${loc.lng}`);
    const forecast = await axios.get(weather.data.properties.forecast);

    // Chance of rain as a percentage
    return forecast.data.properties.periods[0].probabilityOfPrecipitation.value / 100;

}

module.exports = { chanceOfRain };