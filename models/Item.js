const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide an item title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    type: {
      type: String,
      required: [true, 'Please specify listing type (lost or found)'],
      enum: ['lost', 'found']
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
        'Electronics',
        'Books & Stationery',
        'ID Cards & Wallets',
        'Keys',
        'Clothing & Accessories',
        'Bags & Backpacks',
        'Water Bottles',
        'Sports Equipment',
        'Others'
      ]
    },
    description: {
      type: String,
      required: [true, 'Please provide a detailed description'],
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    location: {
      building: {
        type: String,
        required: [true, 'Please select campus building / location'],
        enum: [
          'Aryabhata Central Library',
          'Ramanujan Science Block',
          'Sarojini Dining Hall',
          'Tagore Auditorium',
          'Newton Engineering Labs',
          'Kalam Student Residence',
          'Sports Complex & Gym',
          'Admin & Academic Block',
          'Campus Grounds / Parking'
        ]
      },
      specificArea: {
        type: String,
        trim: true,
        default: ''
      }
    },
    date: {
      type: Date,
      required: [true, 'Please specify the date when item was lost or found'],
      default: Date.now
    },
    imageUrl: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['open', 'claimed', 'resolved'],
      default: 'open'
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    contactPhone: {
      type: String,
      trim: true,
      default: ''
    },
    contactEmail: {
      type: String,
      trim: true,
      default: ''
    },
    claimCount: {
      type: Number,
      default: 0
    },
    tags: [
      {
        type: String,
        trim: true
      }
    ]
  },
  {
    timestamps: true
  }
);

// Text index for keyword search across title, description, and specificArea
itemSchema.index({
  title: 'text',
  description: 'text',
  'location.specificArea': 'text',
  tags: 'text'
});

module.exports = mongoose.model('Item', itemSchema);
