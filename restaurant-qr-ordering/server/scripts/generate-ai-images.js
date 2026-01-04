require("dotenv").config();

const path = require("path");
const fs = require("fs/promises");

const { connectDB } = require("../src/db");
const MenuItem = require("../src/models/MenuItem");

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function makeImagePath(item) {
  const name = slugify(item.name);
  const category = slugify(item.category);
  const sort = Number.isFinite(item.sortOrder) ? item.sortOrder : 0;
  return `/menu/${category}-${name}-${sort}.jpg`;
}

const CATEGORY_PROMPTS = {
  Mocktail: "colorful mocktail drink in a glass with ice and garnish",
  Shakes: "milkshake in a tall glass with cream",
  Coffee: "coffee drink in a cup",
  "Tea Chai": "cup of Indian chai tea",
  Soup: "bowl of soup",
  Starter: "Indian vegetarian starter appetizer",
  Rolls: "vegetarian roll snack",
  Wraps: "vegetarian wrap",
  "Bhaji & Pav": "pav bhaji with buttered pav",
  "Side Orders": "plate of fries or snacks",
  Quesadilla: "vegetarian quesadilla",
  "Sandwich & Dips": "grilled vegetarian sandwich",
  "Butter Garlic Bread": "garlic bread slices",
  Maggi: "bowl of Maggi noodles",
  Pizza: "vegetarian pizza",
  Burger: "vegetarian burger",
  Pasta: "pasta dish",
  Chinese: "Indo-Chinese vegetarian dish",
  "Indian Curry": "Indian vegetarian curry in a bowl",
  "Rice Special": "rice dish",
  "Tandoori Roti": "tandoori roti on a plate",
  "Mid Snacks": "Indian vegetarian snack",
  "Side Snacks": "Indian snack or papad",
  Salad: "fresh salad bowl",
  "Sweet Delight": "Indian dessert",
  "South Indian": "south Indian dish like dosa or idli",
  "Desi Ghee Chaat": "Indian chaat",
  "Hot Sizzler": "sizzling vegetarian platter",
  "Cheese Mushroom": "mushroom and cheese dish",
  Thali: "Indian vegetarian thali with multiple bowls",
  "Party Combo": "Indian vegetarian combo meal"
};

function buildPrompt(item) {
  const categoryPrompt =
    CATEGORY_PROMPTS[item.category] || "Indian vegetarian food";
  return [
    "food photography of",
    item.name,
    categoryPrompt,
    "Indian vegetarian restaurant dish",
    "plated",
    "soft lighting",
    "high detail",
    "no text",
    "no watermark"
  ].join(", ");
}

function hashSeed(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100000;
  }
  return hash;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function downloadImage(url, destPath) {
  const res = await fetch(url, {
    headers: { "User-Agent": "qr-ordering/1.0" }
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.startsWith("image/")) {
    throw new Error(`Unexpected content type: ${contentType}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length < 40000) {
    throw new Error("Image too small, likely rate limited");
  }

  await fs.writeFile(destPath, buffer);
}

async function run() {
  await connectDB(process.env.MONGO_URL);

  const outputRoot = path.join(
    __dirname,
    "..",
    "..",
    "client",
    "public",
    "menu"
  );
  await fs.mkdir(outputRoot, { recursive: true });

  const delayMs = Number(process.env.IMAGE_DELAY_MS || 1500);
  const limit = Number(process.env.IMAGE_LIMIT || 0);

  const items = await MenuItem.find({}).sort({
    category: 1,
    sortOrder: 1,
    name: 1
  });

  let processed = 0;
  for (const item of items) {
    if (limit && processed >= limit) break;

    const relPath = makeImagePath(item);
    const absPath = path.join(
      __dirname,
      "..",
      "..",
      "client",
      "public",
      relPath.replace(/^\//, "")
    );

    const exists = await fs
      .access(absPath)
      .then(() => true)
      .catch(() => false);

    if (exists) {
      processed += 1;
      continue;
    }

    const prompt = buildPrompt(item);
    const seed = hashSeed(`${item.category}-${item.name}-${item.sortOrder}`);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(
      prompt
    )}?width=900&height=560&seed=${seed}&nologo=true`;

    try {
      await downloadImage(url, absPath);
      await MenuItem.updateOne({ _id: item._id }, { imageUrl: relPath });
      console.log(`Saved ${relPath}`);
    } catch (err) {
      console.error(`Failed ${item.name}: ${err.message}`);
    }

    processed += 1;
    if (delayMs > 0) await sleep(delayMs);
  }

  console.log("Image generation finished");
  process.exit(0);
}

run().catch((err) => {
  console.error("Image generation failed", err);
  process.exit(1);
});
