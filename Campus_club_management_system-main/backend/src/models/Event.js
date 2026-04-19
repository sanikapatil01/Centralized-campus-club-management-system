import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    date: {
      type: Date,
      required: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    clubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Club",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    maxParticipants: {
      type: Number,
      default: 100,
    },

    registrationsCount: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["upcoming", "completed", "cancelled"],
      default: "upcoming",
    },

    imageUrl: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    // Inside eventSchema
approvalStatus: {
  type: String,
  enum: ['pending_coordinator', 'pending_admin', 'approved', 'rejected'],
  default: 'pending_coordinator'
},
coordinatorApproved: { type: Boolean, default: false },
adminApproved: { type: Boolean, default: false },
rejectionReason: String,
venueRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'VenueRequest' },
budgetRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'BudgetRequest' },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);

export default Event;
