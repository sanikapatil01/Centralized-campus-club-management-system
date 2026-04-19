import mongoose from 'mongoose';

const eventReportSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  clubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  actualAttendees: Number,
  expenses: [{ description: String, amount: Number }],
  totalExpense: { type: Number, default: 0 },
  photos: [String],
  summary: String,
  feedback: String,
  submittedAt: { type: Date, default: Date.now }
});

eventReportSchema.pre('save', function(next) {
  if (this.expenses) {
    this.totalExpense = this.expenses.reduce((sum, e) => sum + e.amount, 0);
  }
  next();
});

export default mongoose.model('EventReport', eventReportSchema);