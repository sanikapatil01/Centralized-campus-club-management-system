import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.js";

// Existing route modules
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import eventRoutes from "./eventRoutes.js";
import registrationRoutes from "./registrationRoutes.js";
import clubRoutes from "./clubRoutes.js";

// Event controllers – named imports (includes searchMyEventsByTitle)
import {
  getMyEvents,
  coordinatorApproveEvent,
  getPendingEventsForCoordinator,
  searchMyEventsByTitle
} from "../controllers/eventController.js";

// New controllers – wildcard imports
import * as budgetController from "../controllers/budgetController.js";
import * as venueController from "../controllers/venueController.js";
import * as reportController from "../controllers/reportController.js";
import * as suggestionController from "../controllers/suggestionController.js";
import * as attendanceController from "../controllers/attendanceController.js";
import * as notificationController from "../controllers/notificationController.js";

// Club controllers
import { getClubMembers, getMyClub } from "../controllers/clubController.js";

const router = Router();

/* ==================== EXISTING ROUTE MOUNTS ==================== */
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/clubs", clubRoutes);
router.use("/events", eventRoutes);        // handles standard event CRUD
router.use("/registrations", registrationRoutes);

/* ==================== NEW ROUTES (inline to avoid conflicts) ==================== */
// Additional event routes for lead & coordinator
router.get('/events/search', authenticate, authorize('organizer', 'admin'), searchMyEventsByTitle);

router.get("/events/pending-coordinator", authenticate, authorize("coordinator"), getPendingEventsForCoordinator);
router.post("/events/:id/coordinator-approve", authenticate, authorize("coordinator", "admin"), coordinatorApproveEvent);
router.use("/events", eventRoutes);
// Budget requests
router.post("/budget/requests", authenticate, authorize("organizer", "admin"), budgetController.createBudgetRequest);
router.get("/budget/requests/my", authenticate, authorize("organizer"), budgetController.getClubBudgetRequests);
router.get("/budget/requests/pending", authenticate, authorize("coordinator"), budgetController.getPendingBudgetRequestsForCoordinator);
router.put("/budget/:id", authenticate, authorize("coordinator", "admin"), budgetController.updateBudgetStatus);

// Venue requests
router.post("/venue/requests", authenticate, authorize("organizer", "admin"), venueController.createVenueRequest);
router.get("/venue/requests/my", authenticate, authorize("organizer"), venueController.getClubVenueRequests);
router.get("/venue/requests/pending", authenticate, authorize("coordinator"), venueController.getPendingVenueRequestsForCoordinator);
router.put("/venue/:id", authenticate, authorize("coordinator"), venueController.updateVenueStatus);

// Event reports
router.post("/event-reports", authenticate, authorize("organizer", "admin"), reportController.submitEventReport);
router.get("/event-reports/my", authenticate, authorize("organizer"), reportController.getClubReports);
router.get("/event-reports/club", authenticate, authorize("coordinator"), reportController.getAllReportsForCoordinator);

// Event suggestions
router.post("/suggestions", authenticate, authorize("student"), suggestionController.createSuggestion);
router.get("/suggestions/club", authenticate, authorize("organizer"), suggestionController.getClubSuggestions);
router.put("/suggestions/:id", authenticate, authorize("organizer", "admin"), suggestionController.updateSuggestionStatus);

// Attendance
router.post("/attendance/mark", authenticate, authorize("organizer", "admin"), attendanceController.markAttendance);
router.get("/attendance/event/:eventId", authenticate, authorize("organizer", "admin", "coordinator"), attendanceController.getEventAttendance);
router.get("/attendance/my", authenticate, attendanceController.getMyAttendance);

// Notifications
router.get("/notifications", authenticate, notificationController.getUserNotifications);
router.put("/notifications/:id/read", authenticate, notificationController.markAsRead);

// Club members & coordinator's club info
router.get("/clubs/my/members", authenticate, getClubMembers);
router.get("/clubs/my", authenticate, authorize("coordinator"), getMyClub);

export default router;