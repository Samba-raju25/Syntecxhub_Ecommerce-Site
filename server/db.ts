import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Product, Order } from '../src/types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Helper to hash passwords using native scrypt/pbkdf2
export function hashPassword(password: string): string {
  const salt = 'ecommerce_salt_2026';
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

// Default Products
const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Acoustic Studio Headphones',
    description: 'Professional-grade wireless over-ear headphones with active noise cancellation and a rich 40-hour battery life.',
    price: 299,
    category: 'Audio',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    stock: 25,
    rating: 4.8,
    reviewsCount: 124,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'p2',
    name: 'Tactile Mechanical Keyboard',
    description: 'Hot-swappable mechanical keyboard featuring high-quality tactile switches, vibrant RGB lighting, and an elegant aluminum frame.',
    price: 149,
    category: 'Keyboards',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80',
    stock: 15,
    rating: 4.6,
    reviewsCount: 88,
    createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'p3',
    name: 'Minimalist Smart Watch',
    description: 'Sleek and modern health tracker featuring continuous heart-rate monitoring, comprehensive sleep analytics, and custom widgets.',
    price: 199,
    category: 'Wearables',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    stock: 40,
    rating: 4.5,
    reviewsCount: 56,
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'p4',
    name: 'Premium Wooden Desk Lamp',
    description: 'Handcrafted mid-century modern desk lamp with a walnut wood finish, dimmable smart LED, and an integrated wireless charger.',
    price: 89,
    category: 'Smart Home',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
    stock: 12,
    rating: 4.7,
    reviewsCount: 42,
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'p5',
    name: 'Ultra-Wide Curved Monitor',
    description: 'An immersive 34-inch curved display with ultra-sharp QHD resolution, brilliant color accuracy, and a fast 144Hz refresh rate.',
    price: 549,
    category: 'Displays',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80',
    stock: 8,
    rating: 4.9,
    reviewsCount: 31,
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'p6',
    name: 'Leather Everyday Backpack',
    description: 'Full-grain leather travel and commute backpack featuring dedicated padded laptop compartments and weather-resistant closures.',
    price: 179,
    category: 'Travel',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
    stock: 20,
    rating: 4.4,
    reviewsCount: 65,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  products: Product[];
  orders: Order[];
}

class FileDatabase {
  private data: DatabaseSchema = { users: [], products: [], orders: [] };

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }

      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } else {
        this.resetToDefaults();
      }
    } catch (error) {
      console.error('Error initializing database:', error);
      this.resetToDefaults();
    }
  }

  private resetToDefaults() {
    const adminUser = {
      id: 'u-admin',
      email: 'admin@shop.com',
      name: 'Store Admin',
      role: 'admin' as const,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword('admin')
    };

    const regularUser = {
      id: 'u-user',
      email: 'user@shop.com',
      name: 'Jane Doe',
      role: 'customer' as const,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword('user')
    };

    // Prepopulate some default orders for admin dashboard visual aesthetics
    const mockOrders: Order[] = [
      {
        id: 'ord-1001',
        userId: 'u-user',
        userEmail: 'user@shop.com',
        userName: 'Jane Doe',
        items: [
          {
            productId: 'p1',
            name: 'Acoustic Studio Headphones',
            price: 299,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
          },
          {
            productId: 'p4',
            name: 'Premium Wooden Desk Lamp',
            price: 89,
            quantity: 2,
            image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80'
          }
        ],
        total: 477,
        status: 'delivered',
        shippingAddress: {
          name: 'Jane Doe',
          street: '123 Pine St',
          city: 'San Francisco',
          state: 'CA',
          zip: '94103',
          country: 'USA'
        },
        paymentMethod: 'Credit Card',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'ord-1002',
        userId: 'u-user',
        userEmail: 'user@shop.com',
        userName: 'Jane Doe',
        items: [
          {
            productId: 'p2',
            name: 'Tactile Mechanical Keyboard',
            price: 149,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80'
          }
        ],
        total: 149,
        status: 'processing',
        shippingAddress: {
          name: 'Jane Doe',
          street: '123 Pine St',
          city: 'San Francisco',
          state: 'CA',
          zip: '94103',
          country: 'USA'
        },
        paymentMethod: 'PayPal',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    this.data = {
      users: [adminUser, regularUser],
      products: DEFAULT_PRODUCTS,
      orders: mockOrders
    };
    this.save();
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error saving database:', error);
    }
  }

  // Users
  getUsers() {
    return this.data.users;
  }

  getUserById(id: string) {
    return this.data.users.find(u => u.id === id);
  }

  getUserByEmail(email: string) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  addUser(user: User, passwordHash: string) {
    this.data.users.push({ ...user, passwordHash });
    this.save();
    return user;
  }

  // Products
  getProducts() {
    return this.data.products;
  }

  getProductById(id: string) {
    return this.data.products.find(p => p.id === id);
  }

  addProduct(product: Product) {
    this.data.products.push(product);
    this.save();
    return product;
  }

  updateProduct(id: string, updates: Partial<Product>) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx !== -1) {
      this.data.products[idx] = { ...this.data.products[idx], ...updates };
      this.save();
      return this.data.products[idx];
    }
    return null;
  }

  deleteProduct(id: string) {
    const initialLen = this.data.products.length;
    this.data.products = this.data.products.filter(p => p.id !== id);
    if (this.data.products.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Orders
  getOrders() {
    return this.data.orders;
  }

  getOrderById(id: string) {
    return this.data.orders.find(o => o.id === id);
  }

  getOrdersByUserId(userId: string) {
    return this.data.orders.filter(o => o.userId === userId);
  }

  addOrder(order: Order) {
    // Reduce product stocks
    for (const item of order.items) {
      const product = this.getProductById(item.productId);
      if (product) {
        const newStock = Math.max(0, product.stock - item.quantity);
        this.updateProduct(product.id, { stock: newStock });
      }
    }
    this.data.orders.push(order);
    this.save();
    return order;
  }

  updateOrderStatus(id: string, status: Order['status']) {
    const idx = this.data.orders.findIndex(o => o.id === id);
    if (idx !== -1) {
      this.data.orders[idx].status = status;
      this.save();
      return this.data.orders[idx];
    }
    return null;
  }
}

export const db = new FileDatabase();
