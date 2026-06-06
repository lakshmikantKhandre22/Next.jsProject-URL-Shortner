import mongoose from 'mongoose';

const AnalyticsSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  ip: { type: String, default: 'Anonymous' },
  referrer: { type: String, default: 'Direct' },
  userAgent: { type: String, default: 'Unknown' },
  browser: { type: String, default: 'Unknown' },
  os: { type: String, default: 'Unknown' },
  device: { type: String, default: 'Desktop' }
});

const UrlSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true,
  },
  originalUrl: {
    type: String,
    required: [true, 'Original URL is required'],
  },
  shortCode: {
    type: String,
    required: [true, 'Short code is required'],
    unique: true,
    index: true,
  },
  clickCount: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  expiresAt: {
    type: Date,
    default: null,
  },
  analytics: [AnalyticsSchema]
});

export default mongoose.models.Url || mongoose.model('Url', UrlSchema);
