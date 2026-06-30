import mongoose from 'mongoose';

const executionStepSchema = new mongoose.Schema({
  stepNumber: { type: Number },
  title: { type: String, required: true },
  duration: { type: String }, // e.g., "15 Minutes"
  description: { type: String }
});

const resourceSchema = new mongoose.Schema({
  title: { type: String },
  type: { type: String, enum: ['PDF', 'Note', 'Tutorial', 'Video', 'Documentation', 'GitHub', 'Figma', 'Link'] },
  url: { type: String }
});

const checklistItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false }
});

const taskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  deadline: { type: Date },
  estimatedTime: { type: String },
  difficulty: { type: String },
  category: { type: String },
  priority: { type: String, enum: ['High', 'Medium', 'Low', 'None'], default: 'None' },
  status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  tags: [{ type: String }],
  
  // AI Analysis Results
  riskPercentage: { type: Number }, // 0-100
  riskLevel: { type: String }, // e.g., "High Risk"
  riskReason: { type: String },
  suggestedFirstStep: { type: String },
  
  // Task Kit
  resources: [resourceSchema],
  executionTimeline: [executionStepSchema],
  checklist: [checklistItemSchema],
  
  // AI Suggestions/Summary
  aiSuggestions: { type: String }
}, {
  timestamps: true
});

const Task = mongoose.model('Task', taskSchema);
export default Task;
