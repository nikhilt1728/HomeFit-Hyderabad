export type NearbyPlace = {
  name: string;
  category: 'School' | 'Hospital' | 'Metro' | 'Shopping' | 'Park';
  distance: string;
  drive: number;
  walk: number;
};

export type Property = {
  id: number;
  title: string;
  locality: string;
  address: string;
  type: 'Apartment' | 'Villa';
  price: number;
  priceLabel: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  image: string;
  match: number;
  commute: number;
  metro: number;
  hospital: number;
  school: number;
  latitude: number;
  longitude: number;
  possession: string;
  furnishing: string;
  parking: number;
  description: string;
  highlights: string[];
  nearby: NearbyPlace[];
};

export const properties: Property[] = [
  {
    id: 1,
    title: 'Aparna Zenon',
    locality: 'Financial District',
    address: 'Nanakramguda, Hyderabad, Telangana',
    type: 'Apartment',
    price: 128,
    priceLabel: '₹1.28 Cr',
    bedrooms: 3,
    bathrooms: 3,
    area: 1735,
    image: '/properties/apartment-financial-district.png',
    match: 92,
    commute: 24,
    metro: 11,
    hospital: 8,
    school: 6,
    latitude: 17.4161,
    longitude: 78.3426,
    possession: 'Ready to move',
    furnishing: 'Semi-furnished',
    parking: 2,
    description:
      'A bright, well-planned home with open views and quick access to the Financial District. The layout separates the living and private spaces while keeping every bedroom naturally ventilated.',
    highlights: [
      'Corner home with open views',
      'Two covered parking spaces',
      'Clubhouse and swimming pool',
      'Power backup',
    ],
    nearby: [
      {
        name: 'The Gaudium School',
        category: 'School',
        distance: '2.1 km',
        drive: 6,
        walk: 26,
      },
      {
        name: 'Continental Hospitals',
        category: 'Hospital',
        distance: '3.0 km',
        drive: 8,
        walk: 36,
      },
      {
        name: 'Raidurg Metro Station',
        category: 'Metro',
        distance: '4.8 km',
        drive: 11,
        walk: 58,
      },
      {
        name: 'Ratnadeep Supermarket',
        category: 'Shopping',
        distance: '1.2 km',
        drive: 4,
        walk: 15,
      },
      {
        name: 'Nanakramguda Lake Park',
        category: 'Park',
        distance: '1.6 km',
        drive: 5,
        walk: 19,
      },
    ],
  },
  {
    id: 2,
    title: 'Sunlit 2BHK Residence',
    locality: 'Nallagandla',
    address: 'Nallagandla, Serilingampally, Hyderabad',
    type: 'Apartment',
    price: 84,
    priceLabel: '₹84 L',
    bedrooms: 2,
    bathrooms: 2,
    area: 1280,
    image: '/properties/interior-nallagandla.png',
    match: 88,
    commute: 31,
    metro: 18,
    hospital: 9,
    school: 5,
    latitude: 17.4657,
    longitude: 78.3053,
    possession: 'Ready to move',
    furnishing: 'Fully furnished',
    parking: 1,
    description:
      'A calm, sunlit two-bedroom home with a generous balcony and efficient floor plan. It is close to everyday shopping and healthcare while remaining tucked away from the main-road noise.',
    highlights: [
      'East-facing balcony',
      'Recently renovated',
      'Low monthly maintenance',
      'Walkable daily shopping',
    ],
    nearby: [
      {
        name: 'Epistemo Vikas Leadership School',
        category: 'School',
        distance: '1.4 km',
        drive: 5,
        walk: 17,
      },
      {
        name: 'Citizens Specialty Hospital',
        category: 'Hospital',
        distance: '2.8 km',
        drive: 9,
        walk: 34,
      },
      {
        name: 'Lingampally MMTS',
        category: 'Metro',
        distance: '5.9 km',
        drive: 18,
        walk: 72,
      },
      {
        name: 'Ratnadeep Supermarket',
        category: 'Shopping',
        distance: '800 m',
        drive: 3,
        walk: 10,
      },
      {
        name: 'Nallagandla HUDA Park',
        category: 'Park',
        distance: '650 m',
        drive: 3,
        walk: 8,
      },
    ],
  },
  {
    id: 3,
    title: 'Verdant Courtyard Villa',
    locality: 'Kokapet',
    address: 'Gandipet Main Road, Kokapet, Hyderabad',
    type: 'Villa',
    price: 245,
    priceLabel: '₹2.45 Cr',
    bedrooms: 4,
    bathrooms: 4,
    area: 3150,
    image: '/properties/villa-kokapet.png',
    match: 76,
    commute: 27,
    metro: 22,
    hospital: 12,
    school: 8,
    latitude: 17.3948,
    longitude: 78.3374,
    possession: 'Ready to move',
    furnishing: 'Unfurnished',
    parking: 2,
    description:
      'A contemporary independent villa with a private garden and flexible family spaces. Designed for quieter suburban living without losing access to the western business corridor.',
    highlights: [
      'Private landscaped garden',
      'Double-height family lounge',
      'Dedicated home-office space',
      'EV-ready parking',
    ],
    nearby: [
      {
        name: 'Phoenix Greens School',
        category: 'School',
        distance: '3.0 km',
        drive: 8,
        walk: 37,
      },
      {
        name: 'Continental Hospitals',
        category: 'Hospital',
        distance: '6.7 km',
        drive: 12,
        walk: 81,
      },
      {
        name: 'Raidurg Metro Station',
        category: 'Metro',
        distance: '9.1 km',
        drive: 22,
        walk: 110,
      },
      {
        name: 'Kokapet One',
        category: 'Shopping',
        distance: '2.0 km',
        drive: 6,
        walk: 24,
      },
      {
        name: 'Gandipet Eco Park',
        category: 'Park',
        distance: '4.5 km',
        drive: 10,
        walk: 54,
      },
    ],
  },
];

export function getProperty(id: number) {
  return properties.find((property) => property.id === id);
}
