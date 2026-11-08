const express = require('express');
const router = express.Router();
const {
  getItems,
  getRecentItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  getMyItems,
  getSmartMatches
} = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', getItems);
router.get('/recent', getRecentItems);

// Protected routes (must be defined before /:id to prevent route collision)
router.get('/my-items', protect, getMyItems);

router.get('/:id', getItemById);
router.get('/:id/matches', getSmartMatches);

router.post('/', protect, upload.single('image'), createItem);
router.put('/:id', protect, upload.single('image'), updateItem);
router.delete('/:id', protect, deleteItem);

module.exports = router;
