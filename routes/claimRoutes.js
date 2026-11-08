const express = require('express');
const router = express.Router();
const {
  createClaim,
  getClaimsForItem,
  getMyClaims,
  getAllClaims,
  updateClaimStatus
} = require('../controllers/claimController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createClaim);
router.get('/my-claims', protect, getMyClaims);
router.get('/item/:itemId', protect, getClaimsForItem);
router.get('/', protect, authorize('admin'), getAllClaims);
router.put('/:id/status', protect, updateClaimStatus);

module.exports = router;
