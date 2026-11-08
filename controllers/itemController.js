const { Item, User, Notification } = require('../services/dbService');
const fs = require('fs');
const path = require('path');

// Helper function to find smart matches between lost and found items
async function checkSmartMatches(newItem) {
  try {
    const oppositeType = newItem.type === 'lost' ? 'found' : 'lost';
    const candidates = await Item.find({
      type: oppositeType,
      category: newItem.category,
      status: 'open'
    });

    const keywords = newItem.title.toLowerCase().split(/\s+/).filter(w => w.length > 2);

    for (const match of candidates) {
      if (match._id.toString() === newItem._id.toString()) continue;
      
      const matchTitle = match.title.toLowerCase();
      const matchDesc = match.description.toLowerCase();
      const hasKeywordMatch = keywords.some(k => matchTitle.includes(k) || matchDesc.includes(k));

      if (hasKeywordMatch || match.location.building === newItem.location.building) {
        // Send notification to the user of the existing post
        await Notification.create({
          recipient: match.postedBy,
          title: 'Potential Match Found on Campus!',
          message: `A new ${newItem.type} item "${newItem.title}" was reported at ${newItem.location.building} that matches your listing "${match.title}".`,
          type: 'match_alert',
          relatedItem: newItem._id
        });

        // Send notification to the author of the new post
        await Notification.create({
          recipient: newItem.postedBy,
          title: 'Potential Existing Match Found!',
          message: `An existing ${match.type} item "${match.title}" at ${match.location.building} might match your item. Check it out!`,
          type: 'match_alert',
          relatedItem: match._id
        });
        break; // Notify about the best first candidate
      }
    }
  } catch (err) {
    console.error('Smart match evaluation warning:', err.message);
  }
}

// @desc    Get all items with search, filter, and sorting
// @route   GET /api/items
// @access  Public
exports.getItems = async (req, res, next) => {
  try {
    const {
      keyword,
      type,
      category,
      building,
      status,
      sort,
      page = 1,
      limit = 20
    } = req.query;

    const query = {};

    if (type && ['lost', 'found'].includes(type.toLowerCase())) {
      query.type = type.toLowerCase();
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (building && building !== 'All') {
      query['location.building'] = building;
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (keyword && keyword.trim() !== '') {
      query.$text = { $search: keyword.trim() };
    }

    // Determine sort
    let sortCriteria = '-createdAt'; // Default newest
    if (sort === 'oldest') sortCriteria = 'createdAt';
    if (sort === 'date-desc') sortCriteria = '-date';
    if (sort === 'date-asc') sortCriteria = 'date';

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const items = await Item.find(query)
      .sort(sortCriteria)
      .skip(skip)
      .limit(limitNum)
      .populate('postedBy', 'name email role department');

    const total = await Item.countDocuments(query);

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      items
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recent items for home page
// @route   GET /api/items/recent
// @access  Public
exports.getRecentItems = async (req, res, next) => {
  try {
    const items = await Item.find({ status: 'open' })
      .sort('-createdAt')
      .limit(6)
      .populate('postedBy', 'name email department');

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single item by ID
// @route   GET /api/items/:id
// @access  Public
exports.getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('postedBy', 'name email phone studentId department role');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    res.status(200).json({
      success: true,
      item
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new lost/found item report
// @route   POST /api/items
// @access  Private
exports.createItem = async (req, res, next) => {
  try {
    const {
      title,
      type,
      category,
      description,
      building,
      specificArea,
      date,
      contactPhone,
      contactEmail,
      tags
    } = req.body;

    // Validation
    if (!title || !type || !category || !description || !building) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, type (lost/found), category, description, and campus building.'
      });
    }

    if (!['lost', 'found'].includes(type.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Type must be either 'lost' or 'found'."
      });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = '/uploads/' + req.file.filename;
    } else if (req.body.imageUrl) {
      imageUrl = req.body.imageUrl;
    }

    // Parse tags if string or array
    let parsedTags = [];
    if (typeof tags === 'string') {
      parsedTags = tags.split(',').map(t => t.trim()).filter(Boolean);
    } else if (Array.isArray(tags)) {
      parsedTags = tags;
    }

    const itemData = {
      title: title.trim(),
      type: type.toLowerCase(),
      category,
      description: description.trim(),
      location: {
        building,
        specificArea: specificArea ? specificArea.trim() : ''
      },
      date: date ? new Date(date) : new Date(),
      imageUrl,
      postedBy: req.user._id,
      contactPhone: contactPhone || req.user.phone || '',
      contactEmail: contactEmail || req.user.email || '',
      tags: parsedTags,
      status: 'open'
    };

    const item = await Item.create(itemData);

    // Asynchronously trigger intelligent match detection
    checkSmartMatches(item);

    res.status(201).json({
      success: true,
      message: `${type === 'lost' ? 'Lost' : 'Found'} item reported successfully!`,
      item
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update item (owner or admin only)
// @route   PUT /api/items/:id
// @access  Private
exports.updateItem = async (req, res, next) => {
  try {
    let item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    // Check ownership or admin status
    const isOwner = item.postedBy.toString() === req.user._id.toString() ||
                    (item.postedBy._id && item.postedBy._id.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this listing.'
      });
    }

    const updates = { ...req.body };
    if (req.file) {
      updates.imageUrl = '/uploads/' + req.file.filename;
    }

    // Nest location fields properly if building/specificArea provided flat
    if (updates.building || updates.specificArea) {
      updates.location = {
        building: updates.building || item.location.building,
        specificArea: updates.specificArea !== undefined ? updates.specificArea : item.location.specificArea
      };
      delete updates.building;
      delete updates.specificArea;
    }

    const updatedItem = await Item.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Item updated successfully.',
      item: updatedItem
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete item (owner or admin only)
// @route   DELETE /api/items/:id
// @access  Private
exports.deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    // Check ownership or admin status
    const isOwner = item.postedBy.toString() === req.user._id.toString() ||
                    (item.postedBy._id && item.postedBy._id.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing.'
      });
    }

    await Item.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Item listing deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get items posted by current user
// @route   GET /api/items/my-items
// @access  Private
exports.getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ postedBy: req.user._id }).sort('-createdAt');
    res.status(200).json({
      success: true,
      count: items.length,
      items
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get smart match recommendations for an item
// @route   GET /api/items/:id/matches
// @access  Public
exports.getSmartMatches = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const oppositeType = item.type === 'lost' ? 'found' : 'lost';
    const candidates = await Item.find({
      type: oppositeType,
      category: item.category,
      status: 'open'
    }).populate('postedBy', 'name email department');

    const keywords = item.title.toLowerCase().split(/\s+/).filter(w => w.length > 2);

    const scoredMatches = candidates
      .filter(c => c._id.toString() !== item._id.toString())
      .map(candidate => {
        let score = 0;
        const cTitle = candidate.title.toLowerCase();
        const cDesc = candidate.description.toLowerCase();

        // Keyword overlap
        keywords.forEach(k => {
          if (cTitle.includes(k)) score += 3;
          if (cDesc.includes(k)) score += 1;
        });

        // Same building
        if (candidate.location.building === item.location.building) score += 4;

        return { item: candidate, matchScore: score };
      })
      .filter(m => m.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore)
      .map(m => m.item);

    res.status(200).json({
      success: true,
      count: scoredMatches.length,
      matches: scoredMatches.slice(0, 5)
    });
  } catch (err) {
    next(err);
  }
};
