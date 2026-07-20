<<<<<<< HEAD
import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'प्रोजेक्ट नाव आवश्यक आहे'], trim: true },
  client: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, default: '' },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: [true, 'टीम निवडा'] },
  deadline: { type: Date },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['planning', 'in-progress', 'testing', 'completed', 'on-hold'], default: 'planning' },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  // ✅ नवीन: repo link + repo file
  repoLink: { type: String, trim: true, default: '' },
  repoFile: { type: String, default: '' },
  repoFileName: { type: String, default: '' }
}, {
  timestamps: true
});

projectSchema.index({ team: 1 });
projectSchema.index({ status: 1 });

=======
import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'प्रोजेक्ट नाव आवश्यक आहे'], trim: true },
  client: { type: String, trim: true, default: '' },
  description: { type: String, trim: true, default: '' },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: [true, 'टीम निवडा'] },
  deadline: { type: Date },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['planning', 'in-progress', 'testing', 'completed', 'on-hold'], default: 'planning' },
  progress: { type: Number, min: 0, max: 100, default: 0 },
  // ✅ नवीन: repo link + repo file
  repoLink: { type: String, trim: true, default: '' },
  repoFile: { type: String, default: '' },
  repoFileName: { type: String, default: '' }
}, {
  timestamps: true
});

projectSchema.index({ team: 1 });
projectSchema.index({ status: 1 });

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default mongoose.model('Project', projectSchema);