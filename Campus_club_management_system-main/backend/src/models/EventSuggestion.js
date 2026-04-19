import mongoose from 'mongoose';

const eventSuggestionSchema = new mongoose.Schema({
  clubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  suggestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: String,
  description: String,
  proposedDate: Date,
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  leadComment: String
}, { timestamps: true });

export default mongoose.model('EventSuggestion', eventSuggestionSchema);