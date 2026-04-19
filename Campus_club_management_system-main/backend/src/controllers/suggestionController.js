import EventSuggestion from '../models/EventSuggestion.js';
import Notification from '../models/Notification.js';
import Club from '../models/Club.js';

export async function createSuggestion(req, res) {
  try {
    const { title, description, proposedDate } = req.body;
    const clubId = req.user.clubId;
    if (!clubId) return res.status(400).json({ success: false, message: 'You are not a member of any club' });

    const suggestion = await EventSuggestion.create({
      clubId,
      suggestedBy: req.user.id,
      title,
      description,
      proposedDate: proposedDate || null
    });

    const club = await Club.findById(clubId).populate('organizerId');
    if (club?.organizerId) {
      await Notification.create({
        userId: club.organizerId._id,
        type: 'suggestion',
        title: 'New Event Suggestion',
        message: `${req.user.name} suggested: ${title}`,
        link: `/lead/suggestions`
      });
    }
    res.status(201).json({ success: true, suggestion });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getClubSuggestions(req, res) {
  try {
    const suggestions = await EventSuggestion.find({ clubId: req.user.clubId }).populate('suggestedBy', 'name email').sort('-createdAt');
    res.json({ success: true, suggestions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateSuggestionStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;
    const suggestion = await EventSuggestion.findById(id);
    if (!suggestion) return res.status(404).json({ success: false });

    if (req.user.role !== 'admin' && suggestion.clubId.toString() !== req.user.clubId?.toString())
      return res.status(403).json({ success: false });

    suggestion.status = status;
    suggestion.leadComment = comment;
    await suggestion.save();

    await Notification.create({
      userId: suggestion.suggestedBy,
      type: 'suggestion',
      title: `Suggestion ${status}`,
      message: comment || `Your event suggestion has been ${status}`,
      link: `/member/suggestions`
    });
    res.json({ success: true, suggestion });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}