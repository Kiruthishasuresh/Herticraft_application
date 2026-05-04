const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const ActivityLog = require('../models/ActivityLog');

// @desc    Create new order (mock payment)
// @route   POST /api/orders
// @access  Private/Buyer
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // Calculate prices
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.images[0] || '',
        seller: product.seller
      });

      subtotal += product.price * item.quantity;

      // Reduce stock
      product.stock -= item.quantity;
      await product.save();
    }

    const shippingCost = subtotal > 500 ? 0 : 50;
    const tax = Math.round(subtotal * 0.18 * 100) / 100; // 18% GST
    const totalPrice = subtotal + shippingCost + tax;

    // Mock payment - always succeeds
    const paymentResult = {
      id: 'PAY_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      status: 'completed',
      updateTime: new Date().toISOString(),
      email: req.user.email
    };

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentResult,
      subtotal,
      shippingCost,
      tax,
      totalPrice,
      isPaid: true,
      paidAt: Date.now(),
      status: 'placed',
      trackingHistory: [{
        status: 'placed',
        timestamp: Date.now(),
        description: 'Order placed successfully'
      }]
    });

    // Clear user's cart after order
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

    await ActivityLog.create({
      user: req.user._id,
      action: 'ORDER_CREATED',
      details: `Order #${order._id} placed - Total: ₹${totalPrice}`,
      entityType: 'order',
      entityId: order._id
    });

    res.status(201).json({
      order,
      message: '🎉 Payment Successful! Your Heritage Treasure is on the way!'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Order.countDocuments({ user: req.user._id });
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product', 'name images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ orders, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('items.product', 'name images price');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin' &&
      req.user.role !== 'seller'
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get seller's orders
// @route   GET /api/orders/seller/me
// @access  Private/Seller
exports.getSellerOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { 'items.seller': req.user._id };
    if (req.query.status) filter.status = req.query.status;

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .populate('items.product', 'name images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ orders, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status (seller/admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Seller/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['placed', 'packed', 'shipped', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const statusDescriptions = {
      placed: 'Order placed successfully',
      packed: 'Order has been packed and is ready for shipping',
      shipped: 'Order has been shipped and is on the way',
      delivered: 'Order has been delivered successfully',
      cancelled: 'Order has been cancelled'
    };

    order.status = status;
    order.trackingHistory.push({
      status,
      timestamp: Date.now(),
      description: statusDescriptions[status]
    });

    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    await order.save();

    await ActivityLog.create({
      user: req.user._id,
      action: 'ORDER_STATUS_UPDATED',
      details: `Order #${order._id} status updated to ${status}`,
      entityType: 'order',
      entityId: order._id
    });

    res.json({ order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ orders, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
