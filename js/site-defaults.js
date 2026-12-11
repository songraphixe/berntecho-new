/* ================================================================
   BESITS — Default site content (single source of truth)
   Used by the public site (main.js) and the dashboard (admin.js)
   until content has been published from the dashboard to Firebase.
   ================================================================ */
window.BESITS_DEFAULTS = {
  hero: {
    badge:    "Ghana's #1 Security Company",
    h1:       'We Secure & Power',
    words:    ['CCTV Systems', 'Smart Homes', 'GPS Tracking', 'Solar Power', 'IT Networks'],
    h3:       'Across Ghana.',
    sub:      'Professional security installations, IT solutions, and certified training — trusted by 500+ homes and businesses since 2017.',
    cta1Text: 'Explore Services', cta1Href: 'services.html',
    cta2Text: 'Get a Quote',      cta2Href: 'contact.html'
  },
  about: {
    tag:        'About BESITS',
    headline:   "Ghana's Trusted Security & IT Partner Since 2017",
    desc:       'BESITS — Berntecho Electronic Security & IT Solutions — was founded with a simple but powerful goal: to make world-class security and IT accessible for every Ghanaian home and business.',
    year:       '2017',
    badgeLabel: 'Founded in Ghana',
    mission:    'To provide accessible, world-class security and IT solutions that protect lives, assets, and businesses across Ghana — delivered with integrity, professionalism, and genuine care.',
    vision:     "To become West Africa's most trusted security and technology company — reducing crime, preventing losses, and building digital confidence across the region."
  },
  services: [
    { name: 'CCTV Installation',        desc: 'HD IP camera systems with remote viewing, night vision, and cloud storage.' },
    { name: 'Electric Fencing',          desc: 'High-voltage perimeter protection for residential and commercial properties.' },
    { name: 'GPS Tracking',             desc: 'Real-time vehicle and asset tracking with mobile app alerts.' },
    { name: 'Smart Home Automation',    desc: 'Intelligent lighting, climate, and security control from your phone.' },
    { name: 'Gate Automation',          desc: 'Motorised sliding and swing gates with remote and proximity access.' },
    { name: 'Solar Installation',       desc: 'Off-grid and hybrid solar systems designed for Ghana\'s climate.' },
    { name: 'Access Control',           desc: 'Biometric and card-based entry systems for offices and gated properties.' },
    { name: 'POS Systems',              desc: 'Point-of-sale hardware and software setup for retail and hospitality.' },
    { name: 'Intruder Detection',       desc: 'Motion sensors, glass-break detectors, and siren alert systems.' },
    { name: 'Electrical Wiring',        desc: 'Professional internal wiring, DB boards, and load balancing.' },
    { name: 'General IT Services',      desc: 'Networking, computer repairs, software setup, and tech support.' }
  ],
  products: [
    { name: 'CCTV 4-Camera HD Kit',    price: 'GHS 1,200', category: 'cctv',    desc: '4x 2MP IP cameras, DVR, cables, power supply. Night vision. Remote viewing.' },
    { name: 'CCTV 8-Camera Pro Kit',   price: 'GHS 2,100', category: 'cctv',    desc: '8x 4MP cameras, 8-ch NVR, 2TB HDD. Suitable for large premises.' },
    { name: 'GPS Fleet Tracker',       price: 'GHS 350',   category: 'gps',     desc: 'Real-time tracking with ignition cut-off. Supports iOS & Android.' },
    { name: 'GPS Asset Tracker',       price: 'GHS 180',   category: 'gps',     desc: 'Compact waterproof tracker. 30-day battery. Magnetic mount.' },
    { name: 'Electric Fence Kit 100m', price: 'GHS 950',   category: 'fence',   desc: 'Energiser, 100m barbed wire, insulators, siren, warning signs included.' },
    { name: 'Solar Inverter 2KVA',     price: 'GHS 1,400', category: 'solar',   desc: 'Pure sine wave inverter with built-in MPPT charger. 24V system.' },
    { name: 'Smart Door Lock',         price: 'GHS 520',   category: 'smart',   desc: 'Fingerprint + PIN + card + key. Anti-tamper alarm. Remote unlock via app.' },
    { name: 'Network Switch 24-Port',  price: 'GHS 480',   category: 'it',      desc: 'Managed Gigabit switch for SME networks. Rack-mountable. PoE ready.' },
    { name: 'Wireless Access Point',   price: 'GHS 260',   category: 'it',      desc: 'Dual-band AC1200 ceiling mount AP. PoE powered. Easy cloud management.' }
  ],
  training: {
    t1: { duration: '3 Days', fee: 'GHS 500', desc: 'Hands-on GPS tracker installation, configuration, and platform management. Covers vehicle fitting, SIM setup, and live tracking dashboards.' },
    t2: { duration: '5 Days', fee: 'GHS 600', desc: 'Full electric fence design, installation, and maintenance course. Covers energisers, earth staking, wiring, alarming, and safety standards.' }
  },
  faq: [
    { q: 'What services does BESITS offer?',              a: 'BESITS offers CCTV installation, electric fencing, GPS tracking, smart home automation, gate automation, solar systems, access control, POS systems, intruder detection, electrical wiring, and general IT services — plus certified training programs.' },
    { q: 'Where are you located?',                        a: 'We are based in Afienya, Greater Accra Region, Ghana. We serve clients across Accra and surrounding areas. For large projects, we can travel further — contact us to discuss.' },
    { q: 'What are your business hours?',                 a: 'Monday to Friday: 8:00 AM – 6:00 PM. Saturday: 9:00 AM – 3:00 PM. Closed on Sundays. For urgent matters, reach us via WhatsApp at +233 243 543 893.' },
    { q: 'Do you provide installation after purchase?',   a: 'Yes. All products come with optional professional installation by our certified technicians. We configure, test, and demonstrate everything before leaving your premises.' },
    { q: 'Do you offer support after installation?',      a: 'Yes, we provide after-sales support including remote troubleshooting, on-site repairs, software updates, and system health checks.' },
    { q: 'How long does a typical installation take?',    a: 'A 4-camera CCTV setup typically takes 4–6 hours. Electric fence installations or larger commercial systems may require 1–2 days.' },
    { q: 'Do you sell security equipment directly?',      a: 'Yes. We sell CCTV kits, GPS trackers, electric fence components, access control devices, solar accessories, and IT accessories. Visit our Shop page.' },
    { q: 'Can I get a product demonstration before buying?', a: 'Absolutely. Visit our Afienya office for a hands-on demo. Call ahead to arrange a convenient time.' },
    { q: 'How do I register for training?',               a: 'Visit our Training page and fill out the registration form. You can also call +233 243 543 893 or email support@berntecho.com.' },
    { q: 'Is a certificate issued after training?',       a: 'Yes. Upon successful completion of any BESITS training program, participants receive a certificate of completion demonstrating their practical skills.' },
    { q: 'Do I need prior experience to join?',           a: 'No prior experience required. A basic interest in electronics or IT is helpful but not mandatory. Our trainers start from fundamentals.' }
  ],
  contact: {
    phone:    '+233 243 543 893',
    email:    'support@berntecho.com',
    address:  'Afienya, Greater Accra, Ghana',
    hoursWk:  '8:00 AM – 6:00 PM',
    hoursSat: '9:00 AM – 3:00 PM'
  },
  social: {
    facebook:  'https://web.facebook.com/Berntechco/',
    instagram: '#',
    whatsapp:  '233243543893',
    linkedin:  '#'
  }
};
