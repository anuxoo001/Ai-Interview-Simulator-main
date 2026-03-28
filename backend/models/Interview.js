const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: [{
    text: {
      type: String,
      required: true
    },
    questionIndex: {
      type: Number,
      required: true
    }
  }],
  answers: [{
    text: {
      type: String
    },
    questionIndex: {
      type: Number,
      required: true
    }
  }],
  feedback: [{
    text: {
      type: String
    },
    questionIndex: {
      type: Number,
      required: true
    },
    score: {
      type: Number,
      min: 0,
      max: 10
    }
  }],
  role: {
    type: String,
    required: true
  },
  topic: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

module.exports = mongoose.model('Interview', interviewSchema);

