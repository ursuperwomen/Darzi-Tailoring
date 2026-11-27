import { MeasurementProfile, TailoringService, TailorOrder } from '../types/darzi';

export const HERO_TAILOR_IMAGE =
  '/src/assets/images/hero_athome_lady_darzi_1795776373557.jpg';

export function formatDuration(mins: number, isHi: boolean): string {
  if (mins < 60) {
    return isHi ? `${mins} मिनट` : `${mins} mins`;
  }
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (rem === 0) {
    return isHi ? `${hrs} घंटे` : `${hrs} ${hrs === 1 ? 'hr' : 'hrs'}`;
  }
  return isHi ? `${hrs} घं ${rem} मि` : `${hrs} hr ${rem} mins`;
}

export const TAILORING_SERVICES: TailoringService[] = [
  {
    id: 'simple-blouse',
    name: 'Simple Blouse Stitching',
    nameHi: 'सादा ब्लाउज़ सिलाई (घर पर)',
    category: 'women',
    basePrice: 350,
    liningPrice: 120,
    durationMins: 90,
    turnaroundDays: '90 mins at home',
    turnaroundDaysHi: 'घर पर 90 मिनट',
    description:
      'Cut, stitched, and tried on live at home on our portable machine with custom neck cut & hooks.',
    descriptionHi:
      'हमारी पोर्टेबल मशीन पर आपके घर पर ही कटिंग, सिलाई और तुरंत फिटिंग ट्रायल।',
    image: '/src/assets/images/service_blouse_suit_1795775822955.jpg',
    popular: true,
  },
  {
    id: 'designer-blouse',
    name: 'Padded / Designer Blouse',
    nameHi: 'पैडेड / डिज़ाइनर ब्लाउज़',
    category: 'women',
    basePrice: 650,
    liningPrice: 150,
    durationMins: 150,
    turnaroundDays: '2.5 hrs at home',
    turnaroundDaysHi: 'घर पर 2.5 घंटे',
    description:
      'Princess-cut or deep back blouse stitched right in front of you with piping, concealed zip & latkans.',
    descriptionHi:
      'प्रिंसेस कट, पाइपिंग, छिपी ज़िप और लटकन के साथ आपके सामने घर पर लाइव सिलाई।',
    image: '/src/assets/images/service_festive_bridal_1795775824631.jpg',
  },
  {
    id: 'salwar-suit',
    name: 'Salwar Suit / Kurta Set',
    nameHi: 'सलवार सूट / कुर्ता सेट',
    category: 'women',
    basePrice: 550,
    liningPrice: 180,
    durationMins: 120,
    turnaroundDays: '2 hrs at home',
    turnaroundDaysHi: 'घर पर 2 घंटे',
    description:
      'Full kurti and salwar, churidar, or palazzo stitched at home with live trial and instant tweaks.',
    descriptionHi:
      'कुर्ती व सलवार/पलाज़ो की घर पर पूरी सिलाई, तुरंत ट्रायल और मौके पर फिटिंग सुधार।',
    image: '/src/assets/images/service_blouse_suit_1795775822955.jpg',
    popular: true,
  },
  {
    id: 'saree-fall-pico',
    name: 'Saree Fall, Pico & Edging',
    nameHi: 'साड़ी फॉल और पीको',
    category: 'alterations',
    basePrice: 200,
    durationMins: 30,
    turnaroundDays: '30 mins at home',
    turnaroundDaysHi: 'घर पर 30 मिनट',
    description:
      'Color-matched cotton fall and clean machine pico finished right in your living room — ready to drape.',
    descriptionHi:
      'मैचिंग कॉटन फॉल और सिल्क या कॉटन साड़ी पर तुरंत साफ पीको किनारी।',
    image: '/src/assets/images/service_alterations_1795775823213.jpg',
    popular: true,
  },
  {
    id: 'mens-kurta-pajama',
    name: 'Men’s Kurta Pajama',
    nameHi: 'पुरुष कुर्ता पाजामा',
    category: 'men',
    basePrice: 600,
    durationMins: 120,
    turnaroundDays: '2 hrs at home',
    turnaroundDaysHi: 'घर पर 2 घंटे',
    description:
      'Mandarin collar cotton or linen kurta and drawstring pajama stitched and fitted in one home visit.',
    descriptionHi:
      'आरामदायक कॉटन या लिनन कुर्ता और पाजामा की एक ही विज़िट में घर पर सिलाई।',
    image: '/src/assets/images/service_mens_kurta_1795775822525.jpg',
  },
  {
    id: 'shirt-trouser',
    name: 'Shirt & Trouser Tailoring',
    nameHi: 'शर्ट और पैंट सिलाई',
    category: 'men',
    basePrice: 500,
    durationMins: 120,
    turnaroundDays: '2 hrs at home',
    turnaroundDaysHi: 'घर पर 2 घंटे',
    description:
      'Crisp tailored shirts or trousers cut and finished at home with on-the-spot length check.',
    descriptionHi:
      'घर पर सटीक नाप और तुरंत ट्रायल के साथ शर्ट या पैंट की सधी हुई सिलाई।',
    image: '/src/assets/images/service_mens_kurta_1795775822525.jpg',
  },
  {
    id: 'quick-alteration',
    name: 'Instant Fit, Hem & Zip Fix',
    nameHi: 'तुरंत फिटिंग, हेम व ज़िप',
    category: 'alterations',
    basePrice: 200,
    durationMins: 40,
    turnaroundDays: '40 mins at home',
    turnaroundDaysHi: 'घर पर 40 मिनट',
    description:
      'Tighten loose kurtas, hem trousers, or swap stuck zippers live while you try them on at home.',
    descriptionHi:
      'ढीले-टाइट कपड़ों की फिटिंग, लंबाई कम करना या ज़िप बदलना — तुरंत पहनकर चेक करें।',
    image: '/src/assets/images/service_alterations_1795775823213.jpg',
    popular: true,
  },
  {
    id: 'lehenga-festive',
    name: 'Lehenga Fitting & Stitching',
    nameHi: 'लहंगा सिलाई व फिटिंग',
    category: 'festive',
    basePrice: 1200,
    liningPrice: 250,
    durationMins: 180,
    turnaroundDays: '3 hrs at home',
    turnaroundDaysHi: 'घर पर 3 घंटे',
    description:
      'Bespoke lehenga waist fitting, side zip, can-can setting, and matching choli stitched safely at home.',
    descriptionHi:
      'लहंगे की कमर फिटिंग, साइड ज़िप और मैचिंग चोली की आपके घर पर ही सुरक्षित सिलाई।',
    image: '/src/assets/images/service_festive_bridal_1795775824631.jpg',
  },
];

export const ORDER_STAGES = [
  { label: 'Slot Booked', labelHi: 'स्लॉट बुक', icon: 'event_available' },
  { label: 'Darzi On Way', labelHi: 'दर्ज़ी रास्ते में', icon: 'directions_bike' },
  { label: 'Machine Setup', labelHi: 'मशीन सेटअप', icon: 'straighten' },
  { label: 'Stitching Live', labelHi: 'घर पर सिलाई', icon: 'content_cut' },
  { label: 'Trial & Done', labelHi: 'ट्रायल पूरा', icon: 'verified' },
] as const;

export const INITIAL_MEASUREMENT_PROFILES: MeasurementProfile[] = [
  {
    id: 'self-profile',
    name: 'Sunita Ji (Self)',
    relation: 'Self',
    fitPreference: 'Comfortable',
    notes: 'Prefers 1-inch extra margin inside side seams and soft cotton lining.',
    values: {
      length: 41.5,
      chest: 38.0,
      waist: 33.5,
      hip: 41.0,
      shoulder: 14.5,
      sleeve: 16.0,
      neckDepth: 6.5,
    },
  },
  {
    id: 'family-rohan',
    name: 'Rohan (Son)',
    relation: 'Son',
    fitPreference: 'Regular',
    notes: 'Mandarin collar kurta, loose sleeve cuffs.',
    values: {
      length: 40.0,
      chest: 40.0,
      waist: 34.0,
      hip: 40.5,
      shoulder: 17.5,
      sleeve: 24.5,
      neckDepth: 3.5,
    },
  },
];

export const INITIAL_ORDERS: TailorOrder[] = [
  {
    id: 'DRZ-4821',
    createdAt: 'Today',
    customerName: 'Sunita Ji',
    mobile: '98290 12345',
    address: 'B-42, Malviya Nagar, Jaipur',
    visitDate: 'Today',
    visitSlot: 'Morning (10 AM – 1 PM)',
    preferFemaleTailor: true,
    measurementMethod: 'home_visit',
    items: [
      {
        serviceId: 'salwar-suit',
        quantity: 1,
        withLining: true,
        notes: '3/4 sleeves with side pocket in kurta',
      },
      {
        serviceId: 'saree-fall-pico',
        quantity: 1,
        withLining: false,
        notes: 'Maroon cotton saree',
      },
    ],
    totalEstimate: 930,
    estimatedDurationMins: 150,
    bringThreadsKit: true,
    stage: 3,
    tailorName: 'Meera Sharma (Senior Lady Darzi)',
    tailorPhone: '+91 98291 44510',
    tailorSpecialty: 'Portable Machine · 4.9★ · Blouses & Suits',
    estimatedDelivery: 'Finishing live at home (~2.5 hrs session)',
  },
  {
    id: 'DRZ-4790',
    createdAt: 'Last week',
    customerName: 'Sunita Ji',
    mobile: '98290 12345',
    address: 'B-42, Malviya Nagar, Jaipur',
    visitDate: '19 Nov',
    visitSlot: 'Afternoon (2 PM – 5 PM)',
    preferFemaleTailor: true,
    measurementMethod: 'sample_garment',
    items: [
      {
        serviceId: 'simple-blouse',
        quantity: 1,
        withLining: true,
        notes: 'Matched fit live from yellow silk blouse',
      },
    ],
    totalEstimate: 470,
    estimatedDurationMins: 90,
    bringThreadsKit: true,
    stage: 4,
    tailorName: 'Kavita Verma (Boutique Lady Darzi)',
    tailorPhone: '+91 98290 77821',
    tailorSpecialty: 'Portable Machine · 4.8★ · Designer Blouses',
    estimatedDelivery: 'Completed at home in 90 mins',
  },
];

export const COPY = {
  en: {
    brand: 'Darzi • दर्ज़ी',
    tagline: 'Verified lady darzis stitch right at your home',
    navHome: 'Services',
    navBook: 'Book',
    navOrders: 'Bookings',
    navMeasure: 'Measure',
    navProfile: 'Profile',
    greeting: 'Namaste',
    homeHeroTitle: 'Lady Darzi at your home — brings her own machine & kit',
    homeHeroSub:
      'Our verified lady darzi arrives with her portable electric sewing machine, stitches right in front of you, and gives instant trial & fit tweaks.',
    bookFreeVisit: 'Book At-Home Stitching',
    categories: {
      all: 'All',
      women: 'Women',
      men: 'Men',
      alterations: 'Quick Fixes',
      festive: 'Festive',
    },
    fromPrice: 'At-home rate',
    addToBag: 'Add',
    added: 'Added',
    bookNow: 'Book Session',
  },
  hi: {
    brand: 'Darzi • दर्ज़ी',
    tagline: 'घर बैठे वेरिफाइड लेडी दर्ज़ी से सिलाई',
    navHome: 'सेवाएं',
    navBook: 'बुक करें',
    navOrders: 'बुकिंग',
    navMeasure: 'नाप',
    navProfile: 'प्रोफ़ाइल',
    greeting: 'नमस्ते',
    homeHeroTitle: 'लेडी दर्ज़ी अपनी मशीन व किट लेकर आपके घर आएंगी',
    homeHeroSub:
      'हमारी वेरिफाइड लेडी दर्ज़ी अपनी पोर्टेबल सिलाई मशीन साथ लाकर आपके घर पर ही कपड़ा सिलेंगी और तुरंत ट्रायल कराएंगी।',
    bookFreeVisit: 'घर पर सिलाई बुक करें',
    categories: {
      all: 'सभी',
      women: 'महिला',
      men: 'पुरुष',
      alterations: 'फिटिंग',
      festive: 'उत्सव',
    },
    fromPrice: 'घर पर सिलाई',
    addToBag: 'जोड़ें',
    added: 'जुड़ गया',
    bookNow: 'सिलाई बुक करें',
  },
} as const;
