const seedUsers = [
  {
    name: 'Sai University Security Office (Admin)',
    email: 'admin@saiuniversity.edu.in',
    password: 'Password@123',
    role: 'admin',
    studentId: 'STAFF-ADMIN-01',
    phone: '+91 98765 00001',
    department: 'Campus Safety & Administration'
  },
  {
    name: 'Aarav Sharma',
    email: 'aarav.sharma@saiuniversity.edu.in',
    password: 'Password@123',
    role: 'student',
    studentId: '2024CS019',
    phone: '+91 98765 43210',
    department: 'School of Computing and Data Science'
  },
  {
    name: 'Priya Patel',
    email: 'priya.patel@saiuniversity.edu.in',
    password: 'Password@123',
    role: 'student',
    studentId: '2024CS045',
    phone: '+91 98765 43211',
    department: 'School of Computing and Data Science'
  },
  {
    name: 'Rohit Kumar',
    email: 'rohit.kumar@saiuniversity.edu.in',
    password: 'Password@123',
    role: 'student',
    studentId: '2024CS082',
    phone: '+91 98765 43212',
    department: 'School of Arts and Sciences'
  }
];

const sampleItems = [
  {
    title: 'Apple MacBook Air M2 - Midnight Blue',
    type: 'lost',
    category: 'Electronics',
    description: 'Lost during evening study session. Has a GitHub Octocat sticker on the lid and a faint scratch near the headphone jack. Inside a grey felt sleeve.',
    location: {
      building: 'Aryabhata Central Library',
      specificArea: '2nd Floor Quiet Study Zone, Cubicle 14'
    },
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    status: 'open',
    tags: ['laptop', 'macbook', 'apple', 'electronics', 'github sticker'],
    contactPhone: '+91 98765 43210',
    contactEmail: 'aarav.sharma@saiuniversity.edu.in'
  },
  {
    title: 'Sony WH-1000XM5 Noise Cancelling Headphones',
    type: 'found',
    category: 'Electronics',
    description: 'Found black over-ear Sony headphones in their original zip-up carrying case. Left on a cushioned seat after the guest speaker lecture.',
    location: {
      building: 'Tagore Auditorium',
      specificArea: 'Row H, Seat 12'
    },
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    status: 'claimed',
    tags: ['sony', 'headphones', 'audio', 'black'],
    contactPhone: '+91 98765 43211',
    contactEmail: 'priya.patel@saiuniversity.edu.in'
  },
  {
    title: 'Sai University RFID Student ID Card & Lanyard',
    type: 'lost',
    category: 'ID Cards & Wallets',
    description: 'Lost student smart card with blue Sai University ribbon lanyard. Student name: Rohit Kumar, ID: 2024CS082. Crucial for hostel turnstile access.',
    location: {
      building: 'Sarojini Dining Hall',
      specificArea: 'Table 6 near juice counter'
    },
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['id card', 'lanyard', 'student id', 'rfid'],
    contactPhone: '+91 98765 43212',
    contactEmail: 'rohit.kumar@saiuniversity.edu.in'
  },
  {
    title: 'Casio FX-991CW ClassWiz Scientific Calculator',
    type: 'found',
    category: 'Electronics',
    description: 'Black scientific calculator found on lab bench following Numerical Methods lab exam. Has a tiny piece of blue tape on the battery cover.',
    location: {
      building: 'Ramanujan Science Block',
      specificArea: 'Computing Lab 302, Bench 4'
    },
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    status: 'resolved',
    tags: ['calculator', 'casio', 'exam', 'scientific'],
    contactPhone: '+91 98765 00001',
    contactEmail: 'admin@saiuniversity.edu.in'
  },
  {
    title: 'Hydro Flask 32oz Insulated Water Bottle - Forest Green',
    type: 'lost',
    category: 'Water Bottles',
    description: 'Matte green metallic bottle with flex cap and boot. Features a small dent on the bottom rim and National Geographic sticker.',
    location: {
      building: 'Sports Complex & Gym',
      specificArea: 'Bleachers next to Basketball Court'
    },
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['water bottle', 'hydro flask', 'green', 'gym'],
    contactPhone: '+91 98765 43210',
    contactEmail: 'aarav.sharma@saiuniversity.edu.in'
  },
  {
    title: 'Set of 3 Dormitory Keys with Brass Keychain',
    type: 'found',
    category: 'Keys',
    description: 'Cluster of 3 Godrej keys attached to a brass Sai University emblem keychain. Handed over to the campus security desk.',
    location: {
      building: 'Kalam Student Residence',
      specificArea: 'Block B, 2nd Floor Staircase'
    },
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['keys', 'dorm', 'hostel', 'brass'],
    contactPhone: '+91 98765 00001',
    contactEmail: 'admin@saiuniversity.edu.in'
  },
  {
    title: 'Black North Face Surge Backpack with Engineering Notes',
    type: 'lost',
    category: 'Bags & Backpacks',
    description: 'Black North Face backpack containing spiral notebooks for Web Technology and Data Structures, plus an orange pencil pouch.',
    location: {
      building: 'Newton Engineering Labs',
      specificArea: 'IoT & Robotics Lab, Locker Area'
    },
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['bag', 'backpack', 'north face', 'notebooks'],
    contactPhone: '+91 98765 43211',
    contactEmail: 'priya.patel@saiuniversity.edu.in'
  },
  {
    title: 'Titan Chronograph Leather Strap Wristwatch',
    type: 'found',
    category: 'Clothing & Accessories',
    description: 'Silver-dial Titan chronograph with dark brown genuine leather strap. Found placed beside the reception seating.',
    location: {
      building: 'Admin & Academic Block',
      specificArea: 'Visitor Lobby Reception Sofa'
    },
    date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['watch', 'titan', 'leather', 'accessories'],
    contactPhone: '+91 98765 00001',
    contactEmail: 'admin@saiuniversity.edu.in'
  },
  {
    title: 'Prescription Glasses with Matte Black Ray-Ban Case',
    type: 'lost',
    category: 'Clothing & Accessories',
    description: 'Rectangular rimless prescription spectacles inside a hard Ray-Ban case with red cleaning microfiber cloth.',
    location: {
      building: 'Aryabhata Central Library',
      specificArea: '1st Floor Periodicals Section'
    },
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['glasses', 'spectacles', 'ray ban', 'reading'],
    contactPhone: '+91 98765 43212',
    contactEmail: 'rohit.kumar@saiuniversity.edu.in'
  },
  {
    title: 'Yonex Carbonex 8000 Plus Badminton Racket',
    type: 'found',
    category: 'Sports Equipment',
    description: 'Red and silver badminton racket in black zippered Yonex half-cover. Forgotten on the spectator bench.',
    location: {
      building: 'Sports Complex & Gym',
      specificArea: 'Indoor Court 2'
    },
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['badminton', 'racket', 'yonex', 'sports'],
    contactPhone: '+91 98765 00001',
    contactEmail: 'admin@saiuniversity.edu.in'
  },
  {
    title: 'Tan Leather Bellroy Bifold Wallet',
    type: 'lost',
    category: 'ID Cards & Wallets',
    description: 'Caramel brown slim leather wallet containing Metro pass, debit card, and driver’s license. Reward offered for safe return!',
    location: {
      building: 'Campus Grounds / Parking',
      specificArea: 'Bicycle parking shed near Main Gate'
    },
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['wallet', 'money', 'cards', 'leather'],
    contactPhone: '+91 98765 43210',
    contactEmail: 'aarav.sharma@saiuniversity.edu.in'
  },
  {
    title: 'Parker Sonnet Fountain Pen in Silver Presentation Box',
    type: 'found',
    category: 'Books & Stationery',
    description: 'Stainless steel fountain pen with gold trim in branded Parker gift box. Left on the podium table after morning seminar.',
    location: {
      building: 'Ramanujan Science Block',
      specificArea: 'Lecture Hall 1 (Ground Floor)'
    },
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['pen', 'stationery', 'parker', 'fountain pen'],
    contactPhone: '+91 98765 43211',
    contactEmail: 'priya.patel@saiuniversity.edu.in'
  },
  {
    title: 'Blue Denim Jacket with Sherpa Collar (Size M)',
    type: 'lost',
    category: 'Clothing & Accessories',
    description: 'Levi’s medium blue denim trucker jacket with white sherpa fleece lining. Left on chair back during lunch hour.',
    location: {
      building: 'Sarojini Dining Hall',
      specificArea: 'Mezzanine Balcony Seating'
    },
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: 'open',
    tags: ['jacket', 'denim', 'clothing', 'levis'],
    contactPhone: '+91 98765 43212',
    contactEmail: 'rohit.kumar@saiuniversity.edu.in'
  },
  {
    title: 'Boat Rockerz 255 Pro+ Bluetooth Neckband (Teal Green)',
    type: 'found',
    category: 'Electronics',
    description: 'Teal colored magnetic in-ear wireless neckband earphones. Left on rehearsal table behind the main stage.',
    location: {
      building: 'Tagore Auditorium',
      specificArea: 'Backstage Green Room Table'
    },
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    status: 'resolved',
    tags: ['earphones', 'boat', 'bluetooth', 'audio'],
    contactPhone: '+91 98765 00001',
    contactEmail: 'admin@saiuniversity.edu.in'
  }
];

module.exports = { seedUsers, sampleItems };
