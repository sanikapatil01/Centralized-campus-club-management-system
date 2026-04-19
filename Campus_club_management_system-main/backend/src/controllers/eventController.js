import { validationResult, body, param } from "express-validator";
import mongoose from "mongoose";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import Club from "../models/Club.js";
import Notification from "../models/Notification.js";  // <-- added for notifications

/* ---------------- VALIDATIONS ---------------- */
export const validateCreateOrUpdateEvent = [
  body("title")
    .trim()
    .isLength({ min: 3 })
    .withMessage("Title must be at least 3 characters"),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be a string"),

  body("date")
    .isISO8601()
    .withMessage("Invalid date format"),

  body("location")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Location is required"),

  body("clubId")
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error("Invalid club ID");
      }
      return true;
    }),
];

export const validateEventIdParam = [
  param("id").custom((value) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      throw new Error("Invalid event ID");
    }
    return true;
  }),
];

/* ---------------- LIST EVENTS ---------------- */
export async function listEvents(req, res) {
  try {
    const events = await Event.find()
      .sort({ date: 1 })
      .populate("clubId", "name")
      .populate("createdBy", "name role");

    return res.status(200).json({
      success: true,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

/* ---------------- GET SINGLE EVENT ---------------- */
export async function getEventById(req, res) {
  try {
    const event = await Event.findById(req.params.id)
      .populate("clubId", "name description")
      .populate("createdBy", "name");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}
export async function getMyEvents(req, res) {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    const events = await Event.find({ createdBy: userId })
      .populate('clubId', 'name')
      .sort({ date: -1 });
    res.json({ success: true, events });
  } catch (error) {
    console.error('getMyEvents error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}

/* ---------------- GET MY EVENTS (for club lead) ---------------- */

export async function searchMyEventsByTitle(req, res) {
  try {
    const { title } = req.query;
    console.log('[search] title:', title);

    // Validate title
    if (!title || typeof title !== 'string') {
      return res.json({ success: true, event: null });
    }

    // Get user ID from request
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      console.error('[search] No userId in req.user');
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Perform case-insensitive search
    const event = await Event.findOne({
      createdBy: userId,
      title: { $regex: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    }).populate('clubId', 'name');

    console.log('[search] found event:', event ? event.title : 'none');
    return res.json({ success: true, event: event || null });
  } catch (error) {
    console.error('[search] ERROR:', error);
    // Send error details to help debug
    return res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack
    });
  }
}

/* ---------------- COORDINATOR APPROVAL OF EVENT ---------------- */
export async function coordinatorApproveEvent(req, res) {
  try {
    const { id } = req.params;
    const { approve, reason } = req.body;
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });

    // Check that this coordinator is assigned to the event's club
    const club = await Club.findOne({ _id: event.clubId, coordinatorId: req.user.id });
    if (!club && req.user.role !== "admin")
      return res.status(403).json({ success: false, message: "Not authorized" });

    if (approve) {
      event.approvalStatus = "pending_admin";
      event.coordinatorApproved = true;
    } else {
      event.approvalStatus = "rejected";
      event.rejectionReason = reason;
    }
    await event.save();

    // Notify event creator
    await Notification.create({
      userId: event.createdBy,
      type: "event",
      title: approve ? "Event approved by coordinator" : "Event rejected",
      message: approve
        ? "Your event has been forwarded to admin for final approval"
        : `Reason: ${reason}`,
      link: `/lead/events`,
    });

    res.json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/* ---------------- GET PENDING EVENTS FOR COORDINATOR ---------------- */
export async function getPendingEventsForCoordinator(req, res) {
  try {
    const club = await Club.findOne({ coordinatorId: req.user.id });
    if (!club)
      return res.status(403).json({ success: false, message: "No club assigned" });

    const events = await Event.find({
      clubId: club._id,
      approvalStatus: "pending_coordinator",
    }).populate("createdBy", "name");
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

/* ---------------- CREATE EVENT ---------------- */
export async function createEvent(req, res) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }

  try {
    const { clubId } = req.body;

    const club = await Club.findById(clubId);

    if (!club) {
      return res.status(404).json({
        success: false,
        message: "Club not found",
      });
    }

    if (req.user.role === "organizer") {
      if (!req.user.clubId || req.user.clubId.toString() !== clubId) {
        return res.status(403).json({
          success: false,
          message: "Cannot create event for another club",
        });
      }
    }

    const event = await Event.create({
      ...req.body,
      createdBy: req.user.id,
      approvalStatus: "pending_coordinator", // new events need coordinator approval
    });

    // Notify coordinator
    if (club.coordinatorId) {
      await Notification.create({
        userId: club.coordinatorId,
        type: "event",
        title: "New Event Pending Approval",
        message: `${req.user.name} created event: ${event.title}`,
        link: `/coordinator/events/${event._id}`,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Event created successfully",
      event,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

/* ---------------- UPDATE EVENT ---------------- */
export async function updateEvent(req, res) {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (
      req.user.role === "organizer" &&
      event.clubId.toString() !== req.user.clubId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot modify another club's event",
      });
    }

    // Do not allow overwriting computed or audit fields
    const { registrationsCount, createdBy, clubId: newClubId, ...safeBody } = req.body;

    // Admin can change the club; organizer cannot
    if (req.user.role === "admin" && newClubId) {
      safeBody.clubId = newClubId;
    }

    Object.assign(event, safeBody);
    await event.save();

    return res.status(200).json({
      success: true,
      message: "Event updated successfully",
      event,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

/* ---------------- DELETE EVENT ---------------- */
export async function deleteEvent(req, res) {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (
      req.user.role === "organizer" &&
      event.clubId.toString() !== req.user.clubId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot delete another club's event",
      });
    }

    await Registration.deleteMany({ eventId: event._id });
    await event.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

/* ---------------- LIST EVENT PARTICIPANTS ---------------- */
export async function listEventParticipants(req, res) {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    if (
      req.user.role === "organizer" &&
      event.clubId.toString() !== req.user.clubId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const participants = await Registration.find({
      eventId: event._id,
      status: "registered",
    }).populate("userId", "name email");

    return res.status(200).json({
      success: true,
      participants,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}