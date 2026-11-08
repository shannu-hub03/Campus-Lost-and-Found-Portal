const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: [true, 'Item reference is required']
    },
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Claimant user is required']
    },
    proofDetails: {
      type: String,
      required: [
        true,
        'Please describe proof of ownership (e.g. unique scratches, stickers, contents, invoice, serial number)'
      ],
      maxlength: [1000, 'Proof details cannot exceed 1000 characters']
    },
    contactPhone: {
      type: String,
      required: [true, 'Please provide contact phone number for claim verification'],
      trim: true
    },
    contactEmail: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    reviewNote: {
      type: String,
      default: '',
      maxlength: [500, 'Review note cannot exceed 500 characters']
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Claim', claimSchema);
