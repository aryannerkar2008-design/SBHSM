const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Bridge = require('./models/Bridge');
const SensorReading = require('./models/SensorReading');
const Alert = require('./models/Alert');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sbhms';

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding');

    // Clear existing data
    await Bridge.deleteMany({});
    await SensorReading.deleteMany({});
    await Alert.deleteMany({});
    console.log('Cleared existing data');

    // 1. Create Bridges
    const bridges = await Bridge.insertMany([
      { name: 'Golden Bridge', location: 'Mumbai', latitude: 19.0760, longitude: 72.8777, healthStatus: 'Safe', healthScore: 95 },
      { name: 'River Cross Bridge', location: 'Pune', latitude: 18.5204, longitude: 73.8567, healthStatus: 'Warning', healthScore: 72 },
      { name: 'Highway Overpass', location: 'Delhi', latitude: 28.6139, longitude: 77.2090, healthStatus: 'Critical', healthScore: 45 }
    ]);
    console.log('Inserted Bridges');

    // 2. Create Sensor Readings
    const readings = [];
    const now = new Date();
    
    bridges.forEach(bridge => {
      // 50 historical readings per bridge
      for (let i = 0; i < 50; i++) {
        const time = new Date(now.getTime() - (i * 60000)); // 1 minute apart
        
        // Generate values based on bridge health status
        let baseVib = 2, baseStress = 40, baseTilt = 0.1, baseTemp = 25;
        if (bridge.healthStatus === 'Warning') { baseVib = 6; baseStress = 70; baseTilt = 1.5; }
        if (bridge.healthStatus === 'Critical') { baseVib = 9; baseStress = 90; baseTilt = 2.5; }
        
        readings.push({
          bridgeId: bridge._id,
          stress: baseStress + (Math.random() * 10 - 5),
          vibration: baseVib + (Math.random() * 2 - 1),
          tilt: baseTilt + (Math.random() * 0.5 - 0.25),
          temperature: baseTemp + (Math.random() * 10 - 5),
          humidity: 60 + (Math.random() * 20 - 10),
          timestamp: time
        });
      }
    });
    
    await SensorReading.insertMany(readings);
    console.log('Inserted Sensor Readings');

    // 3. Create Alerts
    const alerts = [
      { bridgeId: bridges[1]._id, sensorType: 'vibration', severity: 'Warning', message: 'Elevated vibration levels detected', value: 7.5, status: 'active' },
      { bridgeId: bridges[2]._id, sensorType: 'stress', severity: 'Critical', message: 'Stress level exceeded safety margin', value: 92.4, status: 'active' },
      { bridgeId: bridges[0]._id, sensorType: 'temperature', severity: 'Warning', message: 'High temperature observed', value: 72.1, status: 'resolved' },
      { bridgeId: bridges[2]._id, sensorType: 'tilt', severity: 'Warning', message: 'Abnormal tilt angle', value: 2.3, status: 'active' },
      { bridgeId: bridges[1]._id, sensorType: 'stress', severity: 'Warning', message: 'Stress approaching limits', value: 81.0, status: 'resolved' }
    ];
    
    await Alert.insertMany(alerts);
    console.log('Inserted Alerts');

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
