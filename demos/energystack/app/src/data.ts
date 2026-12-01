// Sample catalogue for the demo, taken from the Energystack Figma frames. Nothing here is fetched.
export const img = (name: string) => `${import.meta.env.BASE_URL}img/${name}.webp`

export type Product = {
  id: string
  name: string
  image: string
  price: number
  was?: number
  off?: string
  bestSeller?: boolean
  category: 'inverters' | 'solar-panels' | 'batteries'
}

export const products: Record<string, Product> = {
  taico: { id: 'taico', name: 'Taico 1 2 KVa 12 V Hybrid Inverter', image: img('p-a'), price: 295000, was: 320000, off: '15% off', bestSeller: true, category: 'inverters' },
  panel: { id: 'panel', name: '9 Solar 190 W Monocrystalline Solar Panel', image: img('p-b'), price: 60000, was: 120000, off: '50% off', category: 'solar-panels' },
  itelTank: { id: 'itel-tank', name: 'Itel 500W Power Tank', image: img('p-c'), price: 97000, was: 120000, off: '20% off', bestSeller: true, category: 'batteries' },
  cworth: { id: 'cworth', name: 'Cworth 1.3 KWh 12 V Lithium Battery', image: img('p-d'), price: 320000, was: 420000, off: '20% off', bestSeller: true, category: 'batteries' },
  itelInverter: { id: 'itel-inverter', name: 'Itel 1.5 K W Off Grid Solar Inverter 12 V System', image: img('p-e'), price: 240000, was: 300000, off: '10% off', bestSeller: true, category: 'inverters' },
  felicity: { id: 'felicity', name: 'Felicity 3.5 KVA 24 V Pure Sine Wave Inverter', image: img('p-f'), price: 97000, was: 120000, off: '20% off', bestSeller: true, category: 'inverters' },
}

// Home: the product rail, then the 3 × 2 grid, in the order of the desktop frame
export const railProducts = [products.taico, { ...products.panel }, products.itelTank, products.cworth]
export const gridProducts = [products.itelInverter, products.itelTank, products.felicity, products.cworth, products.taico, products.panel]
export const recentlyViewed = [products.itelTank, products.cworth, products.taico]

export type Bundle = {
  id: string
  slug: string
  name: string
  short: string
  badge: string // big line on the card art
  kind: string // small line under it
  image: string
  price: number
  hasPage: boolean
}

export const bundles: Record<string, Bundle> = {
  hybrid4: {
    id: 'hybrid4',
    slug: '4kva-hybrid-solar-bundle',
    name: '4 kVA Hybrid Solar Bundle 5 kWh Lithium Battery',
    short: '4kVA hybrid solar bundle with 5kWh lithium battery',
    badge: '4 KVA HYBRID',
    kind: 'SOLAR BUNDLE',
    image: img('bundle-4kva'),
    price: 3190000,
    hasPage: true,
  },
  luxe5: {
    id: 'luxe5',
    slug: 'luxe-ultra-5kva-solar-bundle',
    name: 'Luxe Ultra 5 kVA Solar Bundle',
    short: 'Luxe Ultra 5kVA solar bundle',
    badge: 'LUXE ULTRA 5 KVA',
    kind: 'SOLAR BUNDLE',
    image: img('bundle-luxe'),
    price: 6734400,
    hasPage: false,
  },
  nova15: {
    id: 'nova15',
    slug: 'nova-1-5kva-solar-bundle',
    name: 'Nova 1.5 kVA Solar Bundle',
    short: 'Nova 1.5kVA solar bundle',
    badge: 'NOVA 1.5KVA',
    kind: 'SOLAR BUNDLE',
    image: img('bundle-nova'),
    price: 1400000,
    hasPage: false,
  },
  powerpulse3: {
    id: 'powerpulse3',
    slug: 'powerpulse-3kva-energy-bundle',
    name: 'PowerPulse 3 KVA',
    short: 'PowerPulse 3kVA energy bundle',
    badge: 'POWERPULSE 3 KVA',
    kind: 'ENERGY BUNDLE',
    image: img('bundle-4kva'),
    price: 970000,
    hasPage: false,
  },
}

// Solar Bundles listing, in the order of the desktop frame (the design repeats the three bundles)
export const listingBundles = [bundles.hybrid4, bundles.luxe5, bundles.nova15, bundles.luxe5, bundles.nova15, bundles.hybrid4]
export const alsoLike = [bundles.powerpulse3, bundles.powerpulse3, bundles.powerpulse3]

export const mainBundle = bundles.hybrid4

export const bundleBySlug = (slug?: string) => Object.values(bundles).find((b) => b.slug === slug)

export const lifestyle = [
  { tag: 'Home appliances & home office', title: 'Essential Home Bundle', from: 197000, image: img('life-home') },
  { tag: 'Shop, business & office', title: 'Power for Business', from: 297000, image: img('life-business') },
  { tag: 'Remote worker & content creators', title: 'Remote workers', from: 97000, image: img('life-remote') },
]

export type Category = {
  id: string
  name: string
  blurb: string
  cta: string
  home: string
  image: string
  to?: string
}

export const categories: Category[] = [
  { id: 'solar-bundles', name: 'Solar Bundles', blurb: 'Complete solar systems curated to meet your home or business energy needs.', cta: 'Shop solar bundles', home: img('hc-bundles'), image: img('c-bundles'), to: '/solar-bundles' },
  { id: 'batteries', name: 'Batteries', blurb: 'Shop authentic batteries for your energy needs, from single units to bulk orders.', cta: 'Shop batteries', home: img('hc-batteries'), image: img('c-batteries') },
  { id: 'inverters', name: 'Inverters', blurb: 'Shop quality inverters for your power needs, from single units to bulk orders.', cta: 'Shop inverters', home: img('hc-inverters'), image: img('c-inverters') },
  { id: 'electric-vehicles', name: 'Electric Vehicles', blurb: 'Explore electric vehicles for personal or business use, with flexible financing options.', cta: 'Shop electric vehicles', home: img('hc-ev'), image: img('c-ev') },
  { id: 'solar-panels', name: 'Solar Panels', blurb: 'Shop high-performance solar panels for your energy projects, from single units to bulk orders.', cta: 'Shop solar panels', home: img('c-panels'), image: img('c-panels') },
]
export const homeCategories = ['solar-bundles', 'inverters', 'batteries', 'electric-vehicles'].map((id) => categories.find((c) => c.id === id)!)

export const brands = ['br-01', 'br-02', 'br-03', 'br-04', 'br-05', 'br-06', 'br-07', 'br-08', 'br-09'].map((b, i) => ({
  src: img(b),
  alt: ['Jinko Solar', 'itel', 'Must', 'Longi', '9 Solar', 'Kärtel', 'Deye', 'Growatt', 'LPV'][i],
}))

export const testimonials = [
  { who: 'Chairman — Solar World Group', text: 'Rivy helped us scale our solar business across the country, enabling us to serve our customers more efficiently and effectively.' },
  { who: 'Mr. Mba — Solar business owner', text: 'In the past, stocking up on solar products was a challenge due to the expense and huge amounts required to buy solar products in bulk. With Rivy’s help, I applied for inventory financing and got access to the funds I needed to stock up without stress.' },
  { who: 'Tolani — Itel PowerTank customer', text: 'I got the Itel PowerTank from Rivy, and it was the best purchase I’ve made all year!' },
  { who: 'Solarcity — Inventory financing client', text: 'Rivy came through for me when I needed stock, and since then, my business has not remained the same.' },
  { who: 'Debby — 363 Photography', text: 'Rivy helped us save over 50% on diesel expenses.' },
]

export const popularSearches = ['Bundles', '9 Solar', 'Charger Controller', 'Solar Generator', 'Electric Vehicles', 'Batteries']

// Product page content for the 4 kVA bundle (from the desktop frame)
export const bundleDetails = {
  about: [
    '4K Va Hybrid Solar Bundle 5 K Wh Lithium Battery is a high-performance LiFePO4 (Lithium Iron Phosphate) energy storage solution designed for solar power systems, inverters, and backup energy applications. Built for durability and efficient energy delivery, it provides stable power supply for homes, offices, and small businesses.',
    'Equipped with an intelligent Battery Management System (BMS), the battery offers protection against overcharging, deep discharge, overheating, and short circuits, ensuring safe and reliable operation. Its compact wall-mounted or floor-standing design makes it suitable for modern solar installations with limited space.',
  ],
  features: [
    { icon: 'feat_battery', stat: '6,000+ cycles', title: 'Long-life battery', text: 'LiFePO4 battery built to last about 10 years.' },
    { icon: 'feat_zap', stat: '4kVA', title: 'Pure sine wave inverter', text: 'Stable, clean power for homes, offices and small businesses.' },
    { icon: 'feat_solar', stat: '3.3kW', title: 'Solar ready', text: '6 × 550W mono panels charge the battery by day.' },
    { icon: 'feat_moon', stat: '≈8 hrs', title: 'All-night backup', text: 'Keeps a 2–3 bedroom home running through the night.' },
    { icon: 'feat_shield', stat: 'Smart BMS', title: 'Built-in protection', text: 'Guards against overcharging, deep discharge, overheating and short circuits.' },
    { icon: 'feat_wrench', stat: 'Installed', title: 'Done for you', text: 'Installation included in Lagos and Abuja, with 2-yr inverter and 5-yr battery warranty.' },
  ],
  specs: [
    ['Inverter', '4kVA (3.2kW) hybrid, pure sine wave'],
    ['Battery', '5kWh LiFePO4, 51.2V'],
    ['Battery life', '6,000+ cycles (≈10 years)'],
    ['Solar panels', '6 × 550W mono (3.3kW)'],
    ['Backup at night', '≈8 hrs for a 2–3 bedroom home'],
    ['Warranty', '2 yrs inverter · 5 yrs battery'],
    ['Installation', 'Included in Lagos & Abuja'],
    ['Inverter size', '52 × 36 × 14 cm, wall-mounted'],
  ],
  powers: [
    { name: 'Televisions', qty: 2, image: img('ap-tv'), w: 66, h: 44 },
    { name: 'Fans', qty: 3, image: img('ap-fan'), w: 22, h: 44 },
    { name: 'Table fridges', qty: 2, image: img('ap-fridge'), w: 47, h: 47 },
    { name: 'LED bulbs', qty: 20, image: img('ap-bulb'), w: 28, h: 44 },
    { name: 'HP air conditioner', qty: 3, image: img('ap-ac'), w: 67, h: 44 },
    { name: 'Pumping machine', qty: 2, image: img('ap-pump'), w: 47, h: 47 },
  ],
}

// Express statement: the banks the design lists
export const banks = [
  { id: 'access', name: 'Access Bank', logo: img('bank-access') },
  { id: 'uba', name: 'United Bank for Africa', logo: img('bank-uba') },
  { id: 'ecobank', name: 'EcoBank', logo: img('bank-ecobank') },
  { id: 'fcmb', name: 'FCMB', logo: img('bank-fcmb') },
  { id: 'zenith', name: 'Zenith Bank', logo: img('bank-zenith') },
  { id: 'firstbank', name: 'First Bank', logo: img('bank-firstbank') },
  { id: 'gtb', name: 'Guaranty Trust Bank', logo: img('bank-gtb') },
]

export const DELIVERY_FEE = 7000
export const INSTALL_FEE = 45000
export const EXPRESS_FEE = 400
export const PROMO = { code: 'OCT19', label: 'Delivery Promo', amount: 7000 }
export const SAMPLE_PHONE = '+234 803 555 0142'
export const SAMPLE_ADDRESS = { street: '8 Kofo Abayomi Close', state: 'Lagos', lga: 'Ikeja', landmark: 'Beside the filling station' }

export const states = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]

export const lgas: Record<string, string[]> = {
  Lagos: ['Agege', 'Ajeromi-Ifelodun', 'Alimosho', 'Amuwo-Odofin', 'Apapa', 'Badagry', 'Epe', 'Eti-Osa', 'Ibeju-Lekki', 'Ifako-Ijaiye', 'Ikeja', 'Ikorodu', 'Kosofe', 'Lagos Island', 'Lagos Mainland', 'Mushin', 'Ojo', 'Oshodi-Isolo', 'Shomolu', 'Surulere'],
  'FCT Abuja': ['Abaji', 'Abuja Municipal', 'Bwari', 'Gwagwalada', 'Kuje', 'Kwali'],
  Ogun: ['Abeokuta North', 'Abeokuta South', 'Ado-Odo/Ota', 'Ewekoro', 'Ifo', 'Ijebu Ode', 'Obafemi Owode', 'Sagamu'],
  Oyo: ['Akinyele', 'Egbeda', 'Ibadan North', 'Ibadan North-East', 'Ibadan South-West', 'Ido', 'Lagelu', 'Oluyole'],
  Rivers: ['Eleme', 'Ikwerre', 'Obio/Akpor', 'Oyigbo', 'Port Harcourt', 'Tai'],
  Kano: ['Dala', 'Fagge', 'Gwale', 'Kano Municipal', 'Nassarawa', 'Tarauni', 'Ungogo'],
}
