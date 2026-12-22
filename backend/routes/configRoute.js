const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getCustomization,
  updateCustomization,
  resetCustomization,
} = require('../controllers/customizationController');

// Optional role gate matching your user model (remove if `protect` already checks admin)
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  if (req.user.role && !['admin', 'superadmin'].includes(String(req.user.role).toLowerCase())) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  return next();
};

// Public read for SSR & storefront hydration
router.get('/', getCustomization);

// Gated write/reset endpoints for dashboard admins
router.put('/', protect, requireAdmin, updateCustomization);
router.post('/reset', protect, requireAdmin, resetCustomization);

module.exports = router;
