import mongoose from 'mongoose';
import axios from 'axios';
import { Station } from './models/station.models';

// Fallback Indian geographic bounding box for stations missing explicit lat/lng
const getRandomIndiaCoordinates = (): [number, number] => {
  // Approximate bounds for major Indian regions
  const minLat = 10.0;
  const maxLat = 28.5;
  const minLng = 72.8;
  const maxLng = 88.3;

  const lat = minLat + Math.random() * (maxLat - minLat);
  const lng = minLng + Math.random() * (maxLng - minLng);

  return [parseFloat(lng.toFixed(6)), parseFloat(lat.toFixed(6))]; // [lng, lat]
};

async function seedIndianStations() {
  const MONGODB_URI = process.env.MONGODB_URI!

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB successfully.');

    console.log('Fetching Indian radio stations from Radio Browser API...');
    
    // Fetch 100 Indian stations sorted by popularity/votes
    const response = await axios.get('https://de1.api.radio-browser.info/json/stations/search', {
      params: {
        countrycode: 'IN',
        limit: 100,
        order: 'votes',
        reverse: 'true',
        hidebroken: 'true',
      },
      headers: {
        'User-Agent': 'WorldTuner/1.0',
      },
    });

    const apiStations = response.data;
    console.log(`Retrieved ${apiStations.length} stations from API.`);

    if (!apiStations || apiStations.length === 0) {
      throw new Error('No stations received from the API.');
    }

    // Clean existing stations before seeding
    await Station.deleteMany({});
    console.log('Cleared existing stations collection.');

    // Map and transform data into GeoJSON format
    const formattedStations = apiStations.map((s: any) => {
      const hasGeo = s.geo_lat !== null && s.geo_long !== null && s.geo_lat !== 0;
      
      const lng = hasGeo ? parseFloat(s.geo_long) : getRandomIndiaCoordinates()[0];
      const lat = hasGeo ? parseFloat(s.geo_lat) : getRandomIndiaCoordinates()[1];

      return {
        name: s.name.trim(),
        url: s.url_resolved || s.url,
        homepage: s.homepage || '',
        favicon: s.favicon || '',
        countrycode: s.countrycode || 'IN',
        state: s.state || '',
        tags: s.tags || 'live, radio, india',
        bitrate: s.bitrate || 128,
        votes: s.votes || 0,
        location: {
          type: 'Point',
          coordinates: [lng, lat], // GeoJSON order: [longitude, latitude]
        },
      };
    });

    console.log('Inserting stations into DB...');
    const result = await Station.insertMany(formattedStations);

    console.log(` Successfully seeded ${result.length} Indian radio stations!`);
    
  } catch (error) {
    console.error(' Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
    process.exit(0);
  }
}

seedIndianStations();