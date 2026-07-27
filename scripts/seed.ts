/**
 * Seeds a demo restaurant so the app is immediately explorable.
 *
 * Usage:
 *   npm run seed
 *
 * Prints the restaurant id and a sample table URL when done — paste the
 * restaurant id into NEXT_PUBLIC_DEMO_RESTAURANT_ID in .env.local so the
 * dashboard and tables pages know which restaurant to load.
 */
import "dotenv/config";
import mongoose from "mongoose";
import Restaurant from "../models/Restaurant";
import Table from "../models/Table";
import MenuItem from "../models/MenuItem";
import Order from "../models/Order";
import Notification from "../models/Notification";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://irakozealine304_db_user:283eKUty3l2eFgAS@digital.wr5aqcr.mongodb.net/?appName=digital";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://digitalqr-ksj65egny-eric44es-projects.vercel.app";

const MENU: Array<{
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  dietary: string[];
  featured?: boolean;
}> = [
  {
    name: "Charred Heirloom Tomato Salad",
    description: "Basil oil, whipped ricotta, aged balsamic, sourdough crumb.",
    price: 12.5,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80",
    category: "Starters",
    dietary: ["vegetarian"],
  },
  {
    name: "Crispy Cauliflower Bites",
    description: "Gochujang glaze, sesame, spring onion, lime.",
    price: 10,
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=600&q=80",
    category: "Starters",
    dietary: ["vegetarian", "spicy"],
    featured: true,
  },
  {
    name: "Smoked Burrata",
    description: "Charred sourdough, hazelnut dukkah, honeycomb.",
    price: 14,
    image: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=600&q=80",
    category: "Starters",
    dietary: ["vegetarian"],
  },
  {
    name: "The Copper Fig Burger",
    description: "Dry-aged beef, smoked gouda, fig jam, rosemary fries.",
    price: 18,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80",
    category: "Mains",
    dietary: [],
    featured: true,
  },
  {
    name: "Roasted Chicken Burger",
    description: "Buttermilk-brined thigh, pickles, chipotle aioli, brioche.",
    price: 16,
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&q=80",
    category: "Mains",
    dietary: ["spicy"],
  },
  {
    name: "Wild Mushroom Risotto",
    description: "Parmesan, thyme, black truffle oil.",
    price: 19,
    image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600&q=80",
    category: "Mains",
    dietary: ["vegetarian"],
  },
  {
    name: "Grilled Salmon",
    description: "Charred lemon, dill yogurt, roasted baby potatoes.",
    price: 24,
    image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&q=80",
    category: "Mains",
    dietary: [],
  },
  {
    name: "Rosemary Fries",
    description: "Hand-cut, flaky sea salt, garlic aioli.",
    price: 6.5,
    image: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=600&q=80",
    category: "Sides",
    dietary: ["vegetarian"],
  },
  {
    name: "Charred Broccolini",
    description: "Chili flake, garlic, preserved lemon.",
    price: 8,
    image: "https://images.unsplash.com/photo-1584270354949-1338bce20f00?w=600&q=80",
    category: "Sides",
    dietary: ["vegetarian", "spicy"],
  },
  {
    name: "Basque Cheesecake",
    description: "Burnt top, vanilla bean, seasonal berry compote.",
    price: 9.5,
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80",
    category: "Desserts",
    dietary: ["vegetarian"],
    featured: true,
  },
  {
    name: "Dark Chocolate Tart",
    description: "Sea salt, hazelnut praline, crème fraîche.",
    price: 10,
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&q=80",
    category: "Desserts",
    dietary: ["vegetarian"],
  },
  {
    name: "Fresh Watermelon Juice",
    description: "Cold-pressed, mint, lime.",
    price: 6,
    image: "https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80",
    category: "Drinks",
    dietary: ["vegetarian"],
  },
  {
    name: "House Cold Brew",
    description: "Slow-steeped 18 hours, served over ice.",
    price: 5,
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
    category: "Drinks",
    dietary: ["vegetarian"],
  },
];

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB.");

  const slug = "the-copper-fig";

  await Promise.all([
    Order.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  let restaurant = await Restaurant.findOne({ slug });
  if (!restaurant) {
    restaurant = await Restaurant.create({
      name: "The Copper Fig",
      slug,
      tagline: "Seasonal plates, slow-cooked warmth.",
      settings: { serviceFeePercent: 5, currency: "RWF", soundEnabled: true, accentColor: "#E2A33B" },
    });
  }

  await MenuItem.deleteMany({ restaurantId: restaurant._id });
  const menuItems = await MenuItem.insertMany(
    MENU.map((m) => ({ ...m, restaurantId: restaurant!._id, available: true, prepTimeMinutes: 12 }))
  );

  await Table.deleteMany({ restaurantId: restaurant._id });
  const tableNumbers = ["01", "02", "03", "04", "05", "06", "07", "08"];
  const tables = [];
  for (const tableNumber of tableNumbers) {
    const tableId = new mongoose.Types.ObjectId();
    const qrCode = `${APP_URL}/menu/${restaurant._id.toString()}/table/${tableId.toString()}`;
    const table = await Table.create({
      _id: tableId,
      restaurantId: restaurant._id,
      tableNumber,
      seats: 2 + (Number(tableNumber) % 3) * 2,
      qrCode,
    });
    tables.push(table);
  }

  console.log("\nSeed complete!\n");
  console.log(`Restaurant: ${restaurant.name}`);
  console.log(`Restaurant id: ${restaurant._id.toString()}`);
  console.log(`Menu items: ${menuItems.length}`);
  console.log(`Tables: ${tables.length}\n`);
  console.log("Add this to .env.local:");
  console.log(`  NEXT_PUBLIC_DEMO_RESTAURANT_ID=${restaurant._id.toString()}\n`);
  console.log("Try a customer table:");
  console.log(`  ${tables[0].qrCode}\n`);
  console.log("Staff dashboard:");
  console.log(`  ${APP_URL}/dashboard\n`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
