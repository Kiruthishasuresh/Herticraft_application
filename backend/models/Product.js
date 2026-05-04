const mongoose = require('mongoose');

// Product schema for artisan marketplace items
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Pottery', 'Textiles', 'Jewelry', 'Woodwork',
      'Paintings', 'Sculptures', 'Metalwork', 'Leather',
      'Embroidery', 'Basketry', 'Glasswork', 'Other'
    ]
  },
  images: [{
    type: String // URLs to product images
  }],
  videoUrl: {
    type: String,
    default: ''
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Rating aggregation
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 0
  },
  // Product status
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  // Tags for search
  tags: [{
    type: String,
    trim: true
  }],
  // Material & origin info
  material: {
    type: String,
    default: ''
  },
  origin: {
    type: String,
    default: ''
  },
  // Dimensions
  weight: {
    type: String,
    default: ''
  },
  dimensions: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for search and filtering
productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ seller: 1 });
productSchema.index({ price: 1 });
productSchema.index({ averageRating: -1 });

module.exports = mongoose.model('Product', productSchema);
