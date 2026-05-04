const Cart = require('../models/Cart');
const Product = require('../models/Product');

exports.getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'name price images stock seller');
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    let totalItems = 0, totalPrice = 0;
    const validItems = cart.items.filter(i => i.product);
    validItems.forEach(i => { totalItems += i.quantity; totalPrice += i.product.price * i.quantity; });

    res.json({ cart: { ...cart.toObject(), items: validItems }, totalItems, totalPrice: Math.round(totalPrice * 100) / 100 });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    const idx = cart.items.findIndex(i => i.product.toString() === productId);
    if (idx > -1) cart.items[idx].quantity += quantity;
    else cart.items.push({ product: productId, quantity });

    await cart.save();
    cart = await Cart.findById(cart._id).populate('items.product', 'name price images stock');
    res.json({ cart, message: 'Item added to cart' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) return res.status(400).json({ message: 'Quantity must be at least 1' });
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    const idx = cart.items.findIndex(i => i.product.toString() === req.params.productId);
    if (idx === -1) return res.status(404).json({ message: 'Item not in cart' });
    cart.items[idx].quantity = quantity;
    await cart.save();
    const updated = await Cart.findById(cart._id).populate('items.product', 'name price images stock');
    res.json({ cart: updated });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId);
    await cart.save();
    const updated = await Cart.findById(cart._id).populate('items.product', 'name price images stock');
    res.json({ cart: updated, message: 'Item removed from cart' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    res.json({ message: 'Cart cleared' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};
