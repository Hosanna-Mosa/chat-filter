const mongoose = require('mongoose');

const ChatResultSchema = new mongoose.Schema({
  jobId: { type: String, required: true },
  youtubeUrl: { type: String, required: true },
  username: { type: String, required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  confidence: { type: Number, required: true }
});

module.exports = mongoose.model('ChatResult', ChatResultSchema);
