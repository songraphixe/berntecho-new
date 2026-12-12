/* ================================================================
   BESITS — Default shop products
   Shown on shop.html until products are saved in the dashboard,
   and used by the dashboard's "Import Default Products" button.
   ================================================================ */
window.SHOP_PRODUCTS_DEFAULT = [
  {
    id: 'cctv-4cam',
    name: 'CCTV Starter Kit (4-Camera)',
    cat: 'cctv',
    catLabel: 'CCTV Kits',
    price: 'GHS 850',
    sku: 'CCTV-4CAM',
    badge: 'NEW',
    desc: '4 HD cameras, DVR, 20m cables, power supply. Plug-and-play setup with free mobile app for remote viewing.',
    features: [
      '4 × 2MP Full HD Cameras',
      'H.264 DVR Recorder',
      '20m Cable Set Included',
      'Mobile App (iOS & Android)',
      'IR Night Vision — 20m Range',
      'Motion Detection Alerts'
    ],
    images: [
      'MEDIA/shop/CCTV%20CATEGORY/CCTV%20Starter%20Kit%20(4-Camera).jpg',
      'MEDIA/shop/cctv-kit.jpg'
    ],
    gumletIds: []
  },
  {
    id: 'cctv-8cam',
    name: 'CCTV Pro Kit (8-Camera)',
    cat: 'cctv',
    catLabel: 'CCTV Kits',
    price: 'GHS 1,600',
    sku: 'CCTV-8CAM',
    badge: 'HOT',
    desc: '8 IP cameras, NVR, PoE switch, 1TB storage. Night vision and motion detection included. Ideal for commercial properties.',
    features: [
      '8 × 4MP IP Cameras',
      'NVR + PoE Switch',
      '1TB HDD Storage',
      'Remote Access via App',
      'Night Vision — 30m Range',
      'Commercial-grade Build'
    ],
    images: [
      'MEDIA/shop/CCTV%20CATEGORY/CCTV%20Pro%20Kit%20(8-Camera).png',
      'MEDIA/shop/cctv-pro.jpg'
    ],
    gumletIds: []
  },
  {
    id: 'efence-kit',
    name: 'Electric Fence Energizer Kit',
    cat: 'fence',
    catLabel: 'Electric Fence',
    price: 'GHS 1,200',
    sku: 'EFENCE-KIT',
    badge: null,
    desc: 'Complete perimeter security kit: energizer, fence wire, insulators, warning signs, and alarm module for 100m perimeter.',
    features: [
      'High-voltage Energizer',
      'Galvanised Fence Wire',
      'UV-resistant Insulators',
      'Alarm Module Included',
      'Warning Signage Set',
      'Covers Up to 100m Perimeter'
    ],
    images: [
      'MEDIA/shop/CCTV%20CATEGORY/Electric%20Fence%20Energizer%20Kit.jpg',
      'MEDIA/shop/electric-fence.jpg',
      'MEDIA/shop/CCTV%20CATEGORY/Electric%20Fencing.webp'
    ],
    gumletIds: []
  },
  {
    id: 'gps-pro',
    name: 'GPS Tracker Pro (Vehicle)',
    cat: 'gps',
    catLabel: 'GPS Tracking',
    price: 'GHS 320',
    sku: 'GPS-PRO',
    badge: 'NEW',
    desc: 'Real-time vehicle tracking with mobile app, geo-fence alerts, speed monitoring, and 12-month subscription included.',
    features: [
      'Real-time GPS Tracking',
      'Geo-fence Zone Alerts',
      'Speed & Route History',
      'Mobile App (iOS & Android)',
      '12-Month Subscription',
      'Compact Hidden Install'
    ],
    images: [
      'MEDIA/shop/CCTV%20CATEGORY/GPS%20Tracking.jpg',
      'MEDIA/shop/gps-pro.jpg',
      'MEDIA/shop/CCTV%20CATEGORY/photo_2026-04-01_17-50-43.jpg',
      'MEDIA/shop/CCTV%20CATEGORY/photo_2026-04-01_17-50-58.jpg'
    ],
    gumletIds: ['69d657b3e2653946cb1925b7', '69d657b379cd218090e1f7dc']
  },
  {
    id: 'gps-asset',
    name: 'GPS Asset Tracker',
    cat: 'gps',
    catLabel: 'GPS Tracking',
    price: 'GHS 220',
    sku: 'GPS-ASSET',
    badge: null,
    desc: 'Compact long-life battery tracker. Ideal for equipment, generators, containers, and valuable assets.',
    features: [
      'Long Battery Life (30–90 days)',
      'Compact & Concealable',
      'Real-time Location Updates',
      'Low-battery Alerts',
      'Shock & Tamper Detection',
      'Ideal for Equipment & Cargo'
    ],
    images: [
      'MEDIA/shop/gps-asset.jpg',
      'MEDIA/shop/CCTV%20CATEGORY/photo_2026-04-01_17-51-12.jpg',
      'MEDIA/shop/CCTV%20CATEGORY/photo_2026-04-01_17-51-21.jpg'
    ],
    gumletIds: ['69d657b315722ddd1388dfb6']
  },
  {
    id: 'access-fp',
    name: 'Fingerprint Access Controller',
    cat: 'access',
    catLabel: 'Access Control',
    price: 'GHS 480',
    sku: 'ACCESS-FP',
    badge: null,
    desc: 'Biometric + RFID + PIN entry system. Holds up to 1,000 users with full access log and time-attendance records.',
    features: [
      'Fingerprint + RFID + PIN',
      'Up to 1,000 Users',
      'Full Access Log',
      'Time & Attendance Records',
      'Electric Lock Compatible',
      'Backup Battery Included'
    ],
    images: [
      'MEDIA/shop/CCTV%20CATEGORY/Access%20Control.jpeg',
      'MEDIA/shop/fingerprint.jpg'
    ],
    gumletIds: []
  },
  {
    id: 'solar-1.5kva',
    name: '1.5KVA Solar Inverter',
    cat: 'solar',
    catLabel: 'Solar',
    price: 'GHS 950',
    sku: 'SOLAR-1.5KVA',
    badge: null,
    desc: 'Hybrid inverter with built-in MPPT charge controller. Supports 24V battery bank and grid connection for homes and offices.',
    features: [
      '1,500W Output Power',
      'Built-in MPPT Controller',
      '24V Battery Compatible',
      'Grid & Solar Input',
      'LCD Display Panel',
      'Pure Sine Wave Output'
    ],
    images: [
      'MEDIA/shop/CCTV%20CATEGORY/Solar%20Installation.jpg',
      'MEDIA/shop/solar.jpg'
    ],
    gumletIds: []
  },
  {
    id: 'net-poe8',
    name: '8-Port PoE Network Switch',
    cat: 'it',
    catLabel: 'IT & Network',
    price: 'GHS 380',
    sku: 'NET-POE8',
    badge: null,
    desc: 'Gigabit PoE switch powering IP cameras, phones, and access points over CAT6 cable with no extra power adapters needed.',
    features: [
      '8 × Gigabit PoE Ports',
      '2 × Uplink Ports',
      'Up to 30W Per Port',
      'Plug-and-Play Setup',
      'Metal Rackmount Housing',
      'Compatible with All IP Cameras'
    ],
    images: [
      'MEDIA/shop/CCTV%20CATEGORY/8-Port%20PoE%20Network%20Switch.jpg',
      'MEDIA/shop/switch.jpg'
    ],
    gumletIds: []
  },
  {
    id: 'net-router',
    name: 'Dual-Band WiFi Router AC1200',
    cat: 'it',
    catLabel: 'IT & Network',
    price: 'GHS 280',
    sku: 'NET-ROUTER',
    badge: null,
    desc: 'AC1200 dual-band router delivering strong, stable WiFi for homes and small offices. 4 LAN ports for wired connections.',
    features: [
      'AC1200 Dual-Band (2.4GHz + 5GHz)',
      '4 × Gigabit LAN Ports',
      'WPA3 Security',
      'Beamforming Technology',
      'Easy App Setup',
      'Up to 1,200 Mbps'
    ],
    images: [
      'MEDIA/shop/router.jpg'
    ],
    gumletIds: []
  }
];
