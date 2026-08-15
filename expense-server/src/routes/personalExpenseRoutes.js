const express = require('express');
const personalExpenseController = require('../controllers/personalExpenseController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Personal expenses are private to the signed-in user, so authentication is
// all that is needed here. There is no RBAC check: every role manages their
// own records, and the DAO scopes every query by the caller's email.
router.use(authMiddleware.protect);

router.get('/categories', personalExpenseController.getCategories);
router.get('/summary', personalExpenseController.summary);
router.post('/', personalExpenseController.create);
router.get('/', personalExpenseController.list);
router.put('/:expenseId', personalExpenseController.update);
router.delete('/:expenseId', personalExpenseController.delete);

module.exports = router;
