const mongoose = require('mongoose');
const { SKILLS } = require('../data/skills');

const workerSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    skill: { type: String, required: true, enum: SKILLS },
    location: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    experienceYears: { type: Number, required: true, min: 0, max: 60 },
    dailyRate: { type: Number, required: true, min: 0 },
    bio: { type: String, trim: true, maxlength: 600, default: '' },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

workerSchema.index({ skill: 1, location: 1, available: 1 });

module.exports = mongoose.model('Worker', workerSchema);
