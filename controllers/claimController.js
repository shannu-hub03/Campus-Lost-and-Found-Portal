const { Claim, Item, User, Notification } = require('../services/dbService');

// @desc    Submit a claim for an item
// @route   POST /api/claims
// @access  Private
exports.createClaim = async (req, res, next) => {
  try {
    const { itemId, proofDetails, contactPhone, contactEmail } = req.body;

    if (!itemId || !proofDetails || !contactPhone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide item ID, proof of ownership details, and contact phone number.'
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    // Disallow claiming own item
    const ownerId = item.postedBy._id ? item.postedBy._id.toString() : item.postedBy.toString();
    if (ownerId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot submit a claim for an item that you reported yourself.'
      });
    }

    // Check if item is already resolved
    if (item.status === 'resolved') {
      return res.status(400).json({
        success: false,
        message: 'This item has already been marked as resolved and recovered.'
      });
    }

    // Check if claimant already has an active claim
    const existingClaim = await Claim.findOne({
      item: itemId,
      claimant: req.user._id,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: `You already have an active claim (${existingClaim.status}) submitted for this item.`
      });
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user._id,
      proofDetails: proofDetails.trim(),
      contactPhone: contactPhone.trim(),
      contactEmail: contactEmail || req.user.email,
      status: 'pending'
    });

    // Increment claimCount on the item
    await Item.findByIdAndUpdate(itemId, {
      $inc: { claimCount: 1 },
      status: 'claimed'
    });

    // Notify item owner
    await Notification.create({
      recipient: ownerId,
      title: 'New Ownership Claim Received',
      message: `${req.user.name} submitted a claim for "${item.title}". Please review their proof in your dashboard.`,
      type: 'claim_received',
      relatedItem: item._id
    });

    res.status(201).json({
      success: true,
      message: 'Claim submitted successfully! The reporter will review your proof.',
      claim
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get claims for a specific item (for item owner or admin)
// @route   GET /api/claims/item/:itemId
// @access  Private
exports.getClaimsForItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const ownerId = item.postedBy._id ? item.postedBy._id.toString() : item.postedBy.toString();
    const isOwner = ownerId === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the item owner or an admin can review claims for this item.'
      });
    }

    const claims = await Claim.find({ item: req.params.itemId })
      .populate('claimant', 'name email phone studentId department')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all claims submitted by current user
// @route   GET /api/claims/my-claims
// @access  Private
exports.getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .populate('item')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all claims across the campus (Admin only)
// @route   GET /api/claims
// @access  Private (Admin)
exports.getAllClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({})
      .populate('item')
      .populate('claimant', 'name email studentId phone department')
      .populate('reviewedBy', 'name email role')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update claim status (approve or reject)
// @route   PUT /api/claims/:id/status
// @access  Private (Item Owner or Admin)
exports.updateClaimStatus = async (req, res, next) => {
  try {
    const { status, reviewNote } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be either 'approved' or 'rejected'."
      });
    }

    const claim = await Claim.findById(req.params.id)
      .populate('item')
      .populate('claimant');

    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found.' });
    }

    const item = await Item.findById(claim.item._id || claim.item);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Associated item not found.' });
    }

    const ownerId = item.postedBy._id ? item.postedBy._id.toString() : item.postedBy.toString();
    const isOwner = ownerId === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only the item reporter or an admin can update claim status.'
      });
    }

    const updatedClaim = await Claim.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewNote: reviewNote || '',
        reviewedBy: req.user._id,
        reviewedAt: new Date()
      },
      { new: true }
    );

    const claimantId = claim.claimant._id ? claim.claimant._id.toString() : claim.claimant.toString();

    if (status === 'approved') {
      // Mark item as resolved
      await Item.findByIdAndUpdate(item._id, { status: 'resolved' });

      // Notify the winning claimant
      await Notification.create({
        recipient: claimantId,
        title: 'Claim Approved! 🎉',
        message: `Your claim for "${item.title}" was approved by ${req.user.name}. You can contact them directly to arrange pickup.`,
        type: 'claim_status',
        relatedItem: item._id
      });

      // Reject all other pending claims on this item
      const otherClaims = await Claim.find({
        item: item._id,
        _id: { $ne: claim._id },
        status: 'pending'
      });

      for (const other of otherClaims) {
        await Claim.findByIdAndUpdate(other._id, {
          status: 'rejected',
          reviewNote: 'Another claimant’s proof of ownership was verified and accepted.'
        });

        const otherClaimantId = other.claimant._id ? other.claimant._id.toString() : other.claimant.toString();
        await Notification.create({
          recipient: otherClaimantId,
          title: 'Claim Update: Closed',
          message: `The item "${item.title}" has been claimed and resolved with another owner.`,
          type: 'claim_status',
          relatedItem: item._id
        });
      }
    } else {
      // Rejection
      // Check if any other claims are still pending
      const remainingPending = await Claim.countDocuments({
        item: item._id,
        _id: { $ne: claim._id },
        status: 'pending'
      });

      if (remainingPending === 0) {
        await Item.findByIdAndUpdate(item._id, { status: 'open' });
      }

      await Notification.create({
        recipient: claimantId,
        title: 'Claim Status: Not Approved',
        message: `Your claim for "${item.title}" was rejected. Note: ${reviewNote || 'Insufficient proof provided.'}`,
        type: 'claim_status',
        relatedItem: item._id
      });
    }

    res.status(200).json({
      success: true,
      message: `Claim status has been successfully updated to ${status}.`,
      claim: updatedClaim
    });
  } catch (err) {
    next(err);
  }
};
