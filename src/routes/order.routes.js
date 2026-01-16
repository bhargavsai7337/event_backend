const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

// Placeholder - add order routes as needed
router.use(authenticate);

router.get('/', (req, res) => {
  res.json({ success: true, message: 'Order routes - to be implemented' });
});

module.exports = router;
