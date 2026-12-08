const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const User = require("./model/User");
const Blog = require("./model/Blog");
const Category = require("./model/Category");

const SEED_CATEGORIES = [
  { name: "General", slug: "general", description: "Stories, thoughts, and community updates.", color: "#475569" },
  { name: "Technology", slug: "technology", description: "Software engineering, AI, cloud, and developer tools.", color: "#0f766e" },
  { name: "Design", slug: "design", description: "UI/UX craft, typography, and product design systems.", color: "#7c3aed" },
  { name: "Tutorial", slug: "tutorial", description: "Step-by-step guides and hands-on walkthroughs.", color: "#0284c7" },
  { name: "Business", slug: "business", description: "Startups, strategy, product growth, and leadership.", color: "#b45309" },
  { name: "Lifestyle", slug: "lifestyle", description: "Productivity, habits, remote work, and balance.", color: "#db2777" },
  { name: "Travel", slug: "travel", description: "City guides, remote work destinations, and adventures.", color: "#059669" },
  { name: "Food", slug: "food", description: "Recipes, coffee culture, and culinary stories.", color: "#dc2626" },
  { name: "Personal", slug: "personal", description: "Reflections, essays, and lessons learned.", color: "#4f46e5" },
  { name: "Science", slug: "science", description: "Space, physics, climate research, and discoveries.", color: "#0369a1" },
  { name: "Health", slug: "health", description: "Mental clarity, fitness, nutrition, and sleep science.", color: "#16a34a" },
  { name: "Finance", slug: "finance", description: "Personal finance, investing, and indie economics.", color: "#ca8a04" },
  { name: "Photography", slug: "photography", description: "Street photography, gear notes, and visual storytelling.", color: "#9333ea" },
  { name: "Culture", slug: "culture", description: "Books, cinema, art, and digital society.", color: "#be123c" },
  { name: "Other", slug: "other", description: "Everything else worth sharing.", color: "#64748b" },
];

const SEED_USERS = [
  {
    name: "Aarav Mehta",
    email: "aarav@example.com",
    password: "password123",
    role: "writer",
    username: "aaravm",
    bio: "Full-stack MERN developer sharing practical notes on JavaScript, Node.js, and system design.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    location: "Bengaluru, India",
    website: "https://github.com",
  },
  {
    name: "Maya Lin",
    email: "maya@example.com",
    password: "password123",
    role: "writer",
    username: "mayalin",
    bio: "Product designer focused on accessible interfaces, design tokens, and typography.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    location: "San Francisco, USA",
    website: "https://dribbble.com",
  },
  {
    name: "Liam Carter",
    email: "liam@example.com",
    password: "password123",
    role: "writer",
    username: "liamc",
    bio: "Tech writer & remote traveler exploring coffee shops and developer communities.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    location: "London, UK",
    website: "https://medium.com",
  },
  {
    name: "Sofia Alvarez",
    email: "sofia@example.com",
    password: "password123",
    role: "writer",
    username: "sofiaalvarez",
    bio: "Science journalist and health researcher translating complex studies into everyday insights.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    location: "Madrid, Spain",
    website: "https://nature.com",
  },
  {
    name: "Noah Kim",
    email: "noah@example.com",
    password: "password123",
    role: "writer",
    username: "noahkim",
    bio: "Indie founder, minimalist street photographer, and personal finance nerd.",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    location: "Seoul, South Korea",
    website: "https://unsplash.com",
  },
  {
    name: "Emma Davis",
    email: "emma@example.com",
    password: "password123",
    role: "reader",
    username: "emmad",
    bio: "Curious reader following technology, design systems, and slow travel essays.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
    location: "Toronto, Canada",
    website: "",
  },
  {
    name: "Rohan Verma",
    email: "rohan@example.com",
    password: "password123",
    role: "reader",
    username: "rohanv",
    bio: "Weekend home cook and engineering manager bookmarking great long-form tutorials.",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80",
    location: "Mumbai, India",
    website: "",
  },
];

const SEED_BLOGS = [
  {
    authorEmail: "aarav@example.com",
    title: "Migrating a Legacy React App to Vite Without Breaking Production",
    summary: "A practical checklist for moving from Create React App to Vite with faster builds and cleaner ESM imports.",
    desc: `Create React App served the ecosystem well, but modern React apps benefit hugely from Vite's instant dev server startup and fast ESM bundling.\n\nKey steps:\n1. Move index.html to the client root and remove %PUBLIC_URL%.\n2. Convert JSX-containing .js files to .jsx.\n3. Configure a /api dev proxy in vite.config.js and use import.meta.env.VITE_*.\n4. Update Docker multi-stage builds to copy /app/dist instead of /app/build.`,
    img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80",
    category: "Technology",
    tags: ["react", "vite", "frontend", "mern"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 0,
    likeCount: 5,
  },
  {
    authorEmail: "maya@example.com",
    title: "Designing Blog Cards That Feel Clean in Both Light and Dark Mode",
    summary: "How subtle borders, consistent 16:9 media framing, and restrained typography elevate content-heavy cards.",
    desc: `Great editorial cards let the writing and photography breathe. Instead of heavy drop shadows that turn muddy in dark mode, rely on 1px hairline borders, consistent spacing, and clear typographic hierarchy.\n\nKeep cover images on a fixed 16:9 aspect ratio with object-fit: cover and a graceful fallback image.`,
    img: "https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1000&q=80",
    category: "Design",
    tags: ["ui", "design-system", "mui", "darkmode"],
    readTime: "3 min read",
    status: "published",
    daysAgo: 1,
    likeCount: 6,
  },
  {
    authorEmail: "aarav@example.com",
    title: "Structuring Express APIs with Consistent Response and Error Wrappers",
    summary: "Avoid frontend crashes by making sure ApiResponse and ApiError serialize predictable JSON payloads.",
    desc: `Because Error.prototype.message is non-enumerable in JavaScript, passing an Error subclass directly to res.json() strips out the message field. Adding an explicit toJSON() method guarantees that every 4xx and 5xx response includes statusCode, message, and success consistently.`,
    img: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80",
    category: "Tutorial",
    tags: ["nodejs", "express", "api", "backend"],
    readTime: "5 min read",
    status: "published",
    daysAgo: 2,
    likeCount: 4,
  },
  {
    authorEmail: "liam@example.com",
    title: "Working Remotely from Lisbon: Quiet Cafes and Reliable Wi-Fi",
    summary: "Notes from a month of writing code, drinking espresso, and exploring Lisbon's creative neighborhoods.",
    desc: `Lisbon has quietly become one of Europe's favorite hubs for remote builders. Mornings start slow with pastel de nata and strong coffee, followed by focused work blocks in sunlit neighborhood cafes around Principe Real and Santos.`,
    img: "https://images.unsplash.com/photo-1513735492246-483525079686?auto=format&fit=crop&w=1000&q=80",
    category: "Travel",
    tags: ["remote-work", "lisbon", "travel"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 3,
    likeCount: 3,
  },
  {
    authorEmail: "maya@example.com",
    title: "How Small Product Teams Ship Faster Without Skipping Polish",
    summary: "Why tight feedback loops and reusable UI primitives matter more than giant roadmaps.",
    desc: `Speed and craft are not opposites. Small teams move fastest when they share a single vocabulary of components—cards, dialogs, form fields, and theme tokens—so every new feature inherits quality by default.`,
    img: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
    category: "Business",
    tags: ["product", "startups", "teams"],
    readTime: "3 min read",
    status: "published",
    daysAgo: 4,
    likeCount: 4,
  },
  {
    authorEmail: "liam@example.com",
    title: "Slow Pour-Over Coffee Routine for Focused Morning Writing",
    summary: "Turning the first 15 minutes of the day into an analog ritual before opening Slack or email.",
    desc: `Before touching a keyboard, grinding beans by hand and waiting for a slow V60 bloom resets your attention span. Paired with a 25-minute writing sprint, that simple ritual consistently produces my clearest drafts of the week.`,
    img: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80",
    category: "Food",
    tags: ["coffee", "morning", "habits"],
    readTime: "2 min read",
    status: "published",
    daysAgo: 5,
    likeCount: 5,
  },
  {
    authorEmail: "sofia@example.com",
    title: "What the James Webb Telescope Just Revealed About Early Galaxies",
    summary: "Infrared spectroscopy is rewriting timelines of how quickly stars and galaxies formed after the Big Bang.",
    desc: `Astronomers analyzing deep-field spectra are finding surprisingly mature galaxies less than 500 million years after the Big Bang. High-resolution infrared instruments allow researchers to peek through cosmic dust clouds that were opaque to earlier observatories.`,
    img: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1000&q=80",
    category: "Science",
    tags: ["space", "astronomy", "jwst"],
    readTime: "6 min read",
    status: "published",
    daysAgo: 6,
    likeCount: 7,
  },
  {
    authorEmail: "sofia@example.com",
    title: "The Science of 20-Minute Afternoon Walks for Deep Focus",
    summary: "Why stepping outside without headphones restores attention better than another espresso.",
    desc: `Studies on attention restoration theory show that natural environments engage effortless soft fascination, giving prefrontal executive circuits time to recover between intense problem-solving sessions.`,
    img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80",
    category: "Health",
    tags: ["focus", "walking", "wellbeing"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 7,
    likeCount: 3,
  },
  {
    authorEmail: "noah@example.com",
    title: "Zero-Based Budgeting for Freelancers with Variable Income",
    summary: "A calm cash-flow buffer system that smooths out feast-or-famine client months.",
    desc: `When monthly invoices fluctuate, separating operating cash from a rolling 3-month salary buffer lets you pay yourself a steady paycheck on the 1st of every month.`,
    img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80",
    category: "Finance",
    tags: ["freelance", "budgeting", "money"],
    readTime: "5 min read",
    status: "published",
    daysAgo: 8,
    likeCount: 4,
  },
  {
    authorEmail: "noah@example.com",
    title: "Shooting Minimalist Rainy Street Scenes with a 35mm Prime Lens",
    summary: "Why neon reflections, umbrella silhouettes, and one fixed focal length beat carrying a heavy camera bag.",
    desc: `Rain turns ordinary asphalt into a mirror. Stepping out at dusk with a single weather-sealed 35mm lens forces you to compose with your feet and wait for human movement to complete the frame.`,
    img: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1000&q=80",
    category: "Photography",
    tags: ["street-photography", "35mm", "seoul"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 9,
    likeCount: 6,
  },
  {
    authorEmail: "maya@example.com",
    title: "Typography Pairing Rules Every Developer Can Apply in 10 Minutes",
    summary: "Simple scale ratios, line-height defaults, and contrast tweaks that make any web app readable.",
    desc: `You do not need ten font weights to build hierarchy. Stick to two weights (400 and 700), keep body line-height near 1.6, and constrain prose columns to 60-75 characters.`,
    img: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80",
    category: "Design",
    tags: ["typography", "css", "webdesign"],
    readTime: "3 min read",
    status: "published",
    daysAgo: 10,
    likeCount: 5,
  },
  {
    authorEmail: "aarav@example.com",
    title: "Building Role-Based Access Control in MERN Apps Cleanly",
    summary: "Separating Reader and Writer capabilities across Mongoose schemas, API guards, and React UI.",
    desc: `Role-based permissions work best when enforced on both ends: the frontend hides or guides users away from restricted actions, while the backend controller rejects unauthorized writes with clear 403 responses.`,
    img: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1000&q=80",
    category: "Tutorial",
    tags: ["rbac", "mern", "security"],
    readTime: "5 min read",
    status: "published",
    daysAgo: 11,
    likeCount: 6,
  },
  {
    authorEmail: "liam@example.com",
    title: "Independent Bookshops Worth Visiting Across Kyoto and Osaka",
    summary: "Quiet wooden interiors, curated art zines, and hidden reading rooms off the main tourist streets.",
    desc: `Beyond the famous shrines, Kyoto's backstreets hide tiny independent bookshops stocked with architectural monographs, small-press magazines, and hand-bound notebooks.`,
    img: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1000&q=80",
    category: "Culture",
    tags: ["books", "kyoto", "culture"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 12,
    likeCount: 4,
  },
  {
    authorEmail: "sofia@example.com",
    title: "Why Evening Screen Brightness Matters More Than You Think",
    summary: "How warm ambient lighting and consistent sleep windows improve morning recall and mood.",
    desc: `Melatonin onset is sensitive to short-wavelength blue light late at night. Dimming overhead LEDs and using dark mode after sunset makes winding down noticeably smoother.`,
    img: "https://images.unsplash.com/photo-1511295742362-92c96b1cf484?auto=format&fit=crop&w=1000&q=80",
    category: "Health",
    tags: ["sleep", "circadian", "health"],
    readTime: "3 min read",
    status: "published",
    daysAgo: 13,
    likeCount: 2,
  },
  {
    authorEmail: "noah@example.com",
    title: "Lessons from Running a Micro-SaaS Side Project for Two Years",
    summary: "Support emails, boring churn math, and why solving one narrow pain beats chasing hype.",
    desc: `After 24 months of running a niche scheduling tool on nights and weekends, the biggest surprise was how much customer retention depends on onboarding clarity and fast support replies.`,
    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
    category: "Business",
    tags: ["saas", "indiehackers", "lessons"],
    readTime: "6 min read",
    status: "published",
    daysAgo: 14,
    likeCount: 5,
  },
  {
    authorEmail: "liam@example.com",
    title: "Why I Switched to a 3-Item Daily Todo List",
    summary: "Finishing three meaningful tasks beats staring at twenty unchecked checkboxes.",
    desc: `Long task lists create false urgency. Picking three outcomes before opening your inbox keeps energy aimed at work that actually moves projects forward.`,
    img: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1000&q=80",
    category: "Lifestyle",
    tags: ["productivity", "focus", "minimalism"],
    readTime: "3 min read",
    status: "published",
    daysAgo: 15,
    likeCount: 4,
  },
  {
    authorEmail: "aarav@example.com",
    title: "Understanding Pagination Trade-offs: Offset vs Cursor Queries",
    summary: "When skip/limit is the right tool for blog feeds and when cursor pagination shines.",
    desc: `Offset pagination (?page=1&limit=10) gives users jump-to-page controls and total page counts, making it ideal for curated editorial blogs. For real-time infinite streams, keyset cursors prevent skipped items.`,
    img: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1000&q=80",
    category: "Technology",
    tags: ["mongodb", "pagination", "performance"],
    readTime: "5 min read",
    status: "published",
    daysAgo: 16,
    likeCount: 5,
  },
  {
    authorEmail: "maya@example.com",
    title: "Keeping a Personal Writing Habit Without Publishing Pressure",
    summary: "Why saving rough ideas as private drafts helps you think clearer in public later.",
    desc: `Not every paragraph needs to go live immediately. Using a draft status to collect half-formed thoughts takes the pressure off and gives future posts stronger structure.`,
    img: "https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?auto=format&fit=crop&w=1000&q=80",
    category: "Personal",
    tags: ["writing", "journaling", "habits"],
    readTime: "3 min read",
    status: "published",
    daysAgo: 17,
    likeCount: 3,
  },
  {
    authorEmail: "liam@example.com",
    title: "Homemade Neapolitan Pizza Dough Using a 48-Hour Cold Ferment",
    summary: "Four simple ingredients and patience yield blistered, airy crusts in a home oven.",
    desc: `Cold fermentation lets yeast and enzymes develop complex flavor while relaxing gluten networks so stretching the dough by hand becomes effortless.`,
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
    category: "Food",
    tags: ["cooking", "pizza", "baking"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 18,
    likeCount: 6,
  },
  {
    authorEmail: "sofia@example.com",
    title: "Urban Micro-Forests: How Cities Are Cooling Down Summer Streets",
    summary: "Dense native pocket parks can lower neighborhood surface temperatures by several degrees.",
    desc: `Using the Miyawaki planting method, municipal planners transform vacant corner lots into fast-growing native canopy islands that absorb stormwater and shade sidewalks.`,
    img: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=80",
    category: "Science",
    tags: ["climate", "cities", "ecology"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 19,
    likeCount: 4,
  },
  {
    authorEmail: "noah@example.com",
    title: "Index Funds vs Individual Stocks: Notes for Busy Engineers",
    summary: "Automating monthly contributions lets you spend time building products instead of watching tickers.",
    desc: `Time in the market beats timing the market. Broad low-cost index funds remove single-company risk and free up mental bandwidth for your career and craft.`,
    img: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
    category: "Finance",
    tags: ["investing", "index-funds", "long-term"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 20,
    likeCount: 5,
  },
  {
    authorEmail: "liam@example.com",
    title: "Seven Scenic Train Journeys Through the Swiss Alps",
    summary: "Panoramic carriages, mountain passes, and lakeside stops worth booking early.",
    desc: `From the Bernina Express crossing high alpine viaducts to quiet regional trains hugging Lake Brienz, rail travel turns transit itself into the highlight of the trip.`,
    img: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1000&q=80",
    category: "Travel",
    tags: ["trains", "alps", "europe"],
    readTime: "5 min read",
    status: "published",
    daysAgo: 21,
    likeCount: 7,
  },
  {
    authorEmail: "maya@example.com",
    title: "Why Classic Print Magazines Still Inspire Modern Web Layouts",
    summary: "Grid discipline, whitespace, and expressive pull-quotes translate surprisingly well to CSS Grid.",
    desc: `Editorial print designers solved multi-column scanning and visual rhythm decades ago. Borrowing their proportions brings calm clarity to modern web applications.`,
    img: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80",
    category: "Culture",
    tags: ["editorial", "magazines", "layout"],
    readTime: "4 min read",
    status: "published",
    daysAgo: 22,
    likeCount: 3,
  },
  {
    authorEmail: "aarav@example.com",
    title: "Weekend Desk Setup Refresh: Ergonomics on a Realistic Budget",
    summary: "Monitor height, natural light placement, and cable routing tweaks that cost almost nothing.",
    desc: `Raising your screen to eye level and placing your desk perpendicular to a window prevents neck strain and glare without buying expensive studio gear.`,
    img: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
    category: "General",
    tags: ["desk", "ergonomics", "setup"],
    readTime: "3 min read",
    status: "published",
    daysAgo: 23,
    likeCount: 2,
  },
  {
    authorEmail: "aarav@example.com",
    title: "Draft: MongoDB Indexing Patterns for Growing Blog Feeds",
    summary: "Upcoming notes on compound indexes for category filtering and date sorting.",
    desc: `Work-in-progress notes covering compound indexes on { status: 1, category: 1, date: -1 } so feed queries stay fast as post counts grow.`,
    img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80",
    category: "Technology",
    tags: ["mongodb", "database", "draft"],
    readTime: "3 min read",
    status: "draft",
    daysAgo: 1,
    likeCount: 0,
  },
  {
    authorEmail: "maya@example.com",
    title: "Draft: Building an Accessible Color Palette Generator",
    summary: "Notes on WCAG contrast ratios and perceptual lightness scales.",
    desc: `Draft outline exploring OKLCH color spaces for generating harmonious light and dark mode UI palettes automatically.`,
    img: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1000&q=80",
    category: "Design",
    tags: ["accessibility", "color", "draft"],
    readTime: "4 min read",
    status: "draft",
    daysAgo: 2,
    likeCount: 0,
  },
];

async function seed() {
  const isReset = process.argv.includes("--reset");
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/BlogApp";

  mongoose.set("strictQuery", false);
  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri);
  console.log("Connected.");

  if (isReset) {
    console.log("--reset flag detected: clearing Blog, User, and Category collections...");
    await Promise.all([
      Blog.deleteMany({}),
      User.deleteMany({}),
      Category.deleteMany({}),
    ]);
  }

  // 1. Seed Categories
  const categoryMap = new Map();
  let categoriesCreated = 0;
  for (const catData of SEED_CATEGORIES) {
    let cat = await Category.findOne({ slug: catData.slug });
    if (!cat) {
      cat = await Category.create(catData);
      categoriesCreated += 1;
    } else {
      cat.name = catData.name;
      cat.description = catData.description;
      cat.color = catData.color;
      await cat.save();
    }
    categoryMap.set(cat.name.toLowerCase(), cat);
  }
  console.log(
    `Categories ready: ${SEED_CATEGORIES.length} total (${categoriesCreated} newly created).`
  );

  // 2. Seed Users (Writers + Readers)
  const userMap = new Map();
  const allUsersList = [];
  let usersCreated = 0;
  for (const userData of SEED_USERS) {
    let user = await User.findOne({ email: userData.email });
    if (!user) {
      const hashedPassword = bcrypt.hashSync(userData.password, 10);
      user = await User.create({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role,
        username: userData.username,
        bio: userData.bio,
        avatar: userData.avatar,
        location: userData.location,
        website: userData.website,
        blogs: [],
        savedBlogs: [],
      });
      usersCreated += 1;
    } else {
      user.role = userData.role;
      await user.save();
    }
    userMap.set(user.email, user);
    allUsersList.push(user);
  }
  console.log(
    `Users ready: ${SEED_USERS.length} total (${usersCreated} newly created).`
  );

  // 3. Seed Blogs (and link to Users, Categories, and Likes)
  let blogsCreated = 0;
  const createdOrFoundBlogs = [];
  for (const blogData of SEED_BLOGS) {
    const author = userMap.get(blogData.authorEmail);
    if (!author) continue;

    const matchedCat =
      categoryMap.get(blogData.category.toLowerCase()) ||
      categoryMap.get("general");

    let blog = await Blog.findOne({
      title: blogData.title,
      user: author._id,
    });

    const sampleLikes = allUsersList
      .slice(0, Math.min(blogData.likeCount || 0, allUsersList.length))
      .map((u) => u._id);

    const postDate = new Date(
      Date.now() - (blogData.daysAgo || 0) * 24 * 60 * 60 * 1000
    );

    if (!blog) {
      blog = await Blog.create({
        title: blogData.title,
        summary: blogData.summary,
        desc: blogData.desc,
        img: blogData.img,
        category: matchedCat ? matchedCat.name : blogData.category,
        categoryId: matchedCat ? matchedCat._id : null,
        tags: blogData.tags,
        readTime: blogData.readTime,
        status: blogData.status,
        likes: sampleLikes,
        user: author._id,
        date: postDate,
      });
      blogsCreated += 1;
    } else if (!blog.categoryId && matchedCat) {
      blog.categoryId = matchedCat._id;
      await blog.save();
    }

    createdOrFoundBlogs.push(blog);

    const alreadyLinked = author.blogs.some(
      (id) => id.toString() === blog._id.toString()
    );
    if (!alreadyLinked) {
      author.blogs.push(blog._id);
      await author.save();
    }
  }

  // 4. Pre-seed bookmarks for Reader profiles
  const publishedBlogs = createdOrFoundBlogs.filter(
    (b) => b.status !== "draft"
  );
  const emma = userMap.get("emma@example.com");
  const rohan = userMap.get("rohan@example.com");
  if (emma && emma.savedBlogs.length === 0 && publishedBlogs.length >= 4) {
    emma.savedBlogs = publishedBlogs.slice(0, 4).map((b) => b._id);
    await emma.save();
  }
  if (rohan && rohan.savedBlogs.length === 0 && publishedBlogs.length >= 7) {
    rohan.savedBlogs = publishedBlogs.slice(2, 6).map((b) => b._id);
    await rohan.save();
  }

  // Link any older unlinked blogs to matching Category docs
  const unlinkedBlogs = await Blog.find({ categoryId: null });
  for (const existingBlog of unlinkedBlogs) {
    const key = (existingBlog.category || "general").trim().toLowerCase();
    const matchedCat = categoryMap.get(key) || categoryMap.get("general");
    if (matchedCat) {
      existingBlog.category = matchedCat.name;
      existingBlog.categoryId = matchedCat._id;
      await existingBlog.save();
    }
  }

  console.log(
    `Blogs ready: ${SEED_BLOGS.length} sample posts processed (${blogsCreated} newly created).`
  );
  console.log("\nDemo login credentials:");
  for (const u of SEED_USERS) {
    console.log(`  - [${u.role.toUpperCase()}] ${u.name}: ${u.email} / ${u.password}`);
  }

  await mongoose.disconnect();
  console.log("\nDatabase seeding completed.");
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore disconnect errors
  }
  process.exit(1);
});
