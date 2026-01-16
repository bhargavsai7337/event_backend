const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

// Placeholder - add user routes as needed
router.use(authenticate);

router.get('/profile', (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

module.exports = router;
