import { Router } from "express";
import {
  authenticate,
  authorize,
} from "../middleware/auth.js";
import {
  createEvent,
  deleteEvent,
  getEventById,
  listEventParticipants,
  listEvents,
  updateEvent,
  getMyEvents,
  coordinatorApproveEvent,
  getPendingEventsForCoordinator,
  validateCreateOrUpdateEvent,
  validateEventIdParam,
} from "../controllers/eventController.js";

const router = Router();

/* ---------------- PUBLIC ROUTES ---------------- */
router.get("/", listEvents);

/* ---------------- PROTECTED ROUTES (require authentication) ---------------- */
router.use(authenticate); // all routes below require login

/* ---------------- SPECIFIC ROUTES (MUST come before /:id) ---------------- */
router.get("/my", authorize("organizer", "admin"), getMyEvents);
router.get("/pending/coordinator", authorize("coordinator", "admin"), getPendingEventsForCoordinator);
router.put("/approve/coordinator/:id", authorize("coordinator", "admin"), coordinatorApproveEvent);

/* ---------------- DYNAMIC PARAM ROUTES (catch-all for IDs) ---------------- */
router.get("/:id", validateEventIdParam, getEventById);
router.post("/", authorize("organizer", "admin"), validateCreateOrUpdateEvent, createEvent);
router.put("/:id", authorize("organizer", "admin"), validateEventIdParam, validateCreateOrUpdateEvent, updateEvent);
router.delete("/:id", authorize("organizer", "admin"), validateEventIdParam, deleteEvent);
router.get("/:id/participants", authorize("organizer", "admin"), validateEventIdParam, listEventParticipants);

export default router;