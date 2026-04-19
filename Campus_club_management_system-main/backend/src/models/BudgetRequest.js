import mongoose from 'mongoose';

const budgetRequestSchema = new mongoose.Schema({
  clubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 0 },
  purpose: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'coordinator_approved', 'admin_approved', 'rejected'],
    default: 'pending'
  },
  coordinatorComment: String,
  adminComment: String,
}, { timestamps: true });

export default mongoose.model('BudgetRequest', budgetRequestSchema);