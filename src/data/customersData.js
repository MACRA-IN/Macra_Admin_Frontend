/**
 * Macra Admin — Customers Dataset
 */
export const mockCustomers = [
  {
    id: 'cust-101',
    name: 'Ananya Deshmukh',
    email: 'ananya.d@example.com',
    phone: '+91 98490 12345',
    cityId: 'hyd-01',
    cityName: 'Hyderabad',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    status: 'ACTIVE',
    registrationDate: '2025-10-12',
    totalOrders: 34,
    totalSpentPaise: 1245000, // ₹12,450.00
    addresses: [
      {
        id: 'addr-1',
        label: 'Home',
        line1: 'Flat 402, Aditya Empress Towers, Shaikpet',
        city: 'Hyderabad',
        postalCode: '500008',
        isDefault: true,
      },
      {
        id: 'addr-2',
        label: 'Work',
        line1: 'Building 12B, Mindspace IT Park, Hitec City',
        city: 'Hyderabad',
        postalCode: '500081',
        isDefault: false,
      },
    ],
  },
  {
    id: 'cust-102',
    name: 'Vikramaditya Varma',
    email: 'vikram.v@example.com',
    phone: '+91 99890 54321',
    cityId: 'hyd-01',
    cityName: 'Hyderabad',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    status: 'ACTIVE',
    registrationDate: '2025-11-04',
    totalOrders: 19,
    totalSpentPaise: 785000, // ₹7,850.00
    addresses: [
      {
        id: 'addr-3',
        label: 'Office',
        line1: 'DLF Cyber City, Tower 3, Gachibowli',
        city: 'Hyderabad',
        postalCode: '500032',
        isDefault: true,
      },
    ],
  },
  {
    id: 'cust-103',
    name: 'Neha Chawla',
    email: 'neha.c@example.com',
    phone: '+91 91234 56789',
    cityId: 'blr-01',
    cityName: 'Bengaluru',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    status: 'ACTIVE',
    registrationDate: '2026-01-15',
    totalOrders: 8,
    totalSpentPaise: 312000, // ₹3,120.00
    addresses: [
      {
        id: 'addr-4',
        label: 'Apartment',
        line1: 'Prestige Falcon City, Kanakapura Road',
        city: 'Bengaluru',
        postalCode: '560062',
        isDefault: true,
      },
    ],
  },
  {
    id: 'cust-104',
    name: 'Rohit Khandelwal',
    email: 'rohit.k@example.com',
    phone: '+91 98888 77777',
    cityId: 'hyd-01',
    cityName: 'Hyderabad',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    status: 'SUSPENDED',
    registrationDate: '2025-08-20',
    totalOrders: 5,
    totalSpentPaise: 189000,
    addresses: [
      {
        id: 'addr-5',
        label: 'Home',
        line1: 'Plot 18, Road No 10, Banjara Hills',
        city: 'Hyderabad',
        postalCode: '500034',
        isDefault: true,
      },
    ],
  },
  {
    id: 'cust-105',
    name: 'Siddharth Menon',
    email: 'siddharth.m@example.com',
    phone: '+91 97777 66666',
    cityId: 'blr-01',
    cityName: 'Bengaluru',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150',
    status: 'ACTIVE',
    registrationDate: '2026-02-01',
    totalOrders: 12,
    totalSpentPaise: 495000,
    addresses: [
      {
        id: 'addr-6',
        label: 'Condo',
        line1: 'Sobha Indraprastha, Rajajinagar',
        city: 'Bengaluru',
        postalCode: '560010',
        isDefault: true,
      },
    ],
  },
];

