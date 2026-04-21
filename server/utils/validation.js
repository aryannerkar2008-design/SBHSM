const Joi = require('joi');

const bridgeSchema = Joi.object({
  name: Joi.string().required().min(3),
  location: Joi.string().required(),
  latitude: Joi.number().required().min(-90).max(90),
  longitude: Joi.number().required().min(-180).max(180),
  installDate: Joi.date(),
  healthStatus: Joi.string().valid('Safe', 'Warning', 'Critical'),
  healthScore: Joi.number().min(0).max(100)
});

const sensorDataSchema = Joi.object({
  bridgeId: Joi.string().required().length(24), // Assuming MongoDB ObjectId
  stress: Joi.number().required(),
  vibration: Joi.number().required(),
  tilt: Joi.number().required(),
  temperature: Joi.number().required(),
  humidity: Joi.number().required().min(0).max(100)
});

const validateBridge = (data) => bridgeSchema.validate(data);
const validateSensorData = (data) => sensorDataSchema.validate(data);

module.exports = { validateBridge, validateSensorData };
