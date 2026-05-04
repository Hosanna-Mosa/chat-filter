const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  jobId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  youtubeUrl: { type: String, required: true },
  videoId: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['idle', 'running', 'done', 'error', 'stopped'], 
    default: 'idle' 
  },
  startedAt: { type: Date, default: Date.now },
  stoppedAt: { type: Date },
  totalFiltered: { type: Number, default: 0 },
  excelPath: { type: String },
  csvPath: { type: String }
});

module.exports = mongoose.model('Job', JobSchema);
