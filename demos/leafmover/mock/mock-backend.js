// Copied from the CELM repo's mock-server.js (local sample backend, not in git) for the portfolio demo.
// Only four changes, so the sample data stays as it is:
//   1. express/cors come from ./shim.js (an in-browser look-alike) instead of npm;
//   2. the PORT line is gone (no process.env in the browser);
//   3. app.listen is gone (requests arrive through the axios adapter in ./index.js);
//   4. app is exported at the end.
// Sample-data backend for trying the Leafmover merchant app without the live API.
// Local only: listed in .git/info/exclude, never committed.
// Run: MOCK_PORT=4001 node mock-server.js, with VITE_API_BASE_URL=http://localhost:4001
// Log in with any email and password. The email picks the merchant's country:
//   anything@… (Nigeria, NGN) · us@… (USD) · uk@… (GBP) · de@… (EUR)
// Everything lives in memory, so edits last until the server restarts.
import { express, cors, Buffer } from "./shim.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

const MERCHANTS = {
  NG: { country: "Nigeria", countryCode: "NG", currency: "NGN", state: "Lagos", localGovernment: "Eti-Osa", city: "Lekki", timezone: "Africa/Lagos", firstName: "Ada", lastName: "Okafor", businessName: "Ada's Studio", scale: 1500 },
  US: { country: "United States", countryCode: "US", currency: "USD", state: "California", localGovernment: "", city: "Oakland", timezone: "America/Los_Angeles", firstName: "Jordan", lastName: "Lee", businessName: "Lee Design Co", scale: 1 },
  GB: { country: "United Kingdom", countryCode: "GB", currency: "GBP", state: "England", localGovernment: "", city: "London", timezone: "Europe/London", firstName: "Sam", lastName: "Patel", businessName: "Patel Prints", scale: 0.8 },
  DE: { country: "Germany", countryCode: "DE", currency: "EUR", state: "Berlin", localGovernment: "", city: "Berlin", timezone: "Europe/Berlin", firstName: "Lena", lastName: "Fischer", businessName: "Fischer Atelier", scale: 0.9 },
};
const BANKS = {
  NG: [["Access Bank", "044"], ["GTBank", "058"], ["Zenith Bank", "057"], ["First Bank", "011"], ["Kuda", "50211"], ["Opay", "999992"]],
  US: [["Chase", "021000021"], ["Bank of America", "026009593"], ["Wells Fargo", "121000248"]],
  GB: [["Barclays", "20-00-00"], ["HSBC UK", "40-00-00"], ["Monzo", "04-00-04"]],
  DE: [["Deutsche Bank", "DEUTDEFF"], ["Commerzbank", "COBADEFF"], ["N26", "NTSBDEB1"]],
};
const IMG = id => `https://images.unsplash.com/${id}?w=800&q=70&auto=format&fit=crop`;
const DAY = 864e5;
const iso = offsetDays => new Date(Date.now() + offsetDays * DAY).toISOString();
const dateKey = offsetDays => iso(offsetDays).slice(0, 10);
const slugify = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const codeFromEmail = email => {
  const local = String(email || "").toLowerCase().split("@")[0];
  if (/^us/.test(local)) return "US";
  if (/^(uk|gb)/.test(local)) return "GB";
  if (/^(de|eu)/.test(local)) return "DE";
  return "NG";
};

const state = {};
const merchantState = code => {
  if (state[code]) return state[code];
  const m = MERCHANTS[code];
  const money = n => Math.round(n * m.scale * 100) / 100;
  const shop = `${slugify(m.businessName).replace(/-/g, "")}.leafmover.com`;
  const base = (i, name, type, price, extra = {}) => ({
    id: `p${i}`, name, type, slug: slugify(name), status: "Published", price: money(price), currency: m.currency,
    description: `${name}. Sample item for trying the dashboard.`, category: "", thumbnailUrl: "", subdomain: shop,
    downloads: 0, downloadsCount: 0, revenue: 0, totalRevenue: 0, transactions: 0, createdAt: iso(-i * 6), ...extra,
  });

  // Digital products
  const digital = [
    ["Brand Starter Kit", 25, 412, "photo-1626785774573-4b799315345d"], ["Lightroom Preset Pack", 12, 1280, "photo-1452587925148-ce544e77e70d"],
    ["Small Business Budget Planner", 9, 655, "photo-1554224155-6726b3ff858f"], ["Social Media Content Calendar", 15, 236, "photo-1611162617213-7d7a39e9b1d7"],
    ["Wedding Photo Templates", 30, 88, "photo-1519741497674-611481863552"],
  ].map(([name, price, dl, img], i) => base(i + 1, name, "digital", price, {
    status: i === 4 ? "Draft" : "Published", downloads: dl, downloadsCount: dl, revenue: money(price * dl), totalRevenue: money(price * dl), transactions: dl,
    thumbnailUrl: IMG(img), category: i < 2 ? "Design" : "Business",
  }));

  // Physical products: the merchant delivers them. Delivery fees are free, one price, or by area.
  const areasFor = code => code === "NG"
    ? [["Lagos Mainland", 2], ["Lagos Island", 2.5], ["Outside Lagos", 5], ["Pick up from our studio", 0]]
    : [["Local delivery", 5], ["Nationwide", 9], ["Pick up", 0]];
  const physical = [
    base(6, "Ankara Print Shirt", "digital", 18, { productKind: "physical", stock: 24, thumbnailUrl: IMG("photo-1523381210434-271e8be1f52b"), category: "Clothing",
      images: [IMG("photo-1489987707025-afc232f7ea0f"), IMG("photo-1602810318383-e386cc2a3ccf"), IMG("photo-1576566588028-4147f3842f27")],
      description: "Short-sleeve shirt in a bold Ankara print. Sizes S to XXL. Tell us your size when we call to arrange delivery.",
      delivery: { feeType: "area", fee: 0, areas: areasFor(code).map(([name, fee], i) => ({ id: `area_${i + 1}`, name, fee: money(fee) })), time: "1 to 3 working days" } }),
    base(7, "Shea Butter Body Cream", "digital", 8, { productKind: "physical", stock: 6, thumbnailUrl: IMG("photo-1556228578-8c89e6adf883"), category: "Skincare",
      images: [IMG("photo-1608248543803-ba4f8c70ae0b"), IMG("photo-1571781926291-c477ebfd024b")],
      description: "Whipped shea butter with coconut oil, 250ml jar.", delivery: { feeType: "flat", fee: money(1.5), areas: [], time: "2 to 4 working days" } }),
    base(8, "Leather Slides", "digital", 25, { productKind: "physical", stock: 0, thumbnailUrl: IMG("photo-1603252109303-2751441dd157"), category: "Shoes",
      description: "Handmade leather slides. Sizes 38 to 46.", delivery: { feeType: "free", fee: 0, areas: [], time: "3 to 5 working days" } }),
  ];

  // Sample event speakers (details.speakers): seven on the meetup so the customer page shows the carousel.
  const SPEAKER = (id, name, photo, about, links = []) => ({ id, name, photoUrl: photo ? IMG(photo).replace("w=800", "w=320") : "", about, links });
  const meetupSpeakers = [
    SPEAKER("spk_a1", "Funmi Adeyemi", "photo-1531123897727-8f129e1688ce", "Brand designer and founder of Studio Ayo. She has helped over 40 Lagos businesses find their look.\n\nBefore starting Studio Ayo, Funmi spent six years designing packaging for food and beauty brands across West Africa. Her team now works with small shops, restaurants and fashion labels on logos, packaging and shop fronts.\n\nAt the meetup she will walk through three real rebrands, what each one cost, and the simple changes that brought customers back.", [{ network: "linkedin", url: "https://www.linkedin.com/in/funmi-adeyemi" }, { network: "instagram", url: "https://www.instagram.com/studioayo" }, { network: "website", url: "https://studioayo.com" }]),
    SPEAKER("spk_a2", "Tobi Lawal", "photo-1506277886164-e25aa3f4ef7f", "Photographer who shoots for fashion labels across West Africa. Talking about pricing your first shoot.\n\nTobi started with a borrowed camera in 2017 and now runs a studio in Surulere. He will share the price list he wishes he had on day one.", [{ network: "x", url: "https://x.com/tobishoots" }, { network: "instagram", url: "https://www.instagram.com/tobilawal.studio" }]),
    SPEAKER("spk_a3", "Kelechi Nwosu", "photo-1522529599102-193c0d76b5b6", "Runs a 30-person creative agency in Yaba. Sharing how he found his first ten clients."),
    SPEAKER("spk_a4", "Zainab Bello", "photo-1589156280159-27698a70f29e", "Illustrator and children's book author, now selling prints to customers in six countries."),
    SPEAKER("spk_a5", "Daniel Okafor", "photo-1531384441138-2736e62e0919", "Filmmaker and editor. He will show how small shops can make short videos on a phone."),
    SPEAKER("spk_a6", "Ngozi Eze", "photo-1573496359142-b8d87734a5a2", "Hosts the Creative Money podcast. Answering your questions on saving and tax."),
    SPEAKER("spk_a7", "Ife Akande", "", "Community lead at The Hub. Your host for the afternoon."),
  ];
  const masterclassSpeakers = [
    SPEAKER("spk_b1", "Ngozi Eze", "photo-1573496359142-b8d87734a5a2", "Hosts the Creative Money podcast and has coached over 200 small business owners on pricing.", [{ network: "linkedin", url: "https://www.linkedin.com/in/ngozi-eze" }, { network: "youtube", url: "https://www.youtube.com/@creativemoney" }]),
    SPEAKER("spk_b2", "Kelechi Nwosu", "photo-1522529599102-193c0d76b5b6", "Runs a creative agency in Yaba and reviews prices live with attendees."),
  ];
  // Courses, events and communities are products with a type and a details payload
  const courses = [
    base(11, "Photography for Beginners", "course", 40, { category: "Creative skills", thumbnailUrl: IMG("photo-1502920917128-1aa500764cbd"), details: { access: "Lifetime", resources: [], lessons: [
      { id: "l1", title: "Know your camera", duration: 14, video: "https://drive.google.com/file/d/1sampleLessonVideo/view", notes: "Aperture, shutter speed and ISO in plain words." },
      { id: "l2", title: "Light and composition", duration: 22, video: "https://www.youtube.com/watch?v=sampleLesson2", notes: "Use window light and the rule of thirds." },
      { id: "l3", title: "Editing your first shoot", duration: 18, video: "", notes: "A simple edit you can repeat on every photo." }] } }),
    base(12, "Start a Small Bakery", "course", 25, { category: "Business", thumbnailUrl: IMG("photo-1509440159596-0249088772ff"), details: { access: "Lifetime", resources: [], lessons: [
      { id: "l1", title: "Pricing your cakes", duration: 16, video: "", notes: "" }, { id: "l2", title: "Getting your first 20 customers", duration: 20, video: "", notes: "" }] } }),
    base(13, "Free: Instagram Basics", "course", 0, { category: "Marketing", status: "Draft", details: { access: "Lifetime", resources: [], lessons: [{ id: "l1", title: "Set up your profile", duration: 8, video: "", notes: "" }] } }),
  ];
  const events = [
    base(21, "Lagos Creatives Meetup", "event", 8, { category: "Workshop", thumbnailUrl: IMG("photo-1511578314322-379afb476865"), details: { date: dateKey(7), time: "14:00", endTime: "17:00", timezone: m.timezone, mode: "physical", location: "The Hub, Victoria Island, Lagos", meetingUrl: "", ticketName: "Early bird", capacity: 73, resources: [], speakers: meetupSpeakers,
      tickets: [{ id: "tkt_early", name: "Early bird", price: money(8), capacity: 3 }, { id: "tkt_regular", name: "Regular", price: money(10), capacity: 60 }, { id: "tkt_vip", name: "VIP", price: money(25), capacity: 10 }] } }),
    base(22, "Pricing Masterclass (Online)", "event", 15, { category: "Masterclass", thumbnailUrl: IMG("photo-1552664730-d307ca884978"), details: { date: dateKey(14), time: "18:00", endTime: "19:30", timezone: m.timezone, mode: "online", location: "", meetingUrl: "https://meet.google.com/abc-defg-hij", ticketName: "General admission", capacity: 200, resources: [], speakers: masterclassSpeakers } }),
    base(23, "Year-end Pop-up Market", "event", 0, { category: "Market", status: "Draft", details: { date: dateKey(30), time: "10:00", endTime: "18:00", timezone: m.timezone, mode: "physical", location: "Lekki Phase 1, Lagos", meetingUrl: "", ticketName: "Free entry", capacity: 300, resources: [] } }),
  ];
  const communities = [
    base(31, "Creators Circle", "community", 8, { category: "Membership", thumbnailUrl: IMG("photo-1529156069898-49953e39b3ac"), details: { welcome: "Welcome in! Introduce yourself in the first post.", guidelines: "Be kind. No spam. Share what you're working on.", resources: [],
      group: { network: "whatsapp", url: "https://chat.whatsapp.com/SampleCreatorsCircle" } } }),
    base(32, "Bakers Club", "community", 0, { category: "Free group", details: { welcome: "Share your bakes and recipes here.", guidelines: "Keep it friendly.", resources: [] } }),
  ];
  const products = [...physical, ...digital, ...courses, ...events, ...communities];

  // Customers
  const people = [["Chioma", "Eze", "Female"], ["Tunde", "Bakare", "Male"], ["Amaka", "Nwosu", "Female"], ["Seyi", "Adeyemi", "Male"], ["Aisha", "Bello", "Female"],
    ["Emeka", "Obi", "Male"], ["Ngozi", "Okonkwo", "Female"], ["Kunle", "Afolabi", "Male"], ["Funke", "Ajayi", "Female"], ["Ibrahim", "Musa", "Male"]];
  const customers = people.map(([firstName, lastName, gender], i) => ({
    id: `c${i + 1}`, firstName, lastName, name: `${firstName} ${lastName}`, gender, email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
    phone: `+234 80${i} 555 01${String(i).padStart(2, "0")}`, status: i % 3 ? "Active" : "New", tag: i % 2 ? "Returning" : "New",
    totalSpent: money(40 + i * 37), total: money(40 + i * 37), downloads: (i * 3) % 7, totalDownloads: (i * 3) % 7, appointments: i % 3,
    createdAt: iso(-i * 5), created: dateKey(-i * 5), country: [7, 9].includes(i) ? "United Kingdom" : i === 4 ? "Ghana" : m.country,
  }));

  // Team
  const team = [
    { id: "tm1", fullName: `${m.firstName} ${m.lastName}`, email: `owner@${shop}`, status: "active", role: "owner", metadata: { roleLabel: "Owner", emailUpdates: true } },
    // Team access (docs/team-access.md): what each member can open in the merchant app.
    { id: "tm2", fullName: "Bisi Coker", email: "bisi@example.com", status: "active", role: "member", invitedAt: "2026-11-02T10:00:00Z",
      access: { products: "selected", productIds: products.filter(p => p.status !== "Draft").slice(0, 2).map(p => p.id), customers: true, finance: false, analytics: false, website: false, settings: false }, metadata: { roleLabel: "Photographer", emailUpdates: true } },
    { id: "tm3", fullName: "Femi Lawal", email: "femi@example.com", status: "pending", role: "member", invitedAt: "2026-11-24T15:30:00Z", inviteToken: `inv-${code}-femi`,
      access: { products: "none", productIds: [], customers: false, finance: true, analytics: false, website: false, settings: false }, metadata: { roleLabel: "Makeup artist", emailUpdates: false } },
  ];

  // Appointment services (the editor's draft shape)
  const hours = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day, i) => ({ day, enabled: i < 6, start: "09:00", end: i === 5 ? "14:00" : "17:00" }));
  const studio = { id: "loc1", name: "Lekki studio", address: "12 Admiralty Way, Lekki Phase 1, Lagos", selected: true };
  const svc = (id, name, category, subcategory, price, duration, extra = {}) => ({
    id, persisted: true, name, category, subcategory, description: `${name} with our team.`, image: "", staff: [], staffIds: ["tm1"], currency: m.currency,
    price: money(price), duration, mode: "physical", provider: "google_meet", meetingUrl: "", instructions: "Please arrive 10 minutes early.",
    locations: [studio], timezone: m.timezone, hours, buffer: 15, notice: 24, horizon: 60, cancellation: 24, status: "Published", createdAt: iso(-20), ...extra,
  });
  const services = [
    svc("s1", "Portrait Photo Session", "Photography", "Portraits", 60, 60, { staffIds: ["tm1", "tm2"], image: IMG("photo-1554151228-14d9def656e4") }),
    svc("s2", "Bridal Makeup", "Beauty", "Makeup", 90, 120, { staffIds: ["tm3"], image: IMG("photo-1487412947147-5cebf100ffc2") }),
    svc("s3", "Brand Strategy Call", "Consulting", "Branding", 40, 45, { mode: "online", locations: [], meetingUrl: "" }),
    svc("s4", "Free Discovery Chat", "Consulting", "Intro", 0, 15, { mode: "online", locations: [], status: "Draft" }),
  ];
  const categories = [{ name: "Photography", children: ["Portraits", "Events"] }, { name: "Beauty", children: ["Makeup", "Hair"] }, { name: "Consulting", children: ["Branding", "Intro"] }];
  const staffName = id => team.find(t => t.id === id)?.fullName || "";

  // Bookings spread around today
  const bookingPlan = [[-6, "10:00", 0, 0, "Completed"], [-4, "13:00", 1, 2, "Completed"], [-2, "11:00", 2, 3, "Cancelled"], [-1, "15:00", 0, 4, "Completed"],
    [0, "10:00", 0, 5, "Confirmed"], [0, "14:30", 2, 6, "Confirmed"], [1, "09:30", 1, 7, "Pending"], [2, "12:00", 0, 8, "Confirmed"], [3, "16:00", 2, 9, "Pending"],
    [5, "11:00", 1, 1, "Confirmed"], [8, "10:00", 0, 3, "Pending"], [10, "13:30", 2, 0, "Confirmed"]];
  const bookings = bookingPlan.map(([d, time, si, ci, status], i) => {
    const s = services[si], c = customers[ci];
    return { id: `b${i + 1}`, serviceId: s.id, service: s.name, category: s.category, duration: s.duration, guest: c.name, guestEmail: c.email,
      staffId: s.staffIds[0], staff: staffName(s.staffIds[0]), date: dateKey(d), time, status, notes: "",
      location: s.mode === "online" ? "Google Meet" : s.locations[0]?.name || "", price: s.price, currency: m.currency };
  });

  // Purchase and booking records for the combined customer view
  const records = [];
  const addRecord = (category, product, c, i, extra = {}) => records.push({
    id: `r${records.length + 1}`, category, productId: product.id, productName: product.name, buyerName: c.name, buyerEmail: c.email,
    amount: product.price, currency: m.currency, date: dateKey(-((i * 3) % 25)), status: "Paid", ...extra,
  });
  digital.slice(0, 4).forEach((p, pi) => customers.slice(pi, pi + 4).forEach((c, i) => addRecord("digital", p, c, i + pi, { downloads: (i + pi) % 3 === 2 ? 0 : 1 + ((i + pi) % 2) })));
  courses.slice(0, 2).forEach((p, pi) => customers.slice(pi * 3, pi * 3 + 4).forEach((c, i) => addRecord("courses", p, c, i, { progress: [100, 67, 33, 0][i] })));
  events.slice(0, 2).forEach((p, pi) => customers.slice(pi * 2 + 1, pi * 2 + 6).forEach((c, i) => {
    const type = p.details.tickets ? p.details.tickets[i < 3 ? 0 : 1] : null;
    addRecord("events", p, c, i, { checkedIn: false, ticketName: type ? type.name : p.details.ticketName, ...(type ? { ticketTypeId: type.id, amount: type.price } : {}) });
  }));
  communities.forEach((p, pi) => customers.slice(pi * 4, pi * 4 + 5).forEach((c, i) => addRecord("community", p, c, i)));
  bookings.filter(b => b.status !== "Cancelled").forEach((b, i) => records.push({
    id: `r${records.length + 1}`, category: "appointments", productId: b.serviceId, productName: b.service, buyerName: b.guest, buyerEmail: b.guestEmail,
    amount: b.price, currency: m.currency, date: b.date, status: b.status, bookingId: b.id,
  }));
  // Event tickets: every third sample ticket was "bought before random IDs" and keeps a numbered ticket (legacy).
  const minutesAgo = n => new Date(Date.now() - n * 60000).toISOString();
  records.filter(r => r.category === "events").forEach((r, i) => {
    r.buyerPhone = customers.find(c => c.email === r.buyerEmail)?.phone || "";
    // One ticket bought for someone else, so "Booked by" differs from the ticket holder.
    if (i === 1) { r.recipientName = "Kemi Adebayo"; r.recipientEmail = "kemi.adebayo@example.com"; }
    r.ticketLegacy = i % 3 === 2;
    r.ticketNumber = r.ticketLegacy ? `LM-${r.id.replace(/\D/g, "").padStart(5, "0")}` : randomTicket();
    const host = `${m.firstName} ${m.lastName}`;
    r.checkInLog = i === 0 ? [{ action: "in", at: minutesAgo(95), source: "self" }]
      : i === 1 ? [{ action: "in", at: minutesAgo(120), source: "self" }, { action: "out", at: minutesAgo(40), source: "manual", by: host }]
      : i === 3 ? [{ action: "in", at: minutesAgo(30), source: "manual", by: host }]
      : [];
    r.checkedIn = checkInStatus(r) === "in";
  });

  // Orders for physical products: phone, address, area, quantity and where delivery is up to.
  const host = `${m.firstName} ${m.lastName}`;
  const ADDRESSES = code === "NG" ? [
    { line1: "14 Adeniran Ogunsanya Street", city: "Surulere", state: "Lagos" }, { line1: "Plot 5, Admiralty Way", city: "Lekki Phase 1", state: "Lagos" },
    { line1: "22 Ring Road", city: "Ibadan", state: "Oyo" }, { line1: "8 Allen Avenue", city: "Ikeja", state: "Lagos" }, { line1: "3 Akin Adesola Street", city: "Victoria Island", state: "Lagos" },
  ] : [
    { line1: "120 Market Street", city: m.city, state: m.state }, { line1: "45 High Street", city: m.city, state: m.state }, { line1: "9 Station Road", city: m.city, state: m.state },
    { line1: "77 Park Lane", city: m.city, state: m.state }, { line1: "2 Mill Road", city: m.city, state: m.state },
  ];
  const AREA_OF = [0, 1, 2, 0, 1];
  // One entry per checkout: [customer, [[product, quantity], …], delivery step, minutes ago]. Some checkouts have
  // more than one product: they share one order ID, one reference and one delivery fee (the highest).
  const ORDER_PLAN = [
    [0, [[0, 1], [1, 1]], "new", 35], [1, [[0, 2]], "new", 180], [5, [[1, 2]], "new", 90], [2, [[0, 1]], "on_the_way", 60 * 26],
    [6, [[1, 1], [2, 1]], "delivered", 60 * 24 * 3], [3, [[0, 1]], "delivered", 60 * 24 * 4], [4, [[0, 3]], "delivered", 60 * 24 * 9],
    [7, [[2, 1]], "delivered", 60 * 24 * 12], [8, [[2, 1]], "delivered", 60 * 24 * 15],
  ];
  let purchaseNo = 0;
  ORDER_PLAN.forEach(([ci, lines, fulfilmentStatus, mins], i) => {
    const c = customers[ci];
    const a = i % ADDRESSES.length;
    const feeOf = product => {
      const d = product.delivery;
      return d.feeType === "flat" ? d.fee : d.feeType === "area" ? d.areas[AREA_OF[a]].fee : 0;
    };
    const areaOf = product => (product.delivery.feeType === "area" ? product.delivery.areas[AREA_OF[a]].name : "");
    const orderFee = Math.max(...lines.map(([pi]) => feeOf(physical[pi])));
    const feeIndex = lines.findIndex(([pi]) => feeOf(physical[pi]) === orderFee);
    const deliveryArea = lines.map(([pi]) => areaOf(physical[pi])).find(Boolean) || "";
    const at = minutesAgo(mins);
    const log = [{ status: "new", at }];
    if (fulfilmentStatus !== "new") log.push({ status: "on_the_way", at: minutesAgo(Math.max(5, mins - 60 * 20)), by: host });
    if (fulfilmentStatus === "delivered") log.push({ status: "delivered", at: minutesAgo(Math.max(1, mins - 60 * 44)), by: host });
    const batch = [];
    lines.forEach(([pi, quantity], li) => {
      const product = physical[pi];
      const itemsTotal = Math.round(product.price * quantity * 100) / 100;
      const deliveryFee = li === feeIndex ? orderFee : 0;
      purchaseNo += 1;
      batch.push({
        id: `ord${purchaseNo}`, orderId: `o${4810 + i}`, category: "digital", productKind: "physical", productId: product.id, productName: product.name,
        buyerName: c.name, buyerEmail: c.email, buyerPhone: c.phone,
        quantity, itemsTotal, deliveryFee, deliveryArea, deliveryAddress: ADDRESSES[a],
        deliveryNote: i === 1 ? "Please call before you come. The gate is blue." : "",
        amount: Math.round((itemsTotal + deliveryFee) * 100) / 100, currency: m.currency, date: at, status: "Paid",
        fulfilmentStatus, fulfilmentLog: log.map(entry => ({ ...entry })), reference: `LM-ORD-${String(4810 + i)}`,
      });
    });
    records.unshift(...batch); // Items keep the order they were added to the cart.
  });
  physical.forEach(p => {
    const orders = records.filter(r => r.productId === p.id);
    p.transactions = orders.length;
    // A product's revenue is what its items sold for; delivery belongs to the order.
    p.totalRevenue = p.revenue = Math.round(orders.reduce((t, r) => t + (r.itemsTotal ?? r.amount), 0) * 100) / 100;
  });

  const posts = {
    p31: [
      { id: "post1", title: "Welcome to the Circle", body: "So glad you're here. Tell us what you're making this month.", isHost: true, name: `${m.firstName} ${m.lastName}`, createdAt: iso(-9) },
      { id: "post2", title: "Monthly challenge", body: "Post one finished piece by Friday. I'll share feedback on every one.", isHost: true, name: `${m.firstName} ${m.lastName}`, createdAt: iso(-3) },
      { id: "post3", title: "", body: "Just joined! I make bead jewellery in Ibadan.", isHost: false, name: "Funke Ajayi", createdAt: iso(-1) },
    ],
    p32: [{ id: "post4", title: "Share your weekend bake", body: "Drop a photo and the recipe.", isHost: true, name: `${m.firstName} ${m.lastName}`, createdAt: iso(-2) }],
  };

  // Money in, per currency
  const transactions = records.filter(r => Number(r.amount) > 0).slice(0, 30).map((r, i) => ({
    id: `t${i + 1}`, name: r.productName, productName: r.productName, customerName: r.buyerName, subdomain: shop, date: r.date,
    price: r.amount, amount: r.amount, currency: m.currency, status: i % 6 === 2 ? "Pending" : "Completed", type: "credit", direction: "in",
    // The customer and payment details the Finance drawer shows.
    ...(() => { const c = customers.find(x => x.email === r.buyerEmail) || {}; return { customerId: c.id || "", customerEmail: r.buyerEmail, customerPhone: r.buyerPhone || c.phone || "", customerCountry: c.country || m.country }; })(),
    reference: r.reference || `LM-${String(70412 + i * 37)}`, category: r.category, productKind: r.productKind || "", deliveryArea: r.deliveryArea || "",
  }));
  // Checkout attempts that didn't end in money: customers who left before paying (abandoned) and payments the
  // payment partner turned down (failed, with why). They show in the payment history but never in the balances.
  const FAILS = [
    ["customer", "Not enough money in the account"], ["customer", "Wrong card PIN"], ["bank", "The customer's bank declined the payment"],
  ];
  const attempt = (status, i, extra = {}) => {
    const c = customers[(i * 3) % customers.length], r = records[(i * 5) % records.length];
    return {
      id: `t${transactions.length + i + 1}`, name: r.productName, productName: r.productName, customerName: c.name, subdomain: shop,
      date: new Date(Date.now() - (i * 7 + 2) * 3600000).toISOString(), price: r.amount, amount: r.amount, currency: m.currency, status,
      type: "credit", direction: "in", customerId: c.id, customerEmail: c.email, customerPhone: c.phone, customerCountry: c.country || m.country,
      reference: `LM-${String(80100 + i * 41)}`, category: r.category, productKind: r.productKind || "", ...extra,
    };
  };
  const attempts = [
    ...FAILS.map(([failureCategory, failureReason], i) => attempt("Failed", i, { failureCategory, failureReason })),
    ...Array.from({ length: 9 }, (_, i) => attempt("Abandoned", i + FAILS.length)),
  ];
  transactions.push(...attempts);
  transactions.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const sum = list => Math.round(list.reduce((t, x) => t + Number(x.price || 0), 0) * 100) / 100;

  state[code] = {
    m, shop, products, customers, team, services, categories, bookings, records, posts, transactions, payouts: [],
    template: { selectedTemplateId: null, config: null },
    user: { id: `u-${code}`, firstName: m.firstName, lastName: m.lastName, name: `${m.firstName} ${m.lastName}`, fullName: `${m.firstName} ${m.lastName}`,
      email: `${code.toLowerCase()}@test.com`, country: m.country, countryCode: m.countryCode, currency: m.currency, businessName: m.businessName,
      businessLocation: { country: m.country, state: m.state, city: m.city }, initialized: true, isVerified: true, shopUrl: shop, teamRole: "owner" },
    business: { country: m.country, payoutMethod: code === "NG" ? "bank" : "", businessName: m.businessName, businessDescription: "Photography, beauty and creative classes in Lagos.",
      businessType: "Creative", shopUrl: shop, timezone: m.timezone, defaultBufferMinutes: 15, sellingCurrencies: [m.currency],
      location: { country: m.country, countryCode: m.countryCode, state: m.state, localGovernment: m.localGovernment, city: m.city, postalCode: "", address: "12 Admiralty Way", currency: m.currency },
      bankName: code === "NG" ? "GTBank" : "", bankCode: code === "NG" ? "058" : "", accountNumber: code === "NG" ? "0123456789" : "",
      accountName: code === "NG" ? `${m.firstName} ${m.lastName}`.toUpperCase() : "", feeOwnership: "customer", currency: m.currency },
    summary() {
      const done = transactions.filter(t => t.status === "Completed"), pending = transactions.filter(t => t.status === "Pending");
      const paidOut = Math.round(this.payouts.reduce((t, p) => t + Number(p.amount), 0) * 100) / 100;
      // The provider takes 1.5% from each payment as it comes in: available = what's left of each completed payment,
      // minus payouts (docs/transaction-details.md, Processing fees).
      // Published naira rates for local payments: 1.5% + ₦100 (no ₦100 under ₦2,500), capped at ₦2,000 (paymentFees.js).
      const feeOf = t => { const paid = Number(t.price || 0); let fee = paid * 0.015; if (m.currency === "NGN") { if (paid >= 2500) fee += 100; fee = Math.min(fee, 2000); } return Math.round(fee * 100) / 100; };
      const net = Math.round(done.reduce((total, t) => total + Number(t.price || 0) - feeOf(t), 0) * 100) / 100;
      const fees = Math.round(done.reduce((total, t) => total + feeOf(t), 0) * 100) / 100;
      const figures = { currency: m.currency, totalPayments: sum(transactions), netPayments: net, receivedPayments: Math.max(0, Math.round((net - paidOut) * 100) / 100), totalPayouts: paidOut, pendingPayments: sum(pending), fees };
      // How checkout went: every payment started, and where each one ended (docs/transaction-details.md, Checkout results).
      const failedList = transactions.filter(t => t.status === "Failed");
      const issues = Object.fromEntries(["customer", "fraud", "bank", "system"].map(key => [key, failedList.filter(t => t.failureCategory === key).length]));
      const checkout = { started: transactions.length, successful: done.length, pending: pending.length, failed: failedList.length,
        abandoned: transactions.filter(t => t.status === "Abandoned").length, issues };
      return { ...figures, checkout, balances: [{ currency: m.currency, total: figures.totalPayments, payouts: figures.totalPayouts, pending: figures.pendingPayments, available: figures.receivedPayments, fees: figures.fees }] };
    },
  };
  return state[code];
};

const ok = (res, data, extra = {}) => res.json({ success: true, data, ...extra });
const fail = (res, status, code, message, extra = {}) => res.status(status).json({ success: false, code, message, ...extra });

// Orders for physical products (docs/physical-products.md §3): one per checkout. Purchase records that came from the
// same checkout share an orderId; the order gathers their items, its one delivery fee and its delivery step.
const round2 = n => Math.round(n * 100) / 100;
function buildOrder(group) {
  const head = group[0];
  const items = group.map(r => ({
    purchaseId: r.id, productId: r.productId, productName: r.productName, quantity: Math.max(1, Number(r.quantity) || 1),
    unitPrice: round2((Number(r.itemsTotal ?? r.amount) || 0) / Math.max(1, Number(r.quantity) || 1)), amount: Number(r.itemsTotal ?? r.amount) || 0,
  }));
  const itemsTotal = round2(items.reduce((t, i) => t + i.amount, 0));
  const deliveryFee = round2(group.reduce((t, r) => t + (Number(r.deliveryFee) || 0), 0));
  return {
    id: head.orderId || head.id, reference: head.reference || head.orderId || head.id,
    buyerName: head.buyerName, buyerEmail: head.buyerEmail, buyerPhone: head.buyerPhone || "",
    items, itemCount: items.reduce((t, i) => t + i.quantity, 0), itemsTotal, deliveryFee,
    deliveryArea: group.map(r => r.deliveryArea).find(Boolean) || "", deliveryAddress: head.deliveryAddress || null, deliveryNote: head.deliveryNote || "",
    amount: round2(itemsTotal + deliveryFee), currency: head.currency, date: head.date, status: head.status || "Paid",
    fulfilmentStatus: head.fulfilmentStatus || "new", fulfilmentLog: head.fulfilmentLog || [],
  };
}
function ordersOf(s) {
  const groups = new Map();
  s.records.filter(r => r.productKind === "physical").forEach(r => {
    const key = r.orderId || r.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  });
  const thumb = id => s.products.find(p => p.id === id)?.thumbnailUrl || "";
  return [...groups.values()].map(group => {
    const order = buildOrder(group);
    order.items.forEach(item => { item.thumbnailUrl = thumb(item.productId); });
    return order;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));
}
/** One order, by its ID or (for older links) the ID of any purchase in it. */
const orderOf = (s, id) => ordersOf(s).find(o => o.id === id || o.items.some(i => i.purchaseId === id)) || null;

// Event check-in (see docs/event-check-in.md): random ticket IDs, and a log of every check-in and check-out.
const TICKET_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function randomTicket() {
  const pick = () => TICKET_CHARS[Math.floor(Math.random() * TICKET_CHARS.length)];
  return `LM-${pick()}${pick()}${pick()}-${pick()}${pick()}${pick()}`;
}
const normTicket = value => String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function checkInStatus(r) { const last = (r.checkInLog || []).at(-1); return last ? last.action : "not_arrived"; }
const checkInEntry = r => ({
  purchaseId: r.id, ticketNumber: r.ticketNumber, ticketLegacy: Boolean(r.ticketLegacy),
  attendeeName: r.recipientName || r.buyerName, attendeeEmail: r.recipientEmail || r.buyerEmail, ticketName: r.ticketName || "General admission",
  status: checkInStatus(r), lastAction: (r.checkInLog || []).at(-1) || null, log: r.checkInLog || [],
});
const appendCheckIn = (r, action, source, by) => {
  r.checkInLog = [...(r.checkInLog || []), { action, at: new Date().toISOString(), source, ...(by ? { by } : {}) }];
  r.checkedIn = action === "in";
};
const publicCheckIn = (r, product) => {
  const d = product.details || {};
  const last = (r.checkInLog || []).at(-1);
  return {
    ticketNumber: r.ticketNumber, attendeeName: r.recipientName || r.buyerName, buyerName: r.buyerName, ticketName: r.ticketName || d.ticketName || "General admission",
    event: { id: product.id, name: product.name, date: d.date, time: d.time, endTime: d.endTime, timezone: d.timezone, mode: d.mode, location: d.location },
    status: checkInStatus(r), lastAction: last ? { action: last.action, at: last.at } : null,
  };
};
// Finds the ticket for this event, asking legacy (numbered) tickets for the buyer's phone digits or email. Sends the error itself.
const findEventTicket = (req, res) => {
  const s = merchantState("NG");
  const product = s.products.find(p => p.id === req.params.eventId && p.type === "event");
  const wanted = normTicket(req.body?.ticket);
  if (!wanted) return fail(res, 400, "TICKET_REQUIRED", "Enter your ticket ID."), null;
  const r = product && s.records.find(x => x.productId === product.id && normTicket(x.ticketNumber) === wanted);
  if (!r) return fail(res, 404, "TICKET_NOT_FOUND", "We couldn't find that ticket for this event. Check the ID on your ticket."), null;
  if (r.ticketLegacy) {
    const phone = String(r.buyerPhone || "").replace(/\D/g, "");
    if (phone) {
      const digits = String(req.body?.phoneLast4 || "").replace(/\D/g, "");
      if (!digits) return fail(res, 403, "VERIFICATION_REQUIRED", "For this ticket, also enter the last 4 digits of the phone number used to buy it.", { verify: "phone" }), null;
      if (digits !== phone.slice(-4)) return fail(res, 403, "VERIFICATION_FAILED", "Those digits don't match the phone number on this ticket."), null;
    } else {
      const email = String(req.body?.email || "").trim().toLowerCase();
      if (!email) return fail(res, 403, "VERIFICATION_REQUIRED", "For this ticket, also enter the email address used to buy it.", { verify: "email" }), null;
      if (email !== String(r.buyerEmail || "").toLowerCase()) return fail(res, 403, "VERIFICATION_FAILED", "That email doesn't match this ticket."), null;
    }
  }
  return { r, product };
};
const notFound = (res, what) => res.status(404).json({ success: false, message: `${what} not found` });
const paginate = (list, q) => {
  const page = Math.max(1, Number(q.page) || 1), limit = Math.max(1, Number(q.limit) || 10);
  const search = String(q.search || "").toLowerCase();
  const filtered = search ? list.filter(x => JSON.stringify(x).toLowerCase().includes(search)) : list;
  return { items: filtered.slice((page - 1) * limit, page * limit), pagination: { page, limit, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / limit)) } };
};
const session = req => {
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const code = token.startsWith("mock-") ? token.slice(5).split("~")[0] : null;
  return MERCHANTS[code] ? merchantState(code) : null;
};
/** The team member a token belongs to: null for the owner, false when the member was removed (signed out). */
const memberOfToken = (req, s) => {
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const memberId = token.startsWith("mock-") ? token.slice(5).split("~")[1] : null;
  if (!memberId) return null;
  return s.team.find(t => t.id === memberId && t.role === "member") || false;
};
/** What a member may see: every product id they can open, or "all". */
const allowedIds = member => {
  if (!member) return "all";
  const a = member.access || {};
  if (a.products === "all") return "all";
  return new Set(a.products === "selected" ? (a.productIds || []).map(String) : []);
};
const allows = (member, id) => { const ids = allowedIds(member); return ids === "all" || ids.has(String(id)); };
const loginResponse = (res, code) => {
  const s = merchantState(code);
  ok(res, { user: s.user, tokens: { accessToken: `mock-${code}`, refreshToken: `mock-refresh-${code}`, expiresIn: 86400 } });
};

app.get("/api/health", (_req, res) => res.json({ status: "ok", mock: true }));
// A team member signs in with the email they were invited with (any password in the sample backend). Their token
// carries the member's id, and every request then only sees what their access allows (docs/team-access.md).
const ACCESS_AREAS = ["customers", "finance", "analytics", "website", "settings"];
const normaliseAccess = (a = {}) => ({
  products: ["all", "selected", "none"].includes(a.products) ? a.products : "none",
  productIds: a.products === "selected" ? (a.productIds || []).map(String) : [],
  ...Object.fromEntries(ACCESS_AREAS.map(k => [k, a[k] === true])),
});
const memberUser = (s, t) => {
  const [firstName, ...rest] = String(t.fullName || t.email).split(" ");
  return { id: `u-${t.id}`, firstName, lastName: rest.join(" "), name: t.fullName, fullName: t.fullName, email: t.email,
    country: s.user.country, countryCode: s.user.countryCode, currency: s.user.currency, businessName: s.user.businessName,
    businessLocation: s.user.businessLocation, initialized: true, isVerified: true, shopUrl: s.user.shopUrl,
    teamRole: "member", access: normaliseAccess(t.access) };
};
// Joining from an invite (docs/team-access.md): the link in the invite email opens /join/<token> in the merchant app.
const findInvite = token => {
  for (const code of Object.keys(MERCHANTS)) {
    const s = merchantState(code);
    const member = s.team.find(t => t.role === "member" && t.inviteToken && t.inviteToken === token);
    if (member) return { code, s, member };
  }
  return null;
};
const inviteView = ({ s, member }) => {
  const a = member.access || {};
  const names = a.products === "selected"
    ? [...s.products, ...s.services].filter(p => (a.productIds || []).includes(String(p.id))).map(p => p.name)
    : [];
  return { shopName: s.user.businessName, ownerName: s.user.fullName, fullName: member.fullName === member.email ? "" : member.fullName,
    email: member.email, status: member.status === "active" ? "accepted" : "pending", hasAccount: Boolean(member.passwordSet),
    access: { ...normaliseAccess(a), productNames: names } };
};
app.get("/api/v1/team/invites/:token", (req, res) => {
  const found = findInvite(req.params.token);
  if (!found) return fail(res, 404, "INVITE_NOT_FOUND", "This invite has expired or was cancelled.");
  ok(res, inviteView(found));
});
app.post("/api/v1/team/invites/:token/accept", (req, res) => {
  const found = findInvite(req.params.token);
  if (!found) return fail(res, 404, "INVITE_NOT_FOUND", "This invite has expired or was cancelled.");
  if (String(req.body?.password || "").length < 8) return fail(res, 400, "PASSWORD_REQUIRED", "Use at least 8 characters for your password.");
  const { code, s, member } = found;
  if (req.body?.fullName) member.fullName = String(req.body.fullName).trim();
  member.status = "active";
  member.passwordSet = true;
  ok(res, { user: memberUser(s, member), tokens: { accessToken: `mock-${code}~${member.id}`, refreshToken: `mock-refresh-${code}~${member.id}`, expiresIn: 86400 } });
});

app.post("/api/v1/auth/login", (req, res) => {
  if (!req.body?.email || !req.body?.password) return res.status(400).json({ success: false, message: "Email and password are required" });
  const email = String(req.body.email).trim().toLowerCase();
  for (const code of Object.keys(MERCHANTS)) {
    const s = merchantState(code);
    const member = s.team.find(t => t.role === "member" && String(t.email).toLowerCase() === email);
    if (member) {
      member.status = "active"; // accepting the invite
      return ok(res, { user: memberUser(s, member), tokens: { accessToken: `mock-${code}~${member.id}`, refreshToken: `mock-refresh-${code}~${member.id}`, expiresIn: 86400 } });
    }
  }
  loginResponse(res, codeFromEmail(email));
});
app.post("/api/v1/auth/google-login", (_req, res) => loginResponse(res, "NG"));
app.post("/api/v1/auth/logout", (_req, res) => ok(res, null));
app.post(["/api/v1/registration/start", "/api/v1/auth/forgot-password", "/api/v1/auth/reset-password"], (req, res) => ok(res, { sessionToken: "mock-session", email: req.body?.email }));

// Public shop feed and ticket access for the customer storefront (Leafmovers_booking_site). Every shop URL serves the NG sample shop.
// Never in public payloads: a community's members' group link (members get it on their access page).
// What the public shop may see: never the members' group link, and no venue address when the organiser keeps it
// private (showAddress: false). Ticket holders get both from their purchase lookup.
const publicDetails = details => {
  if (!details) return details;
  const { group: _group, ...rest } = details;
  if (rest.showAddress === false) rest.location = "";
  return rest;
};

// Ticket types with their sales, for the shop: { ...type, sold }. Older single-ticket events get details.sold.
const withTicketSales = (s, product) => {
  if (product.type !== "event") return product.details;
  const sales = s.records.filter(r => r.category === "events" && r.productId === product.id);
  const tickets = product.details?.tickets;
  return Array.isArray(tickets) && tickets.length
    ? { ...product.details, tickets: tickets.map(t => ({ ...t, sold: sales.filter(r => r.ticketTypeId === t.id || (!r.ticketTypeId && t.id === "ticket")).length })) }
    : { ...product.details, sold: sales.length };
};

// Public time slots for the booking page: every 30 minutes from 9:00 to 17:00, a few already taken.
app.get("/api/v1/public/availability", (req, res) => {
  const { date = "", serviceId = "" } = req.query;
  const taken = new Set(["10:00", "13:30", "15:00"]);
  const slots = [];
  for (let minutes = 9 * 60; minutes < 17 * 60; minutes += 30) {
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    slots.push({ time, available: !taken.has(time) });
  }
  ok(res, { date, serviceId, assignedTo: null, timezone: "Africa/Lagos", slots });
});

app.get("/api/v1/public/bootstrap", (req, res) => {
  const s = merchantState("NG");
  const published = item => String(item.status).toLowerCase() === "published";
  const services = s.services.filter(published).map((x, i) => ({
    id: x.id, type: "service", name: x.name, slug: slugify(x.name), description: x.description, imageUrl: x.image || null,
    durationMinutes: x.duration, priceNgn: x.price, price: x.price, currency: x.currency, categoryId: null, categoryName: x.category,
    subcategoryName: x.subcategory, staffIds: x.staffIds, sortOrder: i, visibility: x.visibility === "private" ? "private" : "public",
    appointment: { mode: x.mode, provider: x.provider, locations: x.locations, hours: x.hours.filter(h => h.enabled) },
  }));
  const products = s.products.filter(published).map(p => ({
    id: p.id, type: p.type, name: p.name, slug: p.slug, description: p.description, thumbnailUrl: p.thumbnailUrl || null,
    price: p.price, priceNgn: p.price, currency: p.currency, categoryName: p.category, details: publicDetails(withTicketSales(s, p)),
    visibility: p.visibility === "private" ? "private" : "public",
    ...(p.productKind === "physical" ? { productKind: "physical", stock: p.stock ?? null, delivery: p.delivery || null, images: (p.images || []).slice(0, 3) } : {}),
  }));
  ok(res, {
    business: { id: "biz-NG", shopUrl: s.shop, businessName: s.business.businessName, businessDescription: s.business.businessDescription, email: s.user.email,
      phone: "+234 801 555 0100", location: s.business.location, timezone: s.business.timezone, workingHours: null,
      websiteTemplateId: s.template.selectedTemplateId, websiteTemplateConfig: s.template.config },
    categories: s.categories.map((c, i) => ({ id: `cat${i + 1}`, name: c.name })), services, products,
    staff: s.team.map(t => ({ id: t.id, fullName: t.fullName })),
  });
});
app.get("/api/v1/public/offerings/purchases/:id", (req, res) => {
  const s = merchantState("NG");
  const record = s.records.find(r => r.id === req.params.id);
  const product = record && s.products.find(p => p.id === record.productId);
  if (!record || !product) return notFound(res, "Purchase");
  if (!["courses", "events", "community", "communities"].includes(record.category)) return notFound(res, "Purchase");
  const type = { courses: "course", events: "event", communities: "community" }[record.category] || product.type;
  ok(res, {
    purchaseId: record.id, ticketNumber: type === "event" ? (record.ticketNumber || `LM-${record.id.replace(/\D/g, "").padStart(5, "0")}`) : undefined,
    id: product.id, type, name: product.name, description: product.description, price: record.amount, currency: product.currency,
    imageUrl: product.thumbnailUrl || null, details: product.details || {},
    buyer: { name: record.buyerName, email: record.buyerEmail }, attendee: { name: record.recipientName || record.buyerName, email: record.recipientEmail || record.buyerEmail },
    completedLessons: record.completedLessons || [], progress: record.progressPct || 0, checkedIn: Boolean(record.checkedIn), purchasedAt: record.date,
    ticketName: record.ticketName, ticketTypeId: record.ticketTypeId,
    order: record.orderRef ? s.records.filter(r => r.orderRef === record.orderRef).map(r => ({
      purchaseId: r.id, ticketNumber: r.ticketNumber, attendeeName: r.recipientName || r.buyerName, ticketName: r.ticketName,
    })) : undefined,
  });
});

// Course progress and community posts from the customer's access page.
app.post("/api/v1/public/offerings/purchases/:id/progress", (req, res) => {
  const s = merchantState("NG");
  const record = s.records.find(r => r.id === req.params.id);
  const product = record && s.products.find(p => p.id === record.productId);
  if (!record || !product) return notFound(res, "Purchase");
  const lessons = product.details?.lessons || [];
  const done = [...new Set((req.body?.completedLessons || []).filter(id => lessons.some(l => l.id === id)))];
  record.completedLessons = done;
  record.progressPct = lessons.length ? Math.round((done.length / lessons.length) * 100) : 0;
  record.progress = record.progressPct;
  ok(res, { completedLessons: done, progress: record.progressPct });
});
const publicPost = post => ({ id: post.id, parentId: post.parentId || null, author: post.name, isHost: Boolean(post.isHost), title: post.title || "", body: post.body, createdAt: post.createdAt });
app.get("/api/v1/public/community/purchases/:id/posts", (req, res) => {
  const s = merchantState("NG");
  const record = s.records.find(r => r.id === req.params.id);
  if (!record) return notFound(res, "Purchase");
  const all = (s.posts[record.productId] || []).map(publicPost);
  ok(res, all.filter(p => !p.parentId).map(p => ({ ...p, comments: all.filter(c => c.parentId === p.id) })));
});
app.post("/api/v1/public/community/purchases/:id/posts", (req, res) => {
  const s = merchantState("NG");
  const record = s.records.find(r => r.id === req.params.id);
  if (!record) return notFound(res, "Purchase");
  const body = String(req.body?.body || "").trim();
  if (!body) return fail(res, 400, "BODY_REQUIRED", "Write something to post.");
  const post = { id: `post${Date.now().toString(36)}`, parentId: req.body?.parentId || null, title: String(req.body?.title || "").slice(0, 80), body, isHost: false, name: record.buyerName, createdAt: new Date().toISOString() };
  (s.posts[record.productId] ||= []).push(post);
  ok(res, publicPost(post));
});

// Digital product download (sample: a small text file named after the product).
app.get("/api/v1/public/products/download/:id", (req, res) => {
  const s = merchantState("NG");
  const record = s.records.find(r => r.id === req.params.id && r.category === "digital");
  if (!record) return fail(res, 404, "DOWNLOAD_NOT_FOUND", "We couldn't find that download. Check the link in your email.");
  const name = `${slugify(record.productName)}.txt`;
  res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
  res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
  res.type("text/plain").send(`${record.productName}\nSample download for ${record.buyerName}.\n`);
});

// Sample payments: no real Paystack. Initialising "pays" at once and sends the customer to the shop's callback.
// Each event item is one ticket (its own purchase and ticket ID) for the named guest.
app.post("/api/v1/public/payments/paystack/initialize", (req, res) => {
  const s = merchantState("NG");
  const { items = [], customer = {} } = req.body || {};
  if (!String(customer.name || "").trim() || !String(customer.email || "").trim()) return fail(res, 400, "CUSTOMER_REQUIRED", "Enter your name and email address.");
  // Ticket stock: refuse when a type doesn't have enough left.
  const wanted = {};
  items.filter(item => item.ticketTypeId).forEach(item => { const key = `${item.serviceId}|${item.ticketTypeId}`; wanted[key] = (wanted[key] || 0) + 1; });
  for (const [key, count] of Object.entries(wanted)) {
    const [productId, typeId] = key.split("|");
    const type = s.products.find(p => p.id === productId)?.details?.tickets?.find(t => t.id === typeId);
    if (!type) return fail(res, 400, "TICKET_NOT_FOUND", "One of those tickets is no longer on sale.");
    if (!(Number(type.capacity) > 0)) continue; // No limit set.
    const left = type.capacity - s.records.filter(r => r.productId === productId && (r.ticketTypeId === typeId || (!r.ticketTypeId && typeId === "ticket"))).length;
    if (count > left) return fail(res, 409, "NOT_ENOUGH_TICKETS", left > 0 ? `Only ${left} ${type.name} ticket${left === 1 ? "" : "s"} left.` : `${type.name} is sold out.`);
  }
  // Physical stock: refuse when there aren't enough left.
  for (const item of items) {
    const product = s.products.find(p => p.id === item.serviceId);
    if (product?.productKind !== "physical" || product.stock === null || product.stock === undefined) continue;
    const quantity = Math.max(1, Number(item.quantity) || 1);
    if (quantity > product.stock) return fail(res, 409, "OUT_OF_STOCK", product.stock > 0 ? `Only ${product.stock} ${product.name} left.` : `${product.name} is sold out.`, { left: product.stock });
  }
  const { delivery = null } = req.body || {};
  // One delivery per order: the highest fee among the physical items (worked out here, not trusted from the browser).
  const feeFor = product => {
    const d = product.delivery;
    if (!d || d.feeType === "free") return 0;
    if (d.feeType === "flat") return Number(d.fee) || 0;
    const area = (d.areas || []).find(a => a.name === delivery?.areaName);
    return area ? Number(area.fee) || 0 : Math.max(0, ...(d.areas || []).map(a => Number(a.fee) || 0));
  };
  const physicalProducts = items.map(item => s.products.find(p => p.id === item.serviceId)).filter(p => p?.productKind === "physical");
  const orderFee = physicalProducts.length ? Math.max(...physicalProducts.map(feeFor)) : 0;
  const feeProductId = physicalProducts.find(p => feeFor(p) === orderFee)?.id;
  const reference = `mock_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  // Every physical item in this checkout belongs to one order: one ID, one reference, one delivery.
  const orderNo = 4900 + new Set(s.records.filter(r => r.orderId).map(r => r.orderId)).size;
  const orderId = `o${orderNo}`;
  const ids = [];
  let bookingSummary = null;
  for (const item of items) {
    // Appointments: add the booking to the calendar and keep what the confirmation page shows.
    const service = s.services.find(x => x.id === item.serviceId);
    if (service) {
      const staff = s.team.find(t => t.id === item.staffId);
      const booking = {
        id: `b${s.bookings.length + 1}`, serviceId: service.id, service: service.name, category: service.category, duration: service.duration,
        guest: (item.recipient?.name || customer.name).trim(), guestEmail: (item.recipient?.email || customer.email).trim(),
        staffId: staff?.id || service.staffIds[0], staff: staff?.fullName || "", date: item.date, time: item.time, status: "Confirmed", notes: item.note || "",
        location: item.location || (service.mode === "online" ? "Google Meet" : service.locations[0]?.name || ""), price: service.price, currency: service.currency,
      };
      s.bookings.push(booking);
      ids.push(booking.id);
      const where = service.mode === "online" ? `Online · ${service.provider === "zoom" ? "Zoom" : "Google Meet"}` : [service.locations[0]?.name, service.locations[0]?.address].filter(Boolean).join(", ");
      bookingSummary = {
        serviceName: service.name, date: item.date, time: item.time, durationMinutes: service.duration, staffName: staff?.fullName || "Anyone available",
        location: where, online: service.mode === "online", customerName: customer.name.trim(), recipientName: item.recipient?.name || undefined,
        total: Number(req.body?.totalAmount) || Math.round(service.price * 1.02 * 100) / 100, currency: service.currency,
        cancellationHours: Number(service.cancellation) || undefined, shopName: s.business.businessName,
      };
      continue;
    }
    const product = s.products.find(p => p.id === item.serviceId);
    if (!product) continue;
    const category = { event: "events", course: "courses", community: "community", digital: "digital" }[product.type] || product.type;
    const type = product.details?.tickets?.find(t => t.id === item.ticketTypeId);
    const record = {
      id: `r${s.records.length + 1}`, category, productId: product.id, productName: product.name,
      buyerName: customer.name.trim(), buyerEmail: customer.email.trim(), buyerPhone: customer.phone || "",
      amount: Number(type ? type.price : item.price ?? product.price) || 0, currency: product.currency,
      date: new Date().toISOString().slice(0, 10), status: "Paid", orderRef: reference,
    };
    if (product.productKind === "physical") {
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const itemsTotal = Math.round(product.price * quantity * 100) / 100;
      const deliveryFee = product.id === feeProductId ? orderFee : 0;
      Object.assign(record, {
        orderId, productKind: "physical", quantity, itemsTotal, deliveryFee, amount: Math.round((itemsTotal + deliveryFee) * 100) / 100,
        deliveryArea: physicalProducts.some(p => p.delivery?.feeType === "area") ? delivery?.areaName || "" : "",
        deliveryAddress: { line1: delivery?.address?.line1 || "", city: delivery?.address?.city || "", state: delivery?.address?.state || "" },
        deliveryNote: delivery?.note || "", date: new Date().toISOString(),
        fulfilmentStatus: "new", fulfilmentLog: [{ status: "new", at: new Date().toISOString() }],
        reference: `LM-ORD-${orderNo}`,
      });
      if (product.stock !== null && product.stock !== undefined) product.stock = Math.max(0, product.stock - quantity);
    }
    if (category === "events") {
      Object.assign(record, {
        ticketTypeId: type?.id, ticketName: type?.name || product.details?.ticketName || "General admission",
        ticketLegacy: false, ticketNumber: randomTicket(), checkInLog: [], checkedIn: false,
        recipientName: String(item.attendee?.name || "").trim() || customer.name.trim(),
        recipientEmail: String(item.attendee?.email || "").trim() || customer.email.trim(),
      });
    }
    s.records.push(record);
    ids.push(record.id);
  }
  // The merchant hears about the order straight away (bell and email): one notification per checkout.
  const placed = orderOf(s, orderId);
  if (placed) {
    const first = placed.items[0];
    (s.notifications ||= sampleNotifications()).unshift({
      id: `n${Date.now().toString(36)}`, type: "order",
      title: `New order: ${first.productName}${placed.items.length > 1 ? ` and ${placed.items.length - 1} more` : ""}`,
      body: `${placed.buyerName} paid ${s.m.currency === "NGN" ? "₦" : ""}${placed.amount.toLocaleString()} for ${placed.itemCount} item${placed.itemCount === 1 ? "" : "s"}. Reach out to arrange delivery.`,
      link: `/product/orders?order=${orderId}`, createdAt: new Date().toISOString(), read: false,
    });
  }
  s.orders = { ...(s.orders || {}), [reference]: { ids, email: customer.email.trim(), name: customer.name.trim(), totalAmount: Number(req.body?.totalAmount) || null, booking: bookingSummary } };
  const origin = req.headers.origin || "http://localhost:5184";
  ok(res, { authorizationUrl: `${origin}/payment/callback?reference=${reference}&trxref=${reference}`, reference });
});
app.get("/api/v1/public/payments/paystack/verify", (req, res) => {
  const s = merchantState("NG");
  const order = s.orders?.[req.query.reference];
  if (!order) return fail(res, 404, "PAYMENT_NOT_FOUND", "We couldn't find that payment.");
  const records = order.ids.map(id => s.records.find(r => r.id === id)).filter(Boolean);
  const digital = records.find(r => r.category === "digital" && r.productKind !== "physical");
  const physical = records.filter(r => r.productKind === "physical");
  const origin = req.headers.origin || "http://localhost:5184";
  const summary = physical.length ? {
    customerName: physical[0].buyerName, phone: physical[0].buyerPhone, currency: physical[0].currency, shopName: s.business.businessName,
    items: physical.map(r => ({ name: r.productName, quantity: r.quantity, amount: r.itemsTotal })),
    deliveryFee: physical.reduce((t, r) => t + (r.deliveryFee || 0), 0), deliveryArea: physical.find(r => r.deliveryArea)?.deliveryArea || "",
    deliveryAddress: [physical[0].deliveryAddress?.line1, physical[0].deliveryAddress?.city, physical[0].deliveryAddress?.state].filter(Boolean).join(", "),
    total: order.totalAmount ?? physical.reduce((t, r) => t + (r.amount || 0), 0),
  } : null;
  if (summary) summary.serviceCharge = Math.max(0, Math.round((summary.total - summary.items.reduce((t, i) => t + i.amount, 0) - summary.deliveryFee) * 100) / 100);
  // Who paid and what for, so the confirmation can thank them by name and list it (docs/payment-confirmation.md).
  const bought = records.filter(r => r.productKind !== "physical").map(r => ({ name: r.productName, type: r.category, amount: r.amount }));
  ok(res, { reference: req.query.reference, bookingIds: order.ids, customerEmail: order.email, customerName: order.name, businessId: "biz-NG", customerId: "cust-sample",
    ...(bought.length ? { items: bought } : {}), ...(order.totalAmount ? { total: order.totalAmount, currency: records[0]?.currency || order.booking?.currency || "NGN" } : {}),
    ...(order.booking ? { booking: order.booking } : {}),
    ...(digital ? { contentFileUrl: `${origin}/download/${digital.id}` } : {}), ...(summary ? { order: summary } : {}) });
});

app.post("/api/v1/public/events/:eventId/check-in/lookup", (req, res) => {
  const found = findEventTicket(req, res);
  if (found) ok(res, publicCheckIn(found.r, found.product));
});
app.post("/api/v1/public/events/:eventId/check-in", (req, res) => {
  const found = findEventTicket(req, res);
  if (!found) return;
  const { action } = req.body || {};
  if (!["in", "out"].includes(action)) return fail(res, 400, "ACTION_REQUIRED", "Choose check in or check out.");
  const status = checkInStatus(found.r);
  if (action === "in" && status === "in") return fail(res, 409, "ALREADY_IN", "You're already checked in.", { data: publicCheckIn(found.r, found.product) });
  if (action === "out" && status !== "in") return fail(res, 409, "ALREADY_OUT", "You're not checked in right now.", { data: publicCheckIn(found.r, found.product) });
  appendCheckIn(found.r, action, "self");
  ok(res, publicCheckIn(found.r, found.product));
});

app.use("/api/v1", (req, res, next) => {
  const s = session(req);
  if (!s) return res.status(401).json({ success: false, message: "Not signed in to the sample backend. Log in again." });
  req.s = s;
  req.member = memberOfToken(req, s);
  if (req.member === false) return res.status(401).json({ success: false, message: "You no longer have access to this shop." });
  next();
});

// Team access (docs/team-access.md): members only reach what the owner gave them.
app.use("/api/v1/payouts", (req, res, next) => (req.member && !req.member.access?.finance
  ? fail(res, 403, "NO_FINANCE_ACCESS", "You don't have access to Finance in this shop.") : next()));
app.use("/api/v1/team", (req, res, next) => (req.member && req.method !== "GET"
  ? fail(res, 403, "OWNER_ONLY", "Only the shop owner can manage the team.") : next()));

// Account
app.get("/api/v1/auth/me", (req, res) => ok(res, req.member ? memberUser(req.s, req.member) : req.s.user));
app.patch("/api/v1/auth/me", (req, res) => ok(res, Object.assign(req.s.user, req.body)));
app.put("/api/v1/settings/profile", (req, res) => ok(res, Object.assign(req.s.user, req.body)));

// Dashboard and analytics
app.get("/api/v1/analytics/dashboard", (req, res) => {
  const { m, products, customers, services, bookings } = req.s;
  // Sample figures shrink with the period so every card visibly follows the date range.
  const DAYS = { "7D": 7, "2W": 14, "4W": 28, "3M": 90, "1Y": 365 };
  const days = req.query.dateFrom ? Math.max(1, Math.round((new Date(req.query.dateTo || req.query.dateFrom) - new Date(req.query.dateFrom)) / DAY) + 1) : DAYS[req.query.timeframe] || 7;
  const share = Math.min(1, 0.08 + days / 400);
  const part = n => Math.max(0, Math.round(n * share));
  const total = Math.round(req.s.summary().netPayments * share * 100) / 100; // Total revenue is after processing fees.
  const yearly = req.query.timeframe === "1Y";
  const labels = yearly ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] : ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
  const shape = [0.4, 0.7, 0.55, 1, 0.8, 0.35, 0.6, 0.9, 0.5, 0.75, 0.65, 0.85];
  const digital = products.filter(p => p.type === "digital").sort((a, b) => b.downloadsCount - a.downloadsCount);
  const sold = p => part(p.downloadsCount);
  const maxDl = Math.max(...digital.map(sold), 1);
  ok(res, {
    currency: m.currency, currencies: [m.currency],
    revenue: { total: Math.floor(total), rawAmount: total, cents: `.${String(Math.round((total % 1) * 100)).padStart(2, "0")}`, currency: m.currency,
      revenueByService: services.map((s, i) => ({ name: s.name, serviceName: s.name, revenue: Number(s.price) * (bookings.filter(b => b.serviceId === s.id).length || 1), bookings: bookings.filter(b => b.serviceId === s.id).length, value: i })) },
    salesSummary: { visitors: part(9800).toLocaleString(), visitorsTrend: "+12%", downloads: String(digital.reduce((t, p) => t + sold(p), 0)), downloadsTrend: "+8%",
      bars: labels.map((day, i) => ({ day, value: Math.round(total / labels.length * shape[i] * 2) })) },
    topSales: { digitalProducts: digital.filter(p => sold(p) > 0).map(p => ({ title: p.name, count: sold(p) >= 1000 ? `${(sold(p) / 1000).toFixed(1)}k` : String(sold(p)), percent: Math.max(15, Math.round(sold(p) / maxDl * 100)) })) },
    customerDemographics: { gender: ["Male", "Female"].map(name => ({ name, value: customers.filter(c => c.gender === name).length })) },
    trafficSources: {
      location: [["🇳🇬", "Nigeria", 60], ["🇬🇧", "United Kingdom", 20], ["🇺🇸", "United States", 12], ["🇬🇭", "Ghana", 8]].map(([flag, country, percent]) => ({ flag, country, count: part(98 * percent).toLocaleString(), percent })),
      device: [["📱", "Mobile", 75], ["💻", "Desktop", 25]].map(([flag, country, percent]) => ({ flag, country, count: part(98 * percent).toLocaleString(), percent })),
    },
    counts: { customersCount: Math.max(1, part(customers.length)), productsCount: products.length },
  });
});
app.get("/api/v1/analytics/customers", (req, res) => {
  const { customers, records } = req.s;
  const totalRevenue = records.reduce((t, r) => t + Number(r.amount || 0), 0);
  ok(res, {
    totalCustomers: customers.length, activeCustomers: customers.filter(c => c.status === "Active").length, unavailableCustomers: 0, totalRevenue,
    newCustomersToday: 1, newCustomersThisWeek: 2, newCustomersThisMonth: 5, returningCustomers: customers.filter(c => c.tag === "Returning").length,
    customerRetentionRate: 62, averageCustomerValue: Math.round(totalRevenue / customers.length),
    topCustomers: customers.slice(0, 5).map(c => ({ id: c.id, name: c.name, email: c.email, totalSpent: c.totalSpent, revenue: c.totalSpent })),
    customerGrowth: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((month, i) => ({ month, label: month, count: 2 + i * 2, value: 2 + i * 2 })),
    currency: req.s.m.currency, totalBookings: req.s.bookings.length, revenueGrowth: 14, customersGrowth: 9, bookingsGrowth: 6,
  });
});

// Products (digital, course, event, community)
app.get("/api/v1/products/statistics", (req, res) => {
  const type = req.query.type;
  const p = type ? req.s.products.filter(x => x.type === type) : req.s.products;
  ok(res, { totalCount: p.length, activeCount: p.filter(x => x.status === "Published").length, publishedCount: p.filter(x => x.status === "Published").length, draftCount: p.filter(x => x.status === "Draft").length });
});
app.get("/api/v1/products", (req, res) => {
  let list = req.s.products.filter(p => allows(req.member, p.id));
  if (req.query.type) list = list.filter(p => p.type === req.query.type);
  if (req.query.productKind) list = list.filter(p => (p.productKind === "physical" ? "physical" : "digital") === req.query.productKind);
  if (req.query.status) list = list.filter(p => String(p.status).toLowerCase() === String(req.query.status).toLowerCase());
  const { items, pagination } = paginate(list, req.query);
  ok(res, items, { pagination });
});
app.get("/api/v1/products/orders", (req, res) => {
  // A team member only sees orders for products they can open (docs/team-access.md).
  const all = ordersOf(req.s).filter(o => !req.member || o.items.some(i => allows(req.member, i.productId)));
  const paid = all.filter(o => !/refund/i.test(o.status));
  const counts = { new: 0, on_the_way: 0, delivered: 0 };
  paid.forEach(o => { counts[o.fulfilmentStatus] = (counts[o.fulfilmentStatus] || 0) + 1; });
  let list = all;
  if (req.query.productId) list = list.filter(o => o.items.some(i => i.productId === req.query.productId));
  if (req.query.status) list = list.filter(o => o.fulfilmentStatus === req.query.status);
  ok(res, list, { counts });
});
app.get("/api/v1/products/orders/:id", (req, res) => {
  const order = orderOf(req.s, req.params.id);
  return order ? ok(res, order) : notFound(res, "Order");
});
app.patch("/api/v1/products/orders/:id", (req, res) => {
  const order = orderOf(req.s, req.params.id);
  if (!order) return notFound(res, "Order");
  const { fulfilmentStatus } = req.body || {};
  if (!["new", "on_the_way", "delivered"].includes(fulfilmentStatus)) return fail(res, 400, "STATUS_INVALID", "Choose new, on_the_way or delivered.");
  if (fulfilmentStatus !== order.fulfilmentStatus) {
    const entry = { status: fulfilmentStatus, at: new Date().toISOString(), by: `${req.s.user.firstName || ""} ${req.s.user.lastName || ""}`.trim() };
    // Every item in the order moves together: it's one delivery.
    order.items.forEach(item => {
      const r = req.s.records.find(x => x.id === item.purchaseId);
      if (!r) return;
      r.fulfilmentStatus = fulfilmentStatus;
      (r.fulfilmentLog ||= []).push({ ...entry });
    });
    // The live backend emails the customer here ("Your order is on the way" / "Your order has been delivered").
  }
  ok(res, orderOf(req.s, order.id));
});
app.post("/api/v1/products/upload-file", (_req, res) => ok(res, { url: IMG("photo-1498050108023-c5249f4df085"), fileUrl: IMG("photo-1498050108023-c5249f4df085") }));
app.patch("/api/v1/products/purchases/:id", (req, res) => {
  const r = req.s.records.find(x => x.id === req.params.id);
  if (!r) return notFound(res, "Purchase");
  const { checkedIn, fulfilmentStatus, ...rest } = req.body || {};
  if (fulfilmentStatus !== undefined) {
    if (!["new", "on_the_way", "delivered"].includes(fulfilmentStatus)) return fail(res, 400, "STATUS_INVALID", "Choose new, on_the_way or delivered.");
    if (fulfilmentStatus !== r.fulfilmentStatus) {
      // Older clients move one purchase: the rest of its order moves with it (one delivery).
      const entry = { status: fulfilmentStatus, at: new Date().toISOString(), by: `${req.s.user.firstName || ""} ${req.s.user.lastName || ""}`.trim() };
      req.s.records.filter(x => x === r || (r.orderId && x.orderId === r.orderId)).forEach(x => {
        x.fulfilmentStatus = fulfilmentStatus;
        (x.fulfilmentLog ||= []).push({ ...entry });
      });
    }
  }
  if (typeof checkedIn === "boolean" && checkedIn !== (checkInStatus(r) === "in")) appendCheckIn(r, checkedIn ? "in" : "out", "manual", `${req.s.user.firstName || ""} ${req.s.user.lastName || ""}`.trim());
  ok(res, Object.assign(r, rest));
});
app.get("/api/v1/products/:id/check-ins", (req, res) => {
  const attendees = req.s.records.filter(r => r.productId === req.params.id && r.category === "events").map(checkInEntry);
  ok(res, {
    stats: {
      inVenue: attendees.filter(a => a.status === "in").length,
      checkedInTotal: attendees.filter(a => a.log.some(e => e.action === "in")).length,
      notArrived: attendees.filter(a => !a.log.length).length,
      ticketsSold: attendees.length,
    },
    attendees,
  });
});
app.post("/api/v1/products/purchases/:id/check-ins", (req, res) => {
  const r = req.s.records.find(x => x.id === req.params.id);
  if (!r) return notFound(res, "Purchase");
  const { action } = req.body || {};
  if (!["in", "out"].includes(action)) return fail(res, 400, "ACTION_REQUIRED", "Choose check in or check out.");
  const status = checkInStatus(r);
  if (action === "in" && status === "in") return fail(res, 409, "ALREADY_IN", "Already checked in.", { data: checkInEntry(r) });
  if (action === "out" && status !== "in") return fail(res, 409, "ALREADY_OUT", "Not checked in right now.", { data: checkInEntry(r) });
  appendCheckIn(r, action, "manual", `${req.s.user.firstName || ""} ${req.s.user.lastName || ""}`.trim() || "Organiser");
  ok(res, checkInEntry(r));
});
app.get("/api/v1/products/:id/people", (req, res) => ok(res, req.s.records.filter(r => r.productId === req.params.id)));
app.get("/api/v1/products/:id/posts", (req, res) => ok(res, req.s.posts[req.params.id] || []));
app.post("/api/v1/products/:id/posts", (req, res) => {
  const post = { id: `post${Date.now()}`, isHost: true, name: req.s.user.fullName, createdAt: new Date().toISOString(), ...req.body };
  (req.s.posts[req.params.id] ||= []).unshift(post);
  ok(res, post);
});
app.delete("/api/v1/products/:id/posts/:postId", (req, res) => {
  const list = req.s.posts[req.params.id] || [];
  const i = list.findIndex(p => p.id === req.params.postId);
  if (i >= 0) list.splice(i, 1);
  ok(res, null);
});
app.get("/api/v1/products/:id", (req, res) => {
  const p = req.s.products.find(x => x.id === req.params.id);
  p ? ok(res, p) : notFound(res, "Product");
});
app.post("/api/v1/products", (req, res) => {
  const p = { id: `p${Date.now()}`, status: "Published", downloads: 0, downloadsCount: 0, revenue: 0, currency: req.s.m.currency, subdomain: req.s.shop, createdAt: new Date().toISOString(), ...req.body };
  p.slug = p.slug || slugify(p.name || p.id);
  req.s.products.unshift(p);
  ok(res, p);
});
app.put("/api/v1/products/:id", (req, res) => {
  const p = req.s.products.find(x => x.id === req.params.id);
  p ? ok(res, Object.assign(p, req.body)) : notFound(res, "Product");
});
app.delete("/api/v1/products/:id", (req, res) => {
  const i = req.s.products.findIndex(x => x.id === req.params.id);
  if (i >= 0) req.s.products.splice(i, 1);
  ok(res, null);
});

// Appointments
app.get("/api/v1/appointments/services", (req, res) => ok(res, req.s.services.filter(x => allows(req.member, x.id))));
app.get("/api/v1/appointments/services/:id", (req, res) => {
  const s = req.s.services.find(x => x.id === req.params.id);
  s ? ok(res, s) : notFound(res, "Service");
});
app.post("/api/v1/appointments/services", (req, res) => {
  const s = { ...req.body, id: req.body.id || `s${Date.now()}`, persisted: true, createdAt: new Date().toISOString() };
  req.s.services.unshift(s);
  ok(res, s);
});
app.put("/api/v1/appointments/services/:id", (req, res) => {
  const s = req.s.services.find(x => x.id === req.params.id);
  s ? ok(res, Object.assign(s, req.body, { persisted: true })) : notFound(res, "Service");
});
app.delete("/api/v1/appointments/services/:id", (req, res) => {
  const i = req.s.services.findIndex(x => x.id === req.params.id);
  if (i >= 0) req.s.services.splice(i, 1);
  ok(res, null);
});
app.get("/api/v1/appointments/categories", (req, res) => ok(res, req.s.categories));
app.put("/api/v1/appointments/categories", (req, res) => { req.s.categories = req.body?.categories || []; ok(res, req.s.categories); });
app.get("/api/v1/appointments/bookings", (req, res) => {
  const { from, to } = req.query;
  ok(res, req.s.bookings.filter(b => (!from || b.date >= from) && (!to || b.date <= to)));
});
app.post("/api/v1/appointments/bookings", (req, res) => {
  const b = { id: `b${Date.now()}`, ...req.body, staff: req.s.team.find(t => t.id === req.body?.staffId)?.fullName || "" };
  req.s.bookings.push(b);
  ok(res, b);
});
app.patch("/api/v1/appointments/bookings/:id", (req, res) => {
  const b = req.s.bookings.find(x => x.id === req.params.id);
  b ? ok(res, Object.assign(b, req.body)) : notFound(res, "Booking");
});

// Team
app.get("/api/v1/team/statistics", (req, res) => ok(res, { totalMembers: req.s.team.length, activeMembers: req.s.team.filter(t => t.status === "active").length }));
const withInviteUrl = t => { const { inviteToken, passwordSet, ...rest } = t; return { ...rest, ...(t.status === "pending" && inviteToken ? { inviteUrl: `/join/${inviteToken}` } : {}) }; };
app.get("/api/v1/team", (req, res) => { const { items, pagination } = paginate(req.s.team.map(withInviteUrl), req.query); ok(res, items, { pagination }); });
app.post("/api/v1/team/add", (req, res) => {
  const t = { id: `tm${Date.now()}`, status: "pending", ...req.body };
  req.s.team.push(t);
  ok(res, t);
});
app.put("/api/v1/team/:id", (req, res) => {
  const t = req.s.team.find(x => x.id === req.params.id);
  if (req.body?.access) req.body.access = normaliseAccess(req.body.access);
  t ? ok(res, withInviteUrl(Object.assign(t, req.body, { metadata: { ...t.metadata, ...req.body?.metadata } }))) : notFound(res, "Team member");
});
app.post("/api/v1/team/invite", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, "EMAIL_REQUIRED", "Enter a valid email address.");
  if (req.s.team.some(t => String(t.email).toLowerCase() === email)) return fail(res, 409, "ALREADY_INVITED", "This person is already on your team.");
  const access = req.body?.access || {};
  const t = { id: `tm${Date.now()}`, fullName: String(req.body?.fullName || "").trim() || email, email, status: "pending", role: "member",
    invitedAt: new Date().toISOString(), inviteToken: `inv-${Math.random().toString(36).slice(2, 12)}`,
    access: normaliseAccess(access),
    metadata: { roleLabel: "Team member", emailUpdates: true } };
  req.s.team.push(t);
  ok(res, withInviteUrl(t));
});
app.post("/api/v1/team/:id/resend-invite", (req, res) => {
  const t = req.s.team.find(x => x.id === req.params.id);
  if (!t) return notFound(res, "Team member");
  t.invitedAt = new Date().toISOString();
  ok(res, withInviteUrl(t));
});
app.delete("/api/v1/team/:id", (req, res) => {
  if (req.s.team.find(x => x.id === req.params.id)?.role === "owner") return fail(res, 400, "OWNER", "The shop owner can't be removed.");
  const i = req.s.team.findIndex(x => x.id === req.params.id);
  if (i >= 0) req.s.team.splice(i, 1);
  ok(res, null);
});

// Customers
app.get("/api/v1/customers/records", (req, res) => ok(res, req.s.records));
app.get("/api/v1/customers/overview", (req, res) => {
  const c = req.s.customers;
  const { items, pagination } = paginate(c, { ...req.query, limit: req.query.limit || 100 });
  ok(res, { customers: items, pagination, totalCustomers: c.length, newCustomers: c.filter(x => x.status === "New").length, returningCustomers: c.filter(x => x.tag === "Returning").length });
});
app.get("/api/v1/customers/detail/:id", (req, res) => {
  const c = req.s.customers.find(x => x.id === req.params.id);
  c ? ok(res, { ...c, records: req.s.records.filter(r => r.buyerEmail === c.email) }) : notFound(res, "Customer");
});
app.get("/api/v1/customers/:id", (req, res) => {
  const one = req.s.customers.find(x => x.id === req.params.id);
  if (one) return ok(res, one);
  const { items, pagination } = paginate(req.s.customers, req.query);
  ok(res, { customers: items, total: pagination.total, totalPages: pagination.totalPages });
});
app.get("/api/v1/customers", (req, res) => { const { items, pagination } = paginate(req.s.customers, req.query); ok(res, items, { pagination }); });
app.post("/api/v1/customers", (req, res) => {
  const c = { id: `c${Date.now()}`, status: "New", totalSpent: 0, downloads: 0, createdAt: new Date().toISOString(), ...req.body };
  c.name = c.name || `${c.firstName || ""} ${c.lastName || ""}`.trim();
  req.s.customers.unshift(c);
  ok(res, c);
});
app.put("/api/v1/customers/:id", (req, res) => {
  const c = req.s.customers.find(x => x.id === req.params.id);
  c ? ok(res, Object.assign(c, req.body)) : notFound(res, "Customer");
});
app.delete("/api/v1/customers/:id", (req, res) => {
  const i = req.s.customers.findIndex(x => x.id === req.params.id);
  if (i >= 0) req.s.customers.splice(i, 1);
  ok(res, null);
});

// Finance
app.get("/api/v1/payouts/summary", (req, res) => ok(res, req.s.summary()));
app.get("/api/v1/payouts/overview", (req, res) => {
  const { items, pagination } = paginate(req.s.transactions, req.query);
  ok(res, { summary: req.s.summary(), currency: req.s.m.currency, transactions: items, pagination });
});
app.get("/api/v1/payouts/transactions", (req, res) => { const { items, pagination } = paginate(req.s.transactions, req.query); ok(res, items, { pagination }); });
app.get("/api/v1/payouts", (req, res) => ok(res, req.s.payouts));
app.post("/api/v1/payouts/request", (req, res) => {
  const amount = Number(req.body?.amount);
  if (!(amount > 0)) return res.status(400).json({ success: false, message: "Enter an amount greater than zero." });
  if (amount > req.s.summary().receivedPayments) return res.status(400).json({ success: false, message: "Amount is more than your available balance." });
  const payout = { id: `po${Date.now()}`, amount, currency: req.body.currency || req.s.m.currency, notes: req.body.notes || "", status: "Pending", createdAt: new Date().toISOString() };
  req.s.payouts.unshift(payout);
  ok(res, payout, { message: "Payout request submitted." });
});

// Settings
app.get("/api/v1/settings", (req, res) => ok(res, { user: req.s.user, business: req.s.business, payout: req.s.business }));
// Identity check (KYC): ID type, number and a photo of the ID (multipart). Sample: goes to "in_review" on submit.
const minsAgo = m => new Date(Date.now() - m * 60000).toISOString();
const multipartField = (raw, name) => { const m = raw.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`)); return m ? m[1] : ""; };
app.get("/api/v1/settings/verification", (req, res) => ok(res, req.s.verification || { status: "not_started" }));
app.post("/api/v1/settings/verification", express.raw({ type: "multipart/form-data", limit: "12mb" }), (req, res) => {
  const raw = Buffer.isBuffer(req.body) ? req.body.toString("latin1") : "";
  const idType = multipartField(raw, "idType"), idNumber = multipartField(raw, "idNumber").replace(/\s/g, "");
  if (!idType || !idNumber) return res.status(400).json({ success: false, code: "VERIFICATION_INCOMPLETE", message: "Choose an ID type, enter the number and add a photo of your ID." });
  if (!/name="document"; filename="[^"]+"/.test(raw)) return res.status(400).json({ success: false, code: "DOCUMENT_REQUIRED", message: "Add a photo of your ID." });
  req.s.verification = { status: "in_review", idType, idNumberLast4: idNumber.slice(-4), submittedAt: new Date().toISOString() };
  (req.s.notifications ||= sampleNotifications()).unshift({ id: `n${Date.now().toString(36)}`, type: "setup", title: "We’re checking your ID", body: "We’ll let you know as soon as your identity is verified.", link: "/settings?tab=Verification", createdAt: new Date().toISOString(), read: false });
  ok(res, req.s.verification);
});
// Sample: verify (or reject) the pending check, to see the other states.
app.post("/api/v1/dev/verification/:result", (req, res) => {
  const verified = req.params.result === "verified";
  req.s.verification = { ...(req.s.verification || {}), status: verified ? "verified" : "rejected", reason: verified ? undefined : "The photo was too blurry to read. Please upload a clearer photo of your ID.", reviewedAt: new Date().toISOString() };
  ok(res, req.s.verification);
});

// Notifications (the bell): newest first, with an unread count. Types: order, booking, ticket, community, payout, setup.
const sampleNotifications = () => [
  { id: "n0", type: "order", title: "New order: Ankara Print Shirt and 1 more", body: "Chioma Eze paid ₦42,000 for 2 items. Reach out to arrange delivery.", link: "/product/orders?order=o4810", createdAt: minsAgo(2), read: false },
  { id: "n1", type: "ticket", title: "3 tickets sold for Lagos Creatives Meetup", body: "Tunde Bakare bought 1 Regular and 2 VIP tickets · ₦90,000.", link: "/events", createdAt: minsAgo(4), read: false },
  { id: "n2", type: "order", title: "New order: Brand Starter Kit", body: "Chioma Eze paid ₦37,500.", link: "/Transaction", createdAt: minsAgo(38), read: false },
  { id: "n3", type: "booking", title: "New booking: Portrait Photo Session", body: "Funke Ajayi booked Saturday at 10:00 AM.", link: "/appointments", createdAt: minsAgo(95), read: false },
  { id: "n4", type: "community", title: "New member in Creators Circle", body: "Seyi Adeyemi joined your community.", link: "/community", createdAt: minsAgo(60 * 5), read: true },
  { id: "n5", type: "ticket", title: "Only 5 VIP tickets left", body: "Lagos Creatives Meetup is selling fast.", link: "/events", createdAt: minsAgo(60 * 9), read: true },
  { id: "n6", type: "booking", title: "Booking cancelled", body: "Kemi Ade cancelled Brand Strategy Call on Friday.", link: "/appointments", createdAt: minsAgo(60 * 26), read: true },
  { id: "n7", type: "payout", title: "Payout sent: ₦250,000", body: "On its way to GTBank ·· 6789.", link: "/Transaction", createdAt: minsAgo(60 * 50), read: true },
  { id: "n8", type: "community", title: "New post in Creators Circle", body: "Funke Ajayi: “Just joined! I make bead jewellery in Ibadan.”", link: "/community", createdAt: minsAgo(60 * 24 * 4), read: true },
];
app.get("/api/v1/notifications", (req, res) => {
  const list = (req.s.notifications ||= sampleNotifications());
  const limit = Math.min(100, Number(req.query.limit) || 30);
  ok(res, { notifications: list.slice(0, limit), unread: list.filter(n => !n.read).length });
});
app.post("/api/v1/notifications/read", (req, res) => {
  const list = (req.s.notifications ||= sampleNotifications());
  const ids = new Set(Array.isArray(req.body?.ids) ? req.body.ids : []);
  list.forEach(n => { if (req.body?.all || ids.has(n.id)) n.read = true; });
  ok(res, { unread: list.filter(n => !n.read).length });
});

app.get("/api/v1/settings/business", (req, res) => ok(res, req.s.business));
app.put(["/api/v1/settings/business", "/api/v1/settings/payout"], (req, res) => {
  Object.assign(req.s.business, req.body);
  const country = req.body?.location?.country || req.body?.country;
  if (country) Object.assign(req.s.user, { country, currency: req.body?.location?.currency || req.s.user.currency, businessLocation: { ...req.s.user.businessLocation, country } });
  ok(res, req.s.business);
});
app.get("/api/v1/settings/payout/banks", (req, res) => {
  const code = Object.keys(MERCHANTS).find(k => [k, MERCHANTS[k].country].includes(req.query.country)) || req.s.m.countryCode;
  ok(res, (BANKS[code] || []).map(([name, bankCode]) => ({ name, code: bankCode })));
});
app.get("/api/v1/settings/payout/resolve-account", (req, res) => {
  if (!/^\d{10}$/.test(String(req.query.accountNumber || ""))) return res.status(400).json({ success: false, message: "Account number must be 10 digits." });
  ok(res, { accountName: `${req.s.user.firstName} ${req.s.user.lastName}`.toUpperCase() });
});
app.get("/api/v1/settings/availability", (_req, res) => ok(res, {
  workingHours: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((dayName, dayOfWeek) => ({ dayOfWeek, dayName, isActive: dayOfWeek > 0 && dayOfWeek < 6, startTime: "09:00", endTime: "17:00" })),
}));
app.get("/api/v1/settings/calendars", (_req, res) => ok(res, []));

// Website
app.get("/api/v1/website-templates", (req, res) => ok(res, { templates: [], selectedTemplateId: req.s.template.selectedTemplateId }));
app.get("/api/v1/website-templates/selected", (req, res) => ok(res, req.s.template));
app.put("/api/v1/website-templates/selected", (req, res) => { req.s.template.selectedTemplateId = req.body?.templateId || null; ok(res, req.s.template); });
app.put("/api/v1/website-templates/config", (req, res) => { Object.assign(req.s.template, { selectedTemplateId: req.body?.templateId || req.s.template.selectedTemplateId, config: req.body?.config ?? null }); ok(res, req.s.template); });
app.post("/api/v1/website-templates/assets", (_req, res) => ok(res, { url: IMG("photo-1513475382585-d06e58bcb0e0"), publicId: `asset-${Date.now()}` }));

// Older screens
app.get("/api/v1/bookings/stats", (req, res) => ok(res, { total: req.s.bookings.length, upcoming: req.s.bookings.filter(b => b.status !== "Completed" && b.status !== "Cancelled").length, completed: req.s.bookings.filter(b => b.status === "Completed").length, cancelled: req.s.bookings.filter(b => b.status === "Cancelled").length }));

// One payment for the Finance details drawer and page.
app.get("/api/v1/bookings/:id", (req, res) => {
  const t = req.s.transactions.find(x => x.id === req.params.id);
  if (!t) return notFound(res, "Transaction");
  const timed = /T\d{2}:\d{2}/.test(String(t.date));
  ok(res, { id: t.id, customerName: t.customerName, serviceName: t.name, bookingDate: t.date,
    bookingTime: timed ? new Date(t.date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: req.s.m.timezone }) : "",
    assignedToName: t.category === "digital" && t.productKind !== "physical" ? "Digital Delivery" : "", amount: t.amount, currency: t.currency, status: t.status,
    type: t.direction === "out" ? "payout" : "sale", customerId: t.customerId, customerEmail: t.customerEmail, customerPhone: t.customerPhone,
    customerCountry: t.customerCountry, reference: t.reference, deliveryArea: t.productKind === "physical" ? t.deliveryArea : "",
    failureCategory: t.failureCategory, failureReason: t.failureReason });
});

// Anything else: empty lists for reads, echo for writes, so no page breaks on a missing route.
app.get("/api/v1/*splat", (req, res) => { console.log(`[mock] no sample data for GET ${req.path}`); ok(res, [], { pagination: { page: 1, limit: 10, total: 0, totalPages: 1 } }); });
app.all("/api/v1/*splat", (req, res) => { console.log(`[mock] ${req.method} ${req.path} accepted`); ok(res, { id: `x${Date.now()}`, ...req.body }); });


export default app;
