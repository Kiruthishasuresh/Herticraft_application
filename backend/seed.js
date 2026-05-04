const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const connectDB = require('./config/db');

const seedData = async () => {
  await connectDB();
  
  // Clear existing data
  await User.deleteMany({});
  await Product.deleteMany({});
  await Order.deleteMany({});

  console.log('🗑️  Cleared existing data');

  // Create admin
  const admin = await User.create({
    name: 'Admin HeritCraft',
    email: 'admin@heritcraft.com',
    password: 'admin123',
    role: 'admin',
    isApproved: true
  });

  // Create sellers
  const seller1 = await User.create({
    name: 'Artisan Kumar',
    email: 'seller1@heritcraft.com',
    password: 'seller123',
    role: 'seller',
    shopName: 'Kumar Heritage Crafts',
    shopDescription: 'Traditional handmade crafts from Tamil Nadu',
    isApproved: true,
    phone: '9876543210'
  });

  const seller2 = await User.create({
    name: 'Craftswoman Priya',
    email: 'seller2@heritcraft.com',
    password: 'seller123',
    role: 'seller',
    shopName: 'Priya Art Studio',
    shopDescription: 'Hand-painted artwork and textiles',
    isApproved: true,
    phone: '9876543211'
  });

  // Create buyers
  const buyer1 = await User.create({
    name: 'Rajesh Buyer',
    email: 'buyer@heritcraft.com',
    password: 'buyer123',
    role: 'buyer',
    phone: '9876543212'
  });

  console.log('👤 Users created');

  // Create products
  const products = await Product.insertMany([
    { name: 'Handcrafted Bronze Nataraja', description: 'Exquisite bronze Nataraja statue handcrafted by master artisans of Swamimalai, Tamil Nadu. Each piece takes 3-4 weeks to complete using the lost-wax technique.', price: 4500, category: 'Sculptures', images: ['https://images.unsplash.com/photo-1567591370504-83a1b5b9e5e6?w=400'], stock: 15, seller: seller1._id, isFeatured: true, material: 'Bronze', origin: 'Tamil Nadu', tags: ['bronze', 'nataraja', 'statue', 'heritage'] },
    { name: 'Kalamkari Hand-painted Saree', description: 'Beautiful Kalamkari hand-painted cotton saree featuring mythological motifs. Each saree is a unique piece of art.', price: 3200, category: 'Textiles', images: ['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400'], stock: 20, seller: seller2._id, isFeatured: true, material: 'Cotton', origin: 'Andhra Pradesh', tags: ['kalamkari', 'saree', 'handpainted'] },
    { name: 'Terracotta Horse', description: 'Traditional Bankura terracotta horse, a symbol of Bengali craft heritage. Handmade using age-old techniques.', price: 1800, category: 'Pottery', images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'], stock: 30, seller: seller1._id, isFeatured: true, material: 'Terracotta', origin: 'West Bengal', tags: ['terracotta', 'horse', 'bankura'] },
    { name: 'Kundan Necklace Set', description: 'Royal Kundan necklace set with matching earrings. Traditional Rajasthani craftsmanship with semi-precious stones.', price: 8500, category: 'Jewelry', images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400'], stock: 10, seller: seller2._id, isFeatured: true, material: 'Kundan, Gold-plated', origin: 'Rajasthan', tags: ['kundan', 'necklace', 'jewelry', 'rajasthani'] },
    { name: 'Sandalwood Carved Elephant', description: 'Intricately carved sandalwood elephant from Karnataka. The natural fragrance of sandalwood makes it a premium decorative piece.', price: 5200, category: 'Woodwork', images: ['https://images.unsplash.com/photo-1602928309532-b7d1c1c3f4e0?w=400'], stock: 8, seller: seller1._id, isFeatured: true, material: 'Sandalwood', origin: 'Karnataka', tags: ['sandalwood', 'elephant', 'carved', 'woodwork'] },
    { name: 'Madhubani Painting', description: 'Original Madhubani painting on handmade paper, depicting scenes from nature. Mithila art tradition from Bihar.', price: 2800, category: 'Paintings', images: ['https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=400'], stock: 12, seller: seller2._id, material: 'Natural dyes on paper', origin: 'Bihar', tags: ['madhubani', 'painting', 'mithila'] },
    { name: 'Bidriware Vase', description: 'Silver-inlaid Bidriware vase from Bidar, Karnataka. Ancient metalwork technique with zinc and copper alloy.', price: 6800, category: 'Metalwork', images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400'], stock: 5, seller: seller1._id, isFeatured: true, material: 'Zinc-copper alloy with silver inlay', origin: 'Karnataka', tags: ['bidriware', 'vase', 'metalwork'] },
    { name: 'Pashmina Shawl', description: 'Authentic hand-woven Pashmina shawl from Kashmir. Made from the finest cashmere wool with intricate embroidery.', price: 12000, category: 'Textiles', images: ['https://images.unsplash.com/photo-1601244005535-a48d21d951ac?w=400'], stock: 7, seller: seller2._id, isFeatured: true, material: 'Cashmere Wool', origin: 'Kashmir', tags: ['pashmina', 'shawl', 'kashmir', 'cashmere'] },
    { name: 'Jute Embroidered Bag', description: 'Eco-friendly jute bag with traditional Indian embroidery patterns. Perfect blend of utility and heritage.', price: 650, category: 'Embroidery', images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400'], stock: 50, seller: seller1._id, material: 'Jute', origin: 'West Bengal', tags: ['jute', 'bag', 'embroidery', 'ecofriendly'] },
    { name: 'Blue Pottery Plate Set', description: 'Set of 4 handcrafted blue pottery plates from Jaipur. Traditional Turko-Persian art form with vibrant blue designs.', price: 2400, category: 'Pottery', images: ['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=400'], stock: 18, seller: seller2._id, material: 'Quartz powder, glass', origin: 'Rajasthan', tags: ['blue pottery', 'jaipur', 'plates'] },
    { name: 'Leather Puppet', description: 'Tholpavakoothu shadow leather puppet from Kerala. An ancient art form used in temple rituals.', price: 1200, category: 'Leather', images: ['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400'], stock: 25, seller: seller1._id, material: 'Goat leather', origin: 'Kerala', tags: ['puppet', 'leather', 'shadow', 'kerala'] },
    { name: 'Bamboo Basket Collection', description: 'Set of 3 handwoven bamboo baskets from Northeast India. Tribal art meets functional design.', price: 950, category: 'Basketry', images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400'], stock: 35, seller: seller2._id, material: 'Bamboo', origin: 'Assam', tags: ['bamboo', 'basket', 'tribal', 'northeast'] }
  ]);

  console.log(`🎨 ${products.length} products created`);

  // Create sample orders
  await Order.create({
    user: buyer1._id,
    items: [
      { product: products[0]._id, name: products[0].name, price: products[0].price, quantity: 1, image: products[0].images[0], seller: seller1._id },
      { product: products[1]._id, name: products[1].name, price: products[1].price, quantity: 2, image: products[1].images[0], seller: seller2._id }
    ],
    shippingAddress: { fullName: 'Rajesh Buyer', phone: '9876543212', street: '123 Heritage Lane', city: 'Chennai', state: 'Tamil Nadu', zipCode: '600001', country: 'India' },
    paymentMethod: 'upi',
    paymentResult: { id: 'PAY_SEED_001', status: 'completed', updateTime: new Date().toISOString(), email: 'buyer@heritcraft.com' },
    subtotal: 10900, shippingCost: 0, tax: 1962, totalPrice: 12862,
    isPaid: true, paidAt: new Date(), status: 'delivered', isDelivered: true, deliveredAt: new Date(),
    trackingHistory: [
      { status: 'placed', timestamp: new Date(Date.now() - 7 * 86400000), description: 'Order placed' },
      { status: 'packed', timestamp: new Date(Date.now() - 5 * 86400000), description: 'Order packed' },
      { status: 'shipped', timestamp: new Date(Date.now() - 3 * 86400000), description: 'Order shipped' },
      { status: 'delivered', timestamp: new Date(Date.now() - 1 * 86400000), description: 'Order delivered' }
    ]
  });

  console.log('📦 Sample orders created');
  console.log('\n✅ Seed complete! Login credentials:');
  console.log('Admin:  admin@heritcraft.com / admin123');
  console.log('Seller: seller1@heritcraft.com / seller123');
  console.log('Seller: seller2@heritcraft.com / seller123');
  console.log('Buyer:  buyer@heritcraft.com / buyer123');

  process.exit(0);
};

seedData().catch(err => { console.error(err); process.exit(1); });
