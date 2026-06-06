import mongoose from 'mongoose';

const RateLimitSchema = new mongoose.Schema({
  ip: {
    type: String,
    required: true,
    index: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
    expires: 60, // Automatically delete documents 60 seconds after their timestamp
  },
});

export default mongoose.models.RateLimit || mongoose.model('RateLimit', RateLimitSchema);
