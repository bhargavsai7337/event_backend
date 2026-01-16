const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

// Placeholder - add attendee routes as needed
router.use(authenticate);

router.get('/', (req, res) => {
  res.json({ success: true, message: 'Attendee routes - to be implemented' });
});

module.exports = router;
