/**
 * Seed script — populates the database with sample data.
 *
 * Usage:  npm run seed
 *
 * WARNING: this clears existing data in all collections first.
 */
require('dotenv').config();
const mongoose = require('mongoose');

const Menu = require('../models/Menu');
const Table = require('../models/Table');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');
const Inventory = require('../models/Inventory');
const Admin = require('../models/Admin');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // ---- 1. Clear existing data ----
    await Promise.all([
      Menu.deleteMany(),
      Table.deleteMany(),
      Reservation.deleteMany(),
      Order.deleteMany(),
      Inventory.deleteMany(),
      Admin.deleteMany(),
    ]);
    console.log('🧹 Cleared existing collections');

    // ---- 2. Inventory (created first so menu items can reference it) ----
    const inventory = await Inventory.insertMany([
      { itemName: 'Chicken', quantity: 25, unit: 'kg', minimumStockLevel: 5 },
      { itemName: 'Beef', quantity: 15, unit: 'kg', minimumStockLevel: 4 },
      { itemName: 'Rice', quantity: 50, unit: 'kg', minimumStockLevel: 10 },
      { itemName: 'Pasta', quantity: 20, unit: 'kg', minimumStockLevel: 5 },
      { itemName: 'Tomatoes', quantity: 12, unit: 'kg', minimumStockLevel: 3 },
      { itemName: 'Cheese', quantity: 8, unit: 'kg', minimumStockLevel: 2 },
      { itemName: 'Flour', quantity: 30, unit: 'kg', minimumStockLevel: 8 },
      { itemName: 'Cooking Oil', quantity: 18, unit: 'l', minimumStockLevel: 5 },
      { itemName: 'Milk', quantity: 10, unit: 'l', minimumStockLevel: 3 },
      { itemName: 'Sugar', quantity: 9, unit: 'kg', minimumStockLevel: 2 },
      { itemName: 'Coffee Beans', quantity: 4, unit: 'kg', minimumStockLevel: 1 },
      { itemName: 'Lemons', quantity: 40, unit: 'pieces', minimumStockLevel: 10 },
    ]);

    // Quick lookup helper: itemName -> _id
    const inv = Object.fromEntries(inventory.map((i) => [i.itemName, i._id]));
    console.log(`📦 Seeded ${inventory.length} inventory items`);

    // ---- 3. Menu items (ingredients reference inventory) ----
    const menuItems = await Menu.insertMany([
      {
        name: 'Chicken Biryani',
        description: 'Fragrant basmati rice layered with spiced chicken',
        category: 'main-course',
        price: 12.99,
        ingredients: [
          { inventoryItem: inv['Chicken'], quantityRequired: 0.25 },
          { inventoryItem: inv['Rice'], quantityRequired: 0.3 },
          { inventoryItem: inv['Cooking Oil'], quantityRequired: 0.05 },
        ],
      },
      {
        name: 'Beef Burger',
        description: 'Juicy grilled beef patty with cheese in a fresh bun',
        category: 'main-course',
        price: 9.49,
        ingredients: [
          { inventoryItem: inv['Beef'], quantityRequired: 0.2 },
          { inventoryItem: inv['Cheese'], quantityRequired: 0.05 },
          { inventoryItem: inv['Flour'], quantityRequired: 0.1 },
        ],
      },
      {
        name: 'Pasta Alfredo',
        description: 'Creamy alfredo pasta topped with parmesan',
        category: 'main-course',
        price: 10.99,
        ingredients: [
          { inventoryItem: inv['Pasta'], quantityRequired: 0.2 },
          { inventoryItem: inv['Cheese'], quantityRequired: 0.08 },
          { inventoryItem: inv['Milk'], quantityRequired: 0.15 },
        ],
      },
      {
        name: 'Tomato Soup',
        description: 'Slow-simmered tomato soup with herbs',
        category: 'appetizer',
        price: 4.99,
        ingredients: [
          { inventoryItem: inv['Tomatoes'], quantityRequired: 0.3 },
          { inventoryItem: inv['Cooking Oil'], quantityRequired: 0.02 },
        ],
      },
      {
        name: 'Garlic Bread',
        description: 'Toasted bread with garlic butter',
        category: 'side',
        price: 3.49,
        ingredients: [
          { inventoryItem: inv['Flour'], quantityRequired: 0.15 },
          { inventoryItem: inv['Cooking Oil'], quantityRequired: 0.03 },
        ],
      },
      {
        name: 'Chocolate Cake',
        description: 'Rich chocolate layer cake',
        category: 'dessert',
        price: 5.99,
        ingredients: [
          { inventoryItem: inv['Flour'], quantityRequired: 0.12 },
          { inventoryItem: inv['Sugar'], quantityRequired: 0.1 },
          { inventoryItem: inv['Milk'], quantityRequired: 0.1 },
        ],
      },
      {
        name: 'Cappuccino',
        description: 'Espresso with steamed milk foam',
        category: 'beverage',
        price: 3.99,
        ingredients: [
          { inventoryItem: inv['Coffee Beans'], quantityRequired: 0.02 },
          { inventoryItem: inv['Milk'], quantityRequired: 0.12 },
        ],
      },
      {
        name: 'Fresh Lemonade',
        description: 'Hand-squeezed lemonade with a hint of mint',
        category: 'beverage',
        price: 2.99,
        ingredients: [
          { inventoryItem: inv['Lemons'], quantityRequired: 2 },
          { inventoryItem: inv['Sugar'], quantityRequired: 0.03 },
        ],
      },
    ]);
    console.log(`🍽️  Seeded ${menuItems.length} menu items`);

    // ---- 4. Tables ----
    const tables = await Table.insertMany([
      { tableNumber: 1, capacity: 2 },
      { tableNumber: 2, capacity: 2 },
      { tableNumber: 3, capacity: 4 },
      { tableNumber: 4, capacity: 4 },
      { tableNumber: 5, capacity: 6 },
      { tableNumber: 6, capacity: 8 },
    ]);
    console.log(`🪑 Seeded ${tables.length} tables`);

    // ---- 5. A sample reservation (marks table 3 unavailable) ----
    const tomorrow = new Date();
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    tomorrow.setUTCHours(0, 0, 0, 0);

    await Reservation.create({
      customerName: 'Ayesha Khan',
      phone: '+92 300 1234567',
      tableId: tables[2]._id,
      reservationDate: tomorrow,
      reservationTime: '19:30',
      guests: 4,
    });
    await Table.findByIdAndUpdate(tables[2]._id, { isAvailable: false });
    console.log('📅 Seeded 1 sample reservation');

    // ---- 6. Sample orders (one paid today so the daily report has data) ----
    const biryani = menuItems[0];
    const lemonade = menuItems[7];

    await Order.create({
      tableId: tables[0]._id,
      items: [
        { menuItem: biryani._id, name: biryani.name, price: biryani.price, quantity: 2 },
        { menuItem: lemonade._id, name: lemonade.name, price: lemonade.price, quantity: 2 },
      ],
      totalPrice: Math.round((biryani.price * 2 + lemonade.price * 2) * 100) / 100,
      orderStatus: 'completed',
      paymentStatus: 'paid',
    });
    console.log('🧾 Seeded 1 sample order');

    // ---- 7. Default admin ----
    await Admin.create({
      name: 'Super Admin',
      email: process.env.ADMIN_EMAIL || 'admin@restaurant.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    });
    console.log(`👤 Seeded default admin (${process.env.ADMIN_EMAIL || 'admin@restaurant.com'})`);

    console.log('\n✅ Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seed();
