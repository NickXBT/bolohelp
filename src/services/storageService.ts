import { User, Transaction, Customer, Product, ApplicationSettings, CustomerLedgerSummary } from '../types';

const STORAGE_KEYS = {
  USERS: 'bolohelp_users_v1',
  ACTIVE_USER_ID: 'bolohelp_active_user_id_v1',
  TRANSACTIONS: 'bolohelp_transactions_v1',
  CUSTOMERS: 'bolohelp_customers_v1',
  PRODUCTS: 'bolohelp_products_v1',
  SETTINGS: 'bolohelp_settings_v1',
};

// Realistic Seed Accounts for Instant Hackathon Demonstration
const SEED_USERS: User[] = [
  {
    id: 'usr_ramesh_kirana_001',
    name: 'Ramesh Sharma',
    businessName: 'Sharma Kirana & General Store',
    businessType: 'kirana',
    phone: '9876543210',
    email: 'ramesh.sharma@example.com',
    username: 'ramesh',
    password: 'password123',
    preferredLanguage: 'hinglish',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString()
  },
  {
    id: 'usr_pooja_veg_002',
    name: 'Pooja Patel',
    businessName: 'Pooja Fresh Fruits & Veggies',
    businessType: 'vegetable',
    phone: '9822001122',
    email: 'pooja.patel@example.com',
    username: 'pooja',
    password: 'password123',
    preferredLanguage: 'hi',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString()
  }
];

// Seed Customers for Ramesh Kirana
const SEED_CUSTOMERS_RAMESH: Customer[] = [
  {
    id: 'cust_ramesh_kumar',
    userId: 'usr_ramesh_kirana_001',
    name: 'Ramesh Kumar',
    phone: '9812345678',
    notes: 'Lane 3, regular customer',
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString()
  },
  {
    id: 'cust_sunita_ben',
    userId: 'usr_ramesh_kirana_001',
    name: 'Sunita Ben',
    phone: '9876501234',
    notes: 'Buys monthly ration on 1st',
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString()
  },
  {
    id: 'cust_rajesh_bhai',
    userId: 'usr_ramesh_kirana_001',
    name: 'Rajesh Verma',
    phone: '9899112233',
    notes: 'Near bus stand',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString()
  },
  {
    id: 'cust_vikram_singh',
    userId: 'usr_ramesh_kirana_001',
    name: 'Vikram Singh',
    phone: '9711445566',
    notes: 'Dairy milk buyer',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString()
  }
];

// Seed Customers for Pooja Veggies (completely separate from Ramesh)
const SEED_CUSTOMERS_POOJA: Customer[] = [
  {
    id: 'cust_deepak_gupta',
    userId: 'usr_pooja_veg_002',
    name: 'Deepak Gupta',
    phone: '9844556677',
    notes: 'Daily green vegetables',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString()
  },
  {
    id: 'cust_kavita_shinde',
    userId: 'usr_pooja_veg_002',
    name: 'Kavita Shinde',
    phone: '9833221100',
    notes: 'Apartment B-402',
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString()
  }
];

// Initial Realistic Transactions for Ramesh
const now = new Date();
const todayISO = now.toISOString();
const yesterdayISO = new Date(Date.now() - 86400000).toISOString();
const twoDaysAgoISO = new Date(Date.now() - 2 * 86400000).toISOString();
const threeDaysAgoISO = new Date(Date.now() - 3 * 86400000).toISOString();

const SEED_TRANSACTIONS_RAMESH: Transaction[] = [
  // Today's Sales
  {
    id: 'tx_ram_01',
    userId: 'usr_ramesh_kirana_001',
    type: 'sale',
    amount: 1200,
    description: 'Morning Kirana grocery sales (oil, dal, soaps)',
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    source: 'voice',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_02',
    userId: 'usr_ramesh_kirana_001',
    type: 'sale',
    amount: 1800,
    description: 'Afternoon customer items (spices & atta)',
    timestamp: new Date(Date.now() - 1.5 * 3600000).toISOString(),
    source: 'voice',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_03',
    userId: 'usr_ramesh_kirana_001',
    type: 'sale',
    amount: 1500,
    description: 'Evening snacks and cold drinks sale',
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    source: 'manual',
    confirmationStatus: 'confirmed'
  },
  // Today's Expense
  {
    id: 'tx_ram_04',
    userId: 'usr_ramesh_kirana_001',
    type: 'expense',
    amount: 500,
    description: 'Dukaan light bill & carry bags purchase',
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString(),
    source: 'voice',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_05',
    userId: 'usr_ramesh_kirana_001',
    type: 'expense',
    amount: 300,
    description: 'Tea stall & shop cleaning expenses',
    timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
    source: 'manual',
    confirmationStatus: 'confirmed'
  },
  // Customer Credit & Payments (Vikram Singh has prior credit, Ramesh Kumar starts fresh for demo)
  {
    id: 'tx_ram_06',
    userId: 'usr_ramesh_kirana_001',
    type: 'credit_given',
    amount: 1500,
    description: 'Monthly ration udhaar',
    customerId: 'cust_vikram_singh',
    customerName: 'Vikram Singh',
    timestamp: threeDaysAgoISO,
    source: 'voice',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_07',
    userId: 'usr_ramesh_kirana_001',
    type: 'payment_received',
    amount: 500,
    description: 'Cash payment towards udhaar',
    customerId: 'cust_vikram_singh',
    customerName: 'Vikram Singh',
    timestamp: twoDaysAgoISO,
    source: 'voice',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_08',
    userId: 'usr_ramesh_kirana_001',
    type: 'credit_given',
    amount: 1200,
    description: 'Oil tin and spices on udhaar',
    customerId: 'cust_sunita_ben',
    customerName: 'Sunita Ben',
    timestamp: yesterdayISO,
    source: 'voice',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_09',
    userId: 'usr_ramesh_kirana_001',
    type: 'credit_given',
    amount: 1300,
    description: 'Dairy milk pack udhaar',
    customerId: 'cust_rajesh_bhai',
    customerName: 'Rajesh Verma',
    timestamp: twoDaysAgoISO,
    source: 'manual',
    confirmationStatus: 'confirmed'
  },
  // Past days sales for weekly chart
  {
    id: 'tx_ram_10',
    userId: 'usr_ramesh_kirana_001',
    type: 'sale',
    amount: 3800,
    description: 'Yesterday full day sales',
    timestamp: yesterdayISO,
    source: 'manual',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_11',
    userId: 'usr_ramesh_kirana_001',
    type: 'sale',
    amount: 4200,
    description: 'Two days ago grocery sales',
    timestamp: twoDaysAgoISO,
    source: 'manual',
    confirmationStatus: 'confirmed'
  },
  {
    id: 'tx_ram_12',
    userId: 'usr_ramesh_kirana_001',
    type: 'sale',
    amount: 3500,
    description: 'Three days ago grocery sales',
    timestamp: threeDaysAgoISO,
    source: 'manual',
    confirmationStatus: 'confirmed'
  }
];

// Seed Products for Ramesh Kirana
const SEED_PRODUCTS_RAMESH: Product[] = [
  {
    id: 'prod_01',
    userId: 'usr_ramesh_kirana_001',
    name: 'Fortune Sunlite Sunflower Oil',
    quantity: 14,
    unit: 'liter',
    purchasePrice: 130,
    sellingPrice: 155,
    lowStockThreshold: 10
  },
  {
    id: 'prod_02',
    userId: 'usr_ramesh_kirana_001',
    name: 'India Gate Basmati Rice',
    quantity: 6,
    unit: 'kg',
    purchasePrice: 85,
    sellingPrice: 110,
    lowStockThreshold: 15 // Low stock alert!
  },
  {
    id: 'prod_03',
    userId: 'usr_ramesh_kirana_001',
    name: 'Tata Salt Iodized',
    quantity: 28,
    unit: 'packet',
    purchasePrice: 22,
    sellingPrice: 28,
    lowStockThreshold: 10
  },
  {
    id: 'prod_04',
    userId: 'usr_ramesh_kirana_001',
    name: 'Aashirvaad Shudh Chakki Atta (10kg)',
    quantity: 4,
    unit: 'packet',
    purchasePrice: 380,
    sellingPrice: 435,
    lowStockThreshold: 8 // Low stock alert!
  },
  {
    id: 'prod_05',
    userId: 'usr_ramesh_kirana_001',
    name: 'Sugar Madhur Pure & Hygienic',
    quantity: 35,
    unit: 'kg',
    purchasePrice: 38,
    sellingPrice: 46,
    lowStockThreshold: 15
  }
];

class StorageService {
  constructor() {
    this.initSeeds();
  }

  private initSeeds() {
    try {
      const existingUsers = localStorage.getItem(STORAGE_KEYS.USERS);
      if (!existingUsers) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
        localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify([...SEED_CUSTOMERS_RAMESH, ...SEED_CUSTOMERS_POOJA]));
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(SEED_TRANSACTIONS_RAMESH));
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(SEED_PRODUCTS_RAMESH));
        // Default login as Ramesh Sharma for instant seamless testing
        localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, SEED_USERS[0].id);
      }
    } catch (e) {
      console.error('Failed to init seeds in localStorage', e);
    }
  }

  // User Accounts
  getUsers(): User[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      return data ? JSON.parse(data) : SEED_USERS;
    } catch {
      return SEED_USERS;
    }
  }

  saveUser(newUser: User): void {
    const users = this.getUsers();
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  updateUser(updatedUser: User): void {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === updatedUser.id);
    if (idx !== -1) {
      users[idx] = updatedUser;
    } else {
      users.push(updatedUser);
    }
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  getUserByUsername(username: string): User | undefined {
    const users = this.getUsers();
    return users.find(u => u.username.toLowerCase().trim() === username.toLowerCase().trim());
  }

  getActiveUser(): User | null {
    try {
      const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID);
      if (!activeId) return null;
      const users = this.getUsers();
      return users.find(u => u.id === activeId) || null;
    } catch {
      return null;
    }
  }

  setActiveUser(userId: string | null): void {
    if (userId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, userId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER_ID);
    }
  }

  // Transactions (User isolated)
  getTransactions(userId: string): Transaction[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      const all: Transaction[] = data ? JSON.parse(data) : [];
      return all
        .filter(t => t.userId === userId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch {
      return [];
    }
  }

  addTransaction(tx: Omit<Transaction, 'id'>): Transaction {
    const fullTx: Transaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`
    };
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      const all: Transaction[] = data ? JSON.parse(data) : [];
      all.push(fullTx);
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(all));
    } catch (e) {
      console.error('Failed to save transaction', e);
    }
    return fullTx;
  }

  updateTransaction(tx: Transaction): void {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      const all: Transaction[] = data ? JSON.parse(data) : [];
      const index = all.findIndex(t => t.id === tx.id);
      if (index !== -1) {
        all[index] = tx;
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(all));
      }
    } catch (e) {
      console.error('Failed to update transaction', e);
    }
  }

  deleteTransaction(id: string, userId: string): void {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      const all: Transaction[] = data ? JSON.parse(data) : [];
      const filtered = all.filter(t => !(t.id === id && t.userId === userId));
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(filtered));
    } catch (e) {
      console.error('Failed to delete transaction', e);
    }
  }

  // Customers (User isolated)
  getCustomers(userId: string): Customer[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      const all: Customer[] = data ? JSON.parse(data) : [];
      return all.filter(c => c.userId === userId);
    } catch {
      return [];
    }
  }

  addCustomer(cust: Omit<Customer, 'id' | 'createdAt'>): Customer {
    const fullCust: Customer = {
      ...cust,
      id: `cust_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      createdAt: new Date().toISOString()
    };
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      const all: Customer[] = data ? JSON.parse(data) : [];
      all.push(fullCust);
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(all));
    } catch (e) {
      console.error('Failed to save customer', e);
    }
    return fullCust;
  }

  getOrCreateCustomerByName(userId: string, name: string): Customer {
    const customers = this.getCustomers(userId);
    const existing = customers.find(c => c.name.toLowerCase().trim() === name.toLowerCase().trim());
    if (existing) return existing;
    return this.addCustomer({
      userId,
      name: name.trim(),
      notes: 'Added via voice note'
    });
  }

  updateCustomer(cust: Customer): void {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      const all: Customer[] = data ? JSON.parse(data) : [];
      const index = all.findIndex(c => c.id === cust.id);
      if (index !== -1) {
        all[index] = cust;
        localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(all));
      }
    } catch (e) {
      console.error('Failed to update customer', e);
    }
  }

  deleteCustomer(id: string, userId: string): void {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
      const all: Customer[] = data ? JSON.parse(data) : [];
      const filtered = all.filter(c => !(c.id === id && c.userId === userId));
      localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(filtered));
    } catch (e) {
      console.error('Failed to delete customer', e);
    }
  }

  // Customer Ledger Summaries (Credit Given vs Repayment calculation)
  getCustomerSummaries(userId: string): CustomerLedgerSummary[] {
    const customers = this.getCustomers(userId);
    const transactions = this.getTransactions(userId);

    return customers.map(cust => {
      const custTx = transactions.filter(t => 
        (t.customerId && t.customerId === cust.id) ||
        (t.customerName && t.customerName.toLowerCase().trim() === cust.name.toLowerCase().trim())
      );

      let totalCredit = 0;
      let totalPaid = 0;
      let lastTxDate: string | undefined = undefined;

      custTx.forEach(t => {
        if (!lastTxDate || new Date(t.timestamp) > new Date(lastTxDate)) {
          lastTxDate = t.timestamp;
        }
        if (t.type === 'credit_given') {
          totalCredit += t.amount;
        } else if (t.type === 'payment_received') {
          totalPaid += t.amount;
        }
      });

      return {
        customer: cust,
        totalCredit,
        totalPaid,
        pendingBalance: Math.max(0, totalCredit - totalPaid),
        lastTransactionDate: lastTxDate
      };
    }).sort((a, b) => b.pendingBalance - a.pendingBalance);
  }

  // Products / Inventory (User isolated)
  getProducts(userId: string): Product[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      const all: Product[] = data ? JSON.parse(data) : [];
      return all.filter(p => p.userId === userId);
    } catch {
      return [];
    }
  }

  addProduct(product: Omit<Product, 'id'>): Product {
    const fullProd: Product = {
      ...product,
      id: `prod_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`
    };
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      const all: Product[] = data ? JSON.parse(data) : [];
      all.push(fullProd);
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(all));
    } catch (e) {
      console.error('Failed to add product', e);
    }
    return fullProd;
  }

  updateProduct(product: Product): void {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      const all: Product[] = data ? JSON.parse(data) : [];
      const index = all.findIndex(p => p.id === product.id);
      if (index !== -1) {
        all[index] = product;
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(all));
      }
    } catch (e) {
      console.error('Failed to update product', e);
    }
  }

  deleteProduct(id: string, userId: string): void {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      const all: Product[] = data ? JSON.parse(data) : [];
      const filtered = all.filter(p => !(p.id === id && p.userId === userId));
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
    } catch (e) {
      console.error('Failed to delete product', e);
    }
  }

  // Application Settings
  getSettings(userId: string): ApplicationSettings {
    const defaultSettings: ApplicationSettings = {
      voiceResponseEnabled: true,
      soundEffectsEnabled: true,
      currency: 'INR',
      demoMode: true
    };
    try {
      const data = localStorage.getItem(`${STORAGE_KEYS.SETTINGS}_${userId}`);
      return data ? { ...defaultSettings, ...JSON.parse(data) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  }

  saveSettings(userId: string, settings: ApplicationSettings): void {
    localStorage.setItem(`${STORAGE_KEYS.SETTINGS}_${userId}`, JSON.stringify(settings));
  }

  // Reset Demo Data
  resetDemoData(): void {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.CUSTOMERS);
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_USER_ID);
    this.initSeeds();
  }

  // Export Transactions to CSV
  exportTransactionsCsv(userId: string): string {
    const transactions = this.getTransactions(userId);
    const headers = ['ID', 'Date & Time', 'Type', 'Amount (INR)', 'Customer', 'Description', 'Source'];
    const rows = transactions.map(t => [
      t.id,
      new Date(t.timestamp).toLocaleString('en-IN'),
      t.type,
      t.amount,
      `"${(t.customerName || '').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.source
    ]);
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }
}

export const storageService = new StorageService();
