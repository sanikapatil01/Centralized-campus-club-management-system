const router = require("express").Router();
const auth = require("../middleware/authMiddleware");

const {
  requestBudget,
  getBudgets,
  approveBudget
} = require("../controllers/budgetController");

router.post("/", auth, requestBudget);
router.get("/", auth, getBudgets);
router.put("/approve/:id", auth, approveBudget);

module.exports = router;