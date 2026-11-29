const express = require('express');
const Worker = require('../models/Worker');
const { SKILLS } = require('../data/skills');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function readListing(body) {
  const name = String(body.name || '').trim();
  const skill = String(body.skill || '').trim();
  const location = String(body.location || '').trim();
  const phone = String(body.phone || '').trim();
  const bio = String(body.bio || '').trim();
  const experienceYears = Number(body.experienceYears);
  const dailyRate = Number(body.dailyRate);
  const available = body.available !== false && body.available !== 'false';

  const errors = [];
  if (name.length < 2) errors.push('Enter the person\'s name.');
  if (!SKILLS.includes(skill)) errors.push('Choose a skill from the list.');
  if (location.length < 2) errors.push('Enter a city or area.');
  if (phone.length < 7) errors.push('Enter a phone number.');
  if (!Number.isFinite(experienceYears) || experienceYears < 0 || experienceYears > 60) {
    errors.push('Experience must be between 0 and 60 years.');
  }
  if (!Number.isFinite(dailyRate) || dailyRate < 0) {
    errors.push('Enter a daily rate of 0 or more.');
  }
  if (bio.length > 600) errors.push('Description must be 600 characters or fewer.');

  return {
    errors,
    listing: { name, skill, location, phone, bio, experienceYears, dailyRate, available },
  };
}

router.get('/skills', (_req, res) => {
  res.json({ skills: SKILLS });
});

router.get('/', async (req, res) => {
  try {
    const filter = {};
    const skill = String(req.query.skill || '').trim();
    const location = String(req.query.location || '').trim();
    const q = String(req.query.q || '').trim();
    const available = String(req.query.available || '').trim();

    if (skill && skill !== 'all') {
      filter.skill = skill;
    }
    if (location) {
      filter.location = new RegExp(escapeRegex(location), 'i');
    }
    if (q) {
      const pattern = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ name: pattern }, { bio: pattern }, { location: pattern }];
    }
    if (available === 'true') filter.available = true;
    if (available === 'false') filter.available = false;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);
    const skip = (page - 1) * limit;

    const [workers, total] = await Promise.all([
      Worker.find(filter).sort({ available: -1, createdAt: -1 }).skip(skip).limit(limit),
      Worker.countDocuments(filter),
    ]);

    res.json({
      workers,
      total,
      page,
      pages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not search people.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  const worker = await Worker.findOne({ owner: req.user._id });
  res.json({ worker });
});

router.get('/:id', async (req, res) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
    return res.status(404).json({ message: 'Person not found.' });
  }
  const worker = await Worker.findById(req.params.id);
  if (!worker) {
    return res.status(404).json({ message: 'Person not found.' });
  }
  res.json({ worker });
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const existing = await Worker.findOne({ owner: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You already have a listing. Update it instead.' });
    }

    const { errors, listing } = readListing(req.body);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const worker = await Worker.create({ ...listing, owner: req.user._id });
    res.status(201).json({ worker });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not publish the listing.' });
  }
});

router.put('/me', requireAuth, async (req, res) => {
  try {
    const worker = await Worker.findOne({ owner: req.user._id });
    if (!worker) {
      return res.status(404).json({ message: 'You do not have a listing yet.' });
    }

    const { errors, listing } = readListing(req.body);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    Object.assign(worker, listing);
    await worker.save();
    res.json({ worker });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not update the listing.' });
  }
});

router.delete('/me', requireAuth, async (req, res) => {
  const result = await Worker.deleteOne({ owner: req.user._id });
  if (!result.deletedCount) {
    return res.status(404).json({ message: 'You do not have a listing yet.' });
  }
  res.json({ message: 'Listing removed.' });
});

module.exports = router;
