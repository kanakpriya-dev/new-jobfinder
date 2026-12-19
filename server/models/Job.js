// Author: Kanak

const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a job title'],
    trim: true,
  },
  company: {
    type: String,
    required: [true, 'Please add a company name'],
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Please add a location'],
    default: 'Remote',
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['tech', 'finance', 'design', 'marketing', 'product', 'other'],
    default: 'tech',
  },
  type: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
    default: 'Full-time',
  },
  workplace: {
    type: String,
    enum: ['Remote', 'On-site', 'Hybrid', 'Remote Friendly'],
    default: 'Remote',
  },
  salary: {
    type: String,
    required: [true, 'Please specify salary range'],
    default: '$100k - $140k',
  },
  skill: {
    type: String,
    default: 'General',
  },
  badge: {
    type: String,
    default: 'NEW',
  },
  description: {
    type: String,
    required: [true, 'Please add a job description'],
  },
  requirements: [{
    type: String,
  }],
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  externalId: {
    type: String,
  },
  isExternal: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Job', jobSchema);
