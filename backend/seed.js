import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import mongoose from "mongoose";
import User from "./model/user.model.js";
import Category from "./model/categoryModel.js";
import Restaurant from "./model/restaurant.model.js";
import Food from "./model/FoodModel.js";
import Coupon from "./model/coupon.model.js";
import Order from "./model/order.Model.js";
import Review from "./model/review.model.js";
import Payment from "./model/payment.model.js";
import Setting from "./model/setting.model.js";
import Provider from "./model/provider.model.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tastygo";

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to DB for seeding:", mongoose.connection.host);

    const existingUsers = await User.countDocuments();
    if (existingUsers > 0 && !process.argv.includes("--force")) {
      console.log("Database already has data. Pass --force to reseed.");
      process.exit(0);
    }

    if (process.argv.includes("--force")) {
      await Promise.all([
        User.deleteMany({}),
        Category.deleteMany({}),
        Restaurant.deleteMany({}),
        Food.deleteMany({}),
        Coupon.deleteMany({}),
        Order.deleteMany({}),
        Review.deleteMany({}),
        Payment.deleteMany({}),
        Provider.deleteMany({}),
      ]);
    }

    await Setting.findOneAndUpdate(
      { key: "global" },
      {
        platformName: "TastyGo",
        deliveryFee: 30,
        freeDeliveryAbove: 499,
        taxPercentage: 5,
        supportEmail: "support@tastygo.com",
        supportPhone: "+91 98765 43210",
        maintenanceMode: false,
        allowNewRegistrations: true,
      },
      { upsert: true }
    );

    // 1. Users (admin, provider, customer)
    const admin = await User.create({
      name: "Admin Dharmik",
      email: "admin@tastygo.com",
      password: "password123",
      address: "CG Road, Navrangpura, Ahmedabad",
      MobileNumber: "9876543210",
      Role: "admin",
      isVerified: true,
    });

    const providerUser = await User.create({
      name: "Rajesh Patel",
      email: "partner@tastygo.com",
      password: "password123",
      address: "SG Highway, Bodakdev, Ahmedabad",
      MobileNumber: "9876543211",
      Role: "provider",
      isVerified: true,
    });

    const customer = await User.create({
      name: "Aarav Sharma",
      email: "customer@tastygo.com",
      password: "password123",
      address: "14, Satellite Road, Ahmedabad",
      MobileNumber: "9876543212",
      Role: "user",
      isVerified: true,
      savedAddresses: [
        {
          label: "Home",
          street: "14, Satellite Road, Near Star Bazaar",
          city: "Ahmedabad",
          state: "Gujarat",
          pincode: "380015",
          phone: "9876543212",
          isDefault: true,
        },
        {
          label: "Office",
          street: "402, Pinnacle Business Park, Prahlad Nagar",
          city: "Ahmedabad",
          state: "Gujarat",
          pincode: "380051",
          phone: "9876543212",
          isDefault: false,
        },
      ],
    });

    // 2. Categories
    const categoryData = [
      {
        name: "gujrati",
        description: "Authentic Gujarati thalis, farsan & traditional sweets",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&q=80",
      },
      {
        name: "kathiyavadi",
        description: "Bold & spicy Kathiyavadi curries, rotlas & sev tameta",
        image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&q=80",
      },
      {
        name: "punjabi",
        description: "Rich butter naan, paneer tikka & creamy dals",
        image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80",
      },
      {
        name: "south-indian",
        description: "Crispy dosas, fluffy idlis & filter coffee",
        image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=600&q=80",
      },
      {
        name: "chinese",
        description: "Wok-tossed noodles, manchurian & crispy dim sums",
        image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&q=80",
      },
      {
        name: "pizza & fast food",
        description: "Wood-fired pizzas, gourmet burgers & loaded fries",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80",
      },
      {
        name: "desserts",
        description: "Artisanal cakes, gulab jamun & ice cream sundaes",
        image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600&q=80",
      },
    ];
    const categories = await Category.insertMany(categoryData);
    const catMap = {};
    categories.forEach((c) => {
      catMap[c.name] = c._id;
    });

    // 3. Restaurants
    const restaurants = await Restaurant.insertMany([
      {
        RestaurantName: "Spice Garden Kitchen",
        Owner: providerUser._id,
        Description: "Authentic North Indian, Punjabi & Tandoori delicacies crafted with fresh spices.",
        Location: "Sindhu Bhavan Road, Bodakdev",
        City: "Ahmedabad",
        State: "Gujarat",
        isOpen: true,
        isVerified: true,
        ContactNumber: "9876501122",
        OpeningTime: "10:00 AM",
        ClosingTime: "11:30 PM",
        Image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900&q=80",
        cuisines: ["Punjabi", "North Indian", "Tandoor"],
        deliveryTime: "25-30 mins",
        minOrder: 149,
        deliveryFee: 30,
        rating: 4.7,
        numReviews: 2,
      },
      {
        RestaurantName: "Kathiyavadi Darbar",
        Owner: providerUser._id,
        Description: "Traditional Kathiyavadi & Gujarati heritage meals served hot and fresh.",
        Location: "SG Highway, Thaltej",
        City: "Ahmedabad",
        State: "Gujarat",
        isOpen: true,
        isVerified: true,
        ContactNumber: "9876502233",
        OpeningTime: "11:00 AM",
        ClosingTime: "10:30 PM",
        Image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=900&q=80",
        cuisines: ["Kathiyavadi", "Gujrati", "Thali"],
        deliveryTime: "30-35 mins",
        minOrder: 120,
        deliveryFee: 25,
        rating: 4.8,
        numReviews: 1,
      },
      {
        RestaurantName: "Dosa Plaza Express",
        Owner: providerUser._id,
        Description: "Crispy South Indian dosas, soft idlis & authentic filter coffee.",
        Location: "CG Road, Navrangpura",
        City: "Ahmedabad",
        State: "Gujarat",
        isOpen: true,
        isVerified: true,
        ContactNumber: "9876503344",
        OpeningTime: "08:00 AM",
        ClosingTime: "10:30 PM",
        Image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&q=80",
        cuisines: ["South-Indian", "Beverages"],
        deliveryTime: "20-25 mins",
        minOrder: 99,
        deliveryFee: 20,
        rating: 4.5,
        numReviews: 1,
      },
      {
        RestaurantName: "Wok & Crust Bistro",
        Owner: providerUser._id,
        Description: "Hand-tossed wood-fired pizzas and sizzling Indo-Chinese wok bowls.",
        Location: "Prahlad Nagar Garden Road",
        City: "Ahmedabad",
        State: "Gujarat",
        isOpen: true,
        isVerified: true,
        ContactNumber: "9876504455",
        OpeningTime: "11:30 AM",
        ClosingTime: "11:55 PM",
        Image: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=900&q=80",
        cuisines: ["Pizza & Fast Food", "Chinese", "Desserts"],
        deliveryTime: "25-35 mins",
        minOrder: 149,
        deliveryFee: 35,
        rating: 4.6,
        numReviews: 1,
      },
    ]);

    await Provider.create({
      Providername: providerUser._id,
      restaurants: restaurants.map((r) => r._id),
      AccNumber: "123456789012",
      documents: ["https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80"],
      isVerified: true,
      status: "approved",
    });

    // 4. Foods
    const foods = await Food.insertMany([
      {
        name: "Paneer Butter Masala & Garlic Naan",
        price: 299,
        discountPrice: 259,
        owner: providerUser._id,
        restaurantName: restaurants[0]._id,
        description: "Rich velvety tomato-cashew gravy with soft malai paneer cubes served with 2 butter garlic naans.",
        isAvailable: true,
        isVeg: true,
        prepTime: "20 mins",
        rating: 4.8,
        numReviews: 1,
        tags: ["Bestseller", "Chef Special"],
        image: ["https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&q=80"],
        category: catMap["punjabi"],
      },
      {
        name: "Dal Makhani Royal Combo",
        price: 249,
        owner: providerUser._id,
        restaurantName: restaurants[0]._id,
        description: "Slow-cooked black lentils simmered overnight with cream and butter, served with jeera rice.",
        isAvailable: true,
        isVeg: true,
        prepTime: "18 mins",
        rating: 4.6,
        tags: ["Comfort Food"],
        image: ["https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80"],
        category: catMap["punjabi"],
      },
      {
        name: "Special Kathiyavadi Thali",
        price: 280,
        discountPrice: 239,
        owner: providerUser._id,
        restaurantName: restaurants[1]._id,
        description: "Lasaniya bateta, ringna no olo, sev tameta, 2 bajra rotla, khichdi, kadhi, chaas & papad.",
        isAvailable: true,
        isVeg: true,
        prepTime: "25 mins",
        rating: 4.9,
        numReviews: 1,
        tags: ["Bestseller", "Full Meal"],
        image: ["https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80"],
        category: catMap["kathiyavadi"],
      },
      {
        name: "Royal Gujarati Farsan Platter",
        price: 220,
        owner: providerUser._id,
        restaurantName: restaurants[1]._id,
        description: "Khaman dhokla, khandvi, patra, fafda & jalebi served with green mint and sweet chutney.",
        isAvailable: true,
        isVeg: true,
        prepTime: "15 mins",
        rating: 4.7,
        tags: ["Snack", "Authentic"],
        image: ["https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80"],
        category: catMap["gujrati"],
      },
      {
        name: "Mysore Ghee Roast Masala Dosa",
        price: 179,
        discountPrice: 149,
        owner: providerUser._id,
        restaurantName: restaurants[2]._id,
        description: "Golden crispy dosa smeared with spicy red Mysore chutney, stuffed with spiced potato masala.",
        isAvailable: true,
        isVeg: true,
        prepTime: "12 mins",
        rating: 4.6,
        numReviews: 1,
        tags: ["Crispy", "Quick Bite"],
        image: ["https://images.unsplash.com/photo-1630383249896-424e482df921?w=800&q=80"],
        category: catMap["south-indian"],
      },
      {
        name: "Steamed Idli & Medu Vada Platter",
        price: 139,
        owner: providerUser._id,
        restaurantName: restaurants[2]._id,
        description: "4 pillowy soft idlis and 2 crunchy medu vadas served with hot sambar and 3 chutneys.",
        isAvailable: true,
        isVeg: true,
        prepTime: "10 mins",
        rating: 4.5,
        tags: ["Healthy", "Breakfast"],
        image: ["https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&q=80"],
        category: catMap["south-indian"],
      },
      {
        name: "Margherita Burrata Wood-Fired Pizza",
        price: 349,
        discountPrice: 299,
        owner: providerUser._id,
        restaurantName: restaurants[3]._id,
        description: "San Marzano tomato sauce, fresh basil leaves, mozzarella and creamy burrata on sourdough crust.",
        isAvailable: true,
        isVeg: true,
        prepTime: "20 mins",
        rating: 4.8,
        numReviews: 1,
        tags: ["Trending", "Wood-Fired"],
        image: ["https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800&q=80"],
        category: catMap["pizza & fast food"],
      },
      {
        name: "Schezwan Hakka Noodles & Manchurian",
        price: 229,
        owner: providerUser._id,
        restaurantName: restaurants[3]._id,
        description: "Smoky street-style wok-tossed noodles paired with crispy vegetable manchurian gravy.",
        isAvailable: true,
        isVeg: true,
        prepTime: "15 mins",
        rating: 4.4,
        tags: ["Spicy", "Combo"],
        image: ["https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&q=80"],
        category: catMap["chinese"],
      },
      {
        name: "Belgian Chocolate Lava Cake",
        price: 149,
        owner: providerUser._id,
        restaurantName: restaurants[3]._id,
        description: "Warm dark chocolate cake with a molten fudge center, topped with vanilla bean gelato.",
        isAvailable: true,
        isVeg: true,
        prepTime: "10 mins",
        rating: 4.9,
        tags: ["Sweet Tooth"],
        image: ["https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800&q=80"],
        category: catMap["desserts"],
      },
      {
        name: "Smoky Tandoori Chicken Tikka",
        price: 349,
        owner: providerUser._id,
        restaurantName: restaurants[0]._id,
        description: "Char-grilled boneless chicken marinated in hung curd, Kashmiri chili & aromatic spices.",
        isAvailable: true,
        isVeg: false,
        prepTime: "22 mins",
        rating: 4.7,
        tags: ["High Protein", "Tandoor"],
        image: ["https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800&q=80"],
        category: catMap["punjabi"],
      },
    ]);

    // 5. Coupons
    await Coupon.insertMany([
      {
        code: "TASTY50",
        description: "Flat ₹50 off on orders above ₹249",
        discountType: "flat",
        discountValue: 50,
        minOrderAmount: 249,
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        usageLimit: 500,
        isActive: true,
      },
      {
        code: "WELCOME20",
        description: "20% off up to ₹120 on your feast",
        discountType: "percentage",
        discountValue: 20,
        minOrderAmount: 199,
        maxDiscount: 120,
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        usageLimit: 1000,
        isActive: true,
      },
    ]);

    // 6. Sample Orders & Payments
    const sampleOrder = await Order.create({
      customerName: customer._id,
      restaurant: restaurants[0]._id,
      items: [
        { food: foods[0]._id, quantity: 2, price: 259 },
        { food: foods[1]._id, quantity: 1, price: 249 },
      ],
      subtotal: 767,
      deliveryFee: 0,
      taxAmount: 38,
      discountAmount: 50,
      couponCode: "TASTY50",
      totalAmount: 755,
      deliveryAddress: "14, Satellite Road, Ahmedabad",
      phone: "9876543212",
      paymentMethod: "upi",
      paymentStatus: "paid",
      paymentId: "TXN_SEED_1001",
      orderStatus: "delivered",
      statusHistory: [
        { status: "pending", note: "Order placed" },
        { status: "confirmed", note: "Accepted by Spice Garden Kitchen" },
        { status: "preparing", note: "Chef is preparing your meal" },
        { status: "out_for_delivery", note: "Rider picked up your order" },
        { status: "delivered", note: "Delivered to customer" },
      ],
    });

    await Payment.create({
      order: sampleOrder._id,
      user: customer._id,
      restaurant: restaurants[0]._id,
      amount: 755,
      method: "upi",
      status: "paid",
      transactionId: "TXN_SEED_1001",
      paidAt: new Date(),
    });

    // 7. Sample Reviews
    await Review.insertMany([
      {
        user: customer._id,
        restaurant: restaurants[0]._id,
        food: foods[0]._id,
        order: sampleOrder._id,
        rating: 5,
        comment: "Incredible Paneer Butter Masala and super crisp garlic naan. Delivered piping hot!",
        reply: "Thank you Aarav! We're delighted you loved our signature combo.",
        repliedAt: new Date(),
      },
      {
        user: customer._id,
        restaurant: restaurants[1]._id,
        food: foods[2]._id,
        rating: 5,
        comment: "Authentic Kathiyavadi taste just like home. Bajra rotla and lasaniya bateta were stellar!",
      },
    ]);

    console.log("Seed completed successfully!");
    console.log("Demo accounts:");
    console.log("  Customer -> customer@tastygo.com / password123");
    console.log("  Partner  -> partner@tastygo.com / password123");
    console.log("  Admin    -> admin@tastygo.com / password123");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
}

seed();
