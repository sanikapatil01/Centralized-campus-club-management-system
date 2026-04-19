import VenueRequest from '../models/VenueRequest.js';
import Notification from '../models/Notification.js';
import Club from '../models/Club.js';

export async function createVenueRequest(req, res) {
  try {
    const { eventId, venueName, dateNeeded, durationHours, purpose } = req.body;
    const clubId = req.user.clubId;
    if (!clubId) return res.status(400).json({ success: false, message: 'No club associated' });

    const request = await VenueRequest.create({
      clubId,
      eventId: eventId || null,
      requestedBy: req.user.id,
      venueName,
      dateNeeded,
      durationHours,
      purpose
    });

    const club = await Club.findById(clubId).populate('coordinatorId');
    if (club?.coordinatorId) {
      await Notification.create({
        userId: club.coordinatorId._id,
        type: 'venue',
        title: 'New Venue Request',
        message: `${req.user.name} requested venue: ${venueName}`,
        link: `/coordinator/venue/${request._id}`
      });
    }
    res.status(201).json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getClubVenueRequests(req, res) {
  try {
    const requests = await VenueRequest.find({ clubId: req.user.clubId }).sort('-createdAt');
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getPendingVenueRequestsForCoordinator(req, res) {
  try {
    const club = await Club.findOne({ coordinatorId: req.user.id });
    if (!club) return res.status(403).json({ success: false, message: 'No club assigned' });
    const requests = await VenueRequest.find({ clubId: club._id, status: 'pending' }).populate('eventId requestedBy', 'title name');
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateVenueStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, feedback } = req.body;
    const request = await VenueRequest.findById(id);
    if (!request) return res.status(404).json({ success: false });

    if (req.user.role === 'coordinator') {
      const club = await Club.findOne({ coordinatorId: req.user.id });
      if (!club || club._id.toString() !== request.clubId.toString())
        return res.status(403).json({ success: false });
      request.status = status;
      request.coordinatorFeedback = feedback;
      await request.save();
    } else {
      return res.status(403).json({ success: false });
    }

    await Notification.create({
      userId: request.requestedBy,
      type: 'venue',
      title: `Venue Request ${status}`,
      message: feedback || `Your venue request has been ${status}`
    });
    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}