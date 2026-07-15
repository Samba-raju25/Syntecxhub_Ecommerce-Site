import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { db, hashPassword } from './server/db';
import { User, Product, Order, OrderItem } from './src/types';

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_2026';

async function startServer() {
  const app = express();
  
  // Body parsing middleware
  app.use(express.json());

  // Logging middleware (simple and clean)
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });

  // JWT Middleware
  const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: 'admin' | 'customer' };
      const user = db.getUserById(decoded.id);
      if (!user) {
        res.status(403).json({ error: 'User no longer exists' });
        return;
      }
      (req as any).user = user;
      next();
    } catch (err) {
      res.status(403).json({ error: 'Invalid or expired token' });
    }
  };

  const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user as User;
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Admin privileges required' });
      return;
    }
    next();
  };

  // --- API ROUTES ---

  // Auth: Register
  app.post('/api/auth/register', (req: Request, res: Response) => {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      const existingUser = db.getUserByEmail(email);
      if (existingUser) {
        res.status(400).json({ error: 'User with this email already exists' });
        return;
      }

      const newUser: User = {
        id: `u-${Date.now()}`,
        email: email.trim(),
        name: name.trim(),
        role: 'customer',
        createdAt: new Date().toISOString()
      };

      const passwordHash = hashPassword(password);
      db.addUser(newUser, passwordHash);

      const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });

      res.status(201).json({
        token,
        user: newUser
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Auth: Login
  app.post('/api/auth/login', (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const user = db.getUserByEmail(email);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      const incomingHash = hashPassword(password);
      // Wait, db.getUserByEmail returns User. To get passwordHash, we get the users from db.getUsers()
      const fullUser = db.getUsers().find(u => u.id === user.id);
      
      if (!fullUser || fullUser.passwordHash !== incomingHash) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          createdAt: user.createdAt
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Auth: Me
  app.get('/api/auth/me', authenticateToken, (req: Request, res: Response) => {
    const user = (req as any).user;
    res.json({ user });
  });

  // Products: List
  app.get('/api/products', (req: Request, res: Response) => {
    try {
      const products = db.getProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Products: Single
  app.get('/api/products/:id', (req: Request, res: Response) => {
    try {
      const product = db.getProductById(req.params.id);
      if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Products: Create (Admin)
  app.post('/api/products', authenticateToken, requireAdmin, (req: Request, res: Response) => {
    try {
      const { name, description, price, category, image, stock } = req.body;

      if (!name || !price || !category || stock === undefined) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      const newProduct: Product = {
        id: `p-${Date.now()}`,
        name: name.trim(),
        description: (description || '').trim(),
        price: Number(price),
        category: category.trim(),
        image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
        stock: Number(stock),
        rating: 5.0,
        reviewsCount: 0,
        createdAt: new Date().toISOString()
      };

      db.addProduct(newProduct);
      res.status(201).json(newProduct);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Products: Update (Admin)
  app.put('/api/products/:id', authenticateToken, requireAdmin, (req: Request, res: Response) => {
    try {
      const { name, description, price, category, image, stock } = req.body;
      const updates: Partial<Product> = {};

      if (name !== undefined) updates.name = name.trim();
      if (description !== undefined) updates.description = description.trim();
      if (price !== undefined) updates.price = Number(price);
      if (category !== undefined) updates.category = category.trim();
      if (image !== undefined) updates.image = image.trim();
      if (stock !== undefined) updates.stock = Number(stock);

      const updated = db.updateProduct(req.params.id, updates);
      if (!updated) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Products: Delete (Admin)
  app.delete('/api/products/:id', authenticateToken, requireAdmin, (req: Request, res: Response) => {
    try {
      const success = db.deleteProduct(req.params.id);
      if (!success) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      res.json({ message: 'Product deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Orders: Create
  app.post('/api/orders', authenticateToken, (req: Request, res: Response) => {
    try {
      const { items, shippingAddress, paymentMethod } = req.body;
      const user = (req as any).user as User;

      if (!items || !Array.isArray(items) || items.length === 0 || !shippingAddress) {
        res.status(400).json({ error: 'Invalid order details. Cart cannot be empty.' });
        return;
      }

      // Verify stock and build clean items list
      const orderItems: OrderItem[] = [];
      let calculatedTotal = 0;

      for (const item of items) {
        const product = db.getProductById(item.productId);
        if (!product) {
          res.status(400).json({ error: `Product with ID ${item.productId} not found.` });
          return;
        }

        if (product.stock < item.quantity) {
          res.status(400).json({ error: `Insufficient stock for product ${product.name}. Available: ${product.stock}` });
          return;
        }

        orderItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          image: product.image
        });

        calculatedTotal += product.price * item.quantity;
      }

      const newOrder: Order = {
        id: `ord-${1000 + db.getOrders().length + 1}`,
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        items: orderItems,
        total: calculatedTotal,
        status: 'pending',
        shippingAddress,
        paymentMethod: paymentMethod || 'Credit Card',
        createdAt: new Date().toISOString()
      };

      db.addOrder(newOrder);
      res.status(201).json(newOrder);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Orders: List (All for Admin, User-specific for Customers)
  app.get('/api/orders', authenticateToken, (req: Request, res: Response) => {
    try {
      const user = (req as any).user as User;
      let orders: Order[] = [];

      if (user.role === 'admin') {
        orders = db.getOrders();
      } else {
        orders = db.getOrdersByUserId(user.id);
      }

      // Sort by creation date descending (newest first)
      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Orders: Update Status (Admin)
  app.put('/api/orders/:id/status', authenticateToken, requireAdmin, (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      const allowedStatus = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

      if (!status || !allowedStatus.includes(status)) {
        res.status(400).json({ error: 'Invalid status value' });
        return;
      }

      const updated = db.updateOrderStatus(req.params.id, status);
      if (!updated) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }

      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Admin: Stats (Admin Dashboard)
  app.get('/api/admin/stats', authenticateToken, requireAdmin, (req: Request, res: Response) => {
    try {
      const orders = db.getOrders();
      const products = db.getProducts();
      const users = db.getUsers();

      const nonCancelledOrders = orders.filter(o => o.status !== 'cancelled');
      const totalRevenue = nonCancelledOrders.reduce((acc, o) => acc + o.total, 0);
      const totalOrders = orders.length;
      const totalProducts = products.length;
      const totalCustomers = users.filter(u => u.role === 'customer').length;

      // Sales History (Last 7 days)
      const salesHistoryMap: Record<string, number> = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        salesHistoryMap[dateStr] = 0;
      }

      nonCancelledOrders.forEach(order => {
        const dateStr = new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (salesHistoryMap[dateStr] !== undefined) {
          salesHistoryMap[dateStr] += order.total;
        }
      });

      const salesHistory = Object.keys(salesHistoryMap).map(date => ({
        date,
        amount: salesHistoryMap[date]
      }));

      // Category Sales
      const categorySalesMap: Record<string, number> = {};
      nonCancelledOrders.forEach(order => {
        order.items.forEach(item => {
          const prod = db.getProductById(item.productId);
          const cat = prod ? prod.category : 'General';
          categorySalesMap[cat] = (categorySalesMap[cat] || 0) + item.price * item.quantity;
        });
      });

      const categorySales = Object.keys(categorySalesMap).map(name => ({
        name,
        value: categorySalesMap[name]
      }));

      // Top Selling Products
      const productSalesCountMap: Record<string, { sales: number; revenue: number }> = {};
      nonCancelledOrders.forEach(order => {
        order.items.forEach(item => {
          if (!productSalesCountMap[item.name]) {
            productSalesCountMap[item.name] = { sales: 0, revenue: 0 };
          }
          productSalesCountMap[item.name].sales += item.quantity;
          productSalesCountMap[item.name].revenue += item.price * item.quantity;
        });
      });

      const topProducts = Object.keys(productSalesCountMap)
        .map(name => ({
          name,
          sales: productSalesCountMap[name].sales,
          revenue: productSalesCountMap[name].revenue
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      const recentOrders = [...orders]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

      res.json({
        totalRevenue,
        totalOrders,
        totalProducts,
        totalCustomers,
        salesHistory,
        categorySales,
        recentOrders,
        topProducts
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Server failed to start:', error);
});
