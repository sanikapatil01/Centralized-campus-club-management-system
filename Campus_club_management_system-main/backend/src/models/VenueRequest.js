import mongoose from 'mongoose';

const venueRequestSchema = new mongoose.Schema({
  clubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  venueName: { type: String, required: true },
  dateNeeded: { type: Date, required: true },
  durationHours: Number,
  purpose: String,
  status: {
    type: String,
    enum: ['pending', 'coordinator_approved', 'admin_approved', 'rejected'],
    default: 'pending'
  },
  coordinatorFeedback: String
}, { timestamps: true });

export default mongoose.model('VenueRequest', venueRequestSchema);