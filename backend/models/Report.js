import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['team', 'intern', 'project', 'weekly', 'monthly', 'overall'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },
  intern: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Intern',
    default: null
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  dateRange: {
    from: Date,
    to: Date
  },
  // Full snapshot payload lives here — includes every team's description,
  // stats, and every update's full description/remarks. This is exactly
  // what both the live report page and the PDF export read from.
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  generatedBy: {
    type: String,
    default: 'system'
  }
}, {
  timestamps: true
});

export default mongoose.model('Report', reportSchema);