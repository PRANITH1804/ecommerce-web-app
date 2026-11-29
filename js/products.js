// Static product catalog. In a real store this data would come from a backend API.
const PRODUCTS = [
  { id: 1,  name: "Wireless Earbuds",      category: "Electronics", price: 1999, rating: 4.4, icon: "🎧", description: "Bluetooth 5.3 earbuds with 24-hour battery life." },
  { id: 2,  name: "Smart Watch",           category: "Electronics", price: 3499, rating: 4.2, icon: "⌚", description: "Fitness tracking, heart-rate monitor and notifications." },
  { id: 3,  name: "Portable Speaker",      category: "Electronics", price: 1499, rating: 4.5, icon: "🔊", description: "Water-resistant speaker with deep bass." },
  { id: 4,  name: "Laptop Backpack",       category: "Fashion",     price: 899,  rating: 4.3, icon: "🎒", description: "Padded 15.6-inch laptop compartment, water-repellent fabric." },
  { id: 5,  name: "Running Shoes",         category: "Fashion",     price: 2499, rating: 4.6, icon: "👟", description: "Lightweight, breathable shoes for daily runs." },
  { id: 6,  name: "Cotton T-Shirt",        category: "Fashion",     price: 499,  rating: 4.1, icon: "👕", description: "Soft 100% cotton, regular fit." },
  { id: 7,  name: "Table Lamp",            category: "Home",        price: 799,  rating: 4.0, icon: "💡", description: "Adjustable LED lamp with three brightness levels." },
  { id: 8,  name: "Coffee Mug Set",        category: "Home",        price: 599,  rating: 4.4, icon: "☕", description: "Set of 4 ceramic mugs, dishwasher safe." },
  { id: 9,  name: "Yoga Mat",              category: "Home",        price: 699,  rating: 4.2, icon: "🧘", description: "6 mm non-slip mat with carry strap." },
  { id: 10, name: "Clean Code",            category: "Books",       price: 649,  rating: 4.8, icon: "📘", description: "A handbook of agile software craftsmanship." },
  { id: 11, name: "Java: The Complete Reference", category: "Books", price: 899, rating: 4.7, icon: "📗", description: "Comprehensive guide to the Java language." },
  { id: 12, name: "SQL in 10 Minutes",     category: "Books",       price: 399,  rating: 4.5, icon: "📙", description: "Quick lessons covering the most useful SQL features." },
];

if (typeof module !== "undefined") module.exports = { PRODUCTS };
