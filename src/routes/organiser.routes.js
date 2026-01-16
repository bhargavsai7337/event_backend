const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

// Placeholder - add organiser routes as needed
router.use(authenticate);

router.get('/', (req, res) => {
  res.json({ success: true, message: 'Organiser routes - to be implemented' });
});

module.exports = router;
