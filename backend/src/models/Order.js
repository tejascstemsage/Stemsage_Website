const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    productTitle: {
      type: String,
      required: true
    },
    unitPrice: {
      type: Number,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      max: [20, 'Quantity cannot exceed 20']
    },
    totalAmount: {
      type: Number,
      required: true
    },
    customer: {
      name: {
        type: String,
        required: true,
        trim: true,
        maxlength: [100, 'Customer name cannot exceed 100 characters']
      },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
      },
      phone: {
        type: String,
        required: true
      }
    },
    shippingAddress: {
      line1: {
        type: String,
        required: true,
        trim: true,
        maxlength: [200, 'Address line 1 cannot exceed 200 characters']
      },
      line2: {
        type: String,
        default: '',
        trim: true,
        maxlength: [200, 'Address line 2 cannot exceed 200 characters']
      },
      city: {
        type: String,
        required: true,
        trim: true,
        maxlength: [100, 'City cannot exceed 100 characters']
      },
      state: {
        type: String,
        required: true,
        trim: true,
        maxlength: [100, 'State cannot exceed 100 characters']
      },
      pincode: {
        type: String,
        required: true
      },
      country: {
        type: String,
        default: 'India'
      }
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    status: {
      type: String,
      enum: ['new', 'confirmed', 'paid', 'shipped', 'delivered', 'cancelled'],
      default: 'new'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'review', 'paid', 'failed'], // review: a screenshot is waiting for an admin
      default: 'pending'
    },
    paymentReason: { type: String, maxlength: 500 }, // why a payment was not accepted
    payToken: { type: String, select: false, index: { unique: true, sparse: true } }, // opens the customer's payment page
    proofs: [{ reference: String, at: Date }], // the pictures are in PaymentProof, with the same _id
    courier: { type: String, trim: true, maxlength: 100 },
    trackingNumber: { type: String, trim: true, maxlength: 100 },
    // what the team changed or wrote
    history: [
      {
        type: { type: String, enum: ['update', 'note'], required: true },
        text: { type: String, required: true, maxlength: 2500 },
        emailed: Boolean,
        by: String,
        at: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);
// Generate unique order number: SS-YYYYMMDD-XXXX (where XXXX is 4 random chars)
module.exports = mongoose.model('Order', orderSchema);