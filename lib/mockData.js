// lib/mockData.js
export const farmers = [
  { id: "f1", name: "Raju Reddy", farm: "Raju's Farm", village: "Shamirpet", phone: "9876500001" },
  { id: "f2", name: "Lakshmi Devi", farm: "Lakshmi Farms", village: "Chevella", phone: "9876500002" },
  { id: "f3", name: "Suresh Goud", farm: "Goud Dairy", village: "Moinabad", phone: "9876500003" },
];

export const products = [
  { id: "p1", name: "Tomatoes", category: "Vegetables", price: 38, mrp: 48, unit: "kg", weight: "1 kg", farmerId: "f1", emoji: "🍅", stockKg: 240 },
  { id: "p2", name: "Onions", category: "Vegetables", price: 32, mrp: 42, unit: "kg", weight: "1 kg", farmerId: "f1", emoji: "🧅", stockKg: 500 },
  { id: "p3", name: "Spinach", category: "Leafy Greens", price: 80, mrp: 98, unit: "kg", weight: "250 g", farmerId: "f2", emoji: "🥬", stockKg: 45 },
  { id: "p4", name: "Farm Milk", category: "Dairy", price: 68, mrp: 82, unit: "L", weight: "1 L", farmerId: "f3", emoji: "🥛", stockKg: 120 },
  { id: "p5", name: "Mangoes", category: "Fruits", price: 140, mrp: 180, unit: "kg", weight: "1 kg", farmerId: "f2", emoji: "🥭", stockKg: 180 },
  { id: "p6", name: "Bananas", category: "Fruits", price: 55, mrp: 70, unit: "kg", weight: "1 kg", farmerId: "f2", emoji: "🍌", stockKg: 150 },
  { id: "p7", name: "Sona Masoori Rice", category: "Grains", price: 62, mrp: 78, unit: "kg", weight: "1 kg", farmerId: "f2", emoji: "🌾", stockKg: 800 },
];

export const truckRoute = {
  id: "TS-09-TR-4421",
  driver: "Imran Khan",
  vehicle: "TS 09 TR 4421",
  stops: [
    { id: "s1", farmerId: "f1", eta: "05:30", distanceKm: 6.2, weightKg: 50, amount: 1780, otp: "4829", status: "pending",
      demand: [{ name: "Tomatoes", oneTimeKg: 20, weeklyKg: 10 }, { name: "Onions", oneTimeKg: 15, weeklyKg: 5 }] },
    { id: "s2", farmerId: "f2", eta: "06:15", distanceKm: 11.5, weightKg: 45, amount: 4425, otp: "7316", status: "pending",
      demand: [{ name: "Spinach", oneTimeKg: 5, weeklyKg: 5 }, { name: "Mangoes", oneTimeKg: 15, weeklyKg: 5 }, { name: "Bananas", oneTimeKg: 10, weeklyKg: 5 }] },
    { id: "s3", farmerId: "f3", eta: "07:00", distanceKm: 8.4, weightKg: 25, amount: 1700, otp: "1594", status: "pending",
      demand: [{ name: "Farm Milk", oneTimeKg: 10, weeklyKg: 15 }] },
  ],
};

export const subscriptions = [
  { id: "w1", productId: "p4", qty: 1, days: ["Mon", "Wed", "Fri"], active: true },
  { id: "w2", productId: "p3", qty: 1, days: ["Sun"], active: true },
];

export const deliveryTasks = [
  { id: "D101", type: "weekly", customer: "Priya S.", phone: "+919000000101", address: "Flat 302, Kondapur", items: ["p1", "p4"], payout: 45, distanceKm: 2.1, etaMin: 12, otp: "2468", status: "assigned" },
  { id: "D102", type: "one-time", customer: "Arjun M.", phone: "+919000000102", address: "Plot 18, Madhapur", items: ["p5", "p6"], payout: 55, distanceKm: 3.4, etaMin: 18, otp: "1357", status: "assigned" },
  { id: "D103", type: "weekly", customer: "Neha K.", phone: "+919000000103", address: "Villa 7, Gachibowli", items: ["p3", "p4", "p2"], payout: 60, distanceKm: 4.0, etaMin: 22, otp: "8642", status: "assigned" },
  { id: "D099", type: "one-time", customer: "Kiran R.", phone: "+919000000099", address: "Flat 11, Miyapur", items: ["p2"], payout: 40, distanceKm: 1.8, etaMin: 10, otp: "9753", status: "delivered", deliveredAt: new Date().toISOString() },
];

export const payouts = [
  { id: "PAY-002", farmerId: "f1", amount: 2150, status: "processing", date: new Date().toISOString() },
  { id: "PAY-001", farmerId: "f1", amount: 4200, status: "paid", date: "2026-12-25T06:12:00+05:30" },
];

