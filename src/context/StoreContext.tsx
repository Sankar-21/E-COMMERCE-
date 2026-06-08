import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocFromServer,
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where,
  orderBy,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { 
  UserRole, 
  UserProfile, 
  Product, 
  Order, 
  OrderStatus, 
  CartItem, 
  OrderItem 
} from '../types';

interface StoreContextType {
  // Auth state
  user: FirebaseUser | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loadingAuth: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;

  // Products catalog
  products: Product[];
  loadingProducts: boolean;
  createProduct: (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateProduct: (id: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  seedDefaultCatalog: () => Promise<void>;

  // Cart state
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;

  // Orders
  allOrders: Order[]; // For admin
  userOrders: Order[]; // For customers
  loadingOrders: boolean;
  placeOrder: (customerName: string, customerEmail: string) => Promise<string>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  cancelUserOrder: (orderId: string) => Promise<void>;

  // Connection validation
  connectionStatus: 'checking' | 'connected' | 'error';
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('ecom_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'error'>('checking');

  // Save cart to local storage
  useEffect(() => {
    localStorage.setItem('ecom_cart', JSON.stringify(cart));
  }, [cart]);

  // Validate Firestore Connection
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        setConnectionStatus('connected');
      } catch (error: any) {
        // If it's a permission error, that actually means we DID connect successfully to the database!
        // We just don't have read access to test/connection, which is correct because of our rules!
        if (error?.code === 'permission-denied' || error?.message?.includes('Missing or insufficient permissions')) {
          setConnectionStatus('connected');
        } else {
          console.error("Firestore connectivity warning:", error);
          setConnectionStatus('error');
        }
      }
    }
    testConnection();
  }, []);

  // Listen to Auth State and synchronize user profiles
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        try {
          // Listen real-time to user profile changes
          const unsubProfile = onSnapshot(userRef, async (profileSnap) => {
            if (profileSnap.exists()) {
              setProfile({ id: profileSnap.id, ...profileSnap.data() } as UserProfile);
            } else {
              // Auto-bootstrap profile
              // If user is sankarmass387@gmail.com, make them Admin. Otherwise standard Customer
              const email = firebaseUser.email || '';
              const isDefaultAdmin = email.toLowerCase() === 'sankarmass387@gmail.com';
              const role = isDefaultAdmin ? UserRole.ADMIN : UserRole.CUSTOMER;
              
              const newProfile: Omit<UserProfile, 'id'> = {
                email,
                name: firebaseUser.displayName || email.split('@')[0],
                role,
                createdAt: Timestamp.now()
              };

              // Write initial user profile safely
              try {
                await setDoc(userRef, newProfile);
                setProfile({ id: firebaseUser.uid, ...newProfile } as UserProfile);
              } catch (writeErr) {
                handleFirestoreError(writeErr, OperationType.CREATE, `users/${firebaseUser.uid}`);
              }
            }
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
          });

          return () => unsubProfile();
        } catch (err) {
          console.error("Profile synchronization failure:", err);
        }
      } else {
        setProfile(null);
      }
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  // Sync Products in Realtime
  useEffect(() => {
    const productsRef = collection(db, 'products');
    const q = query(productsRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: Product[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          name: data.name,
          description: data.description,
          price: Number(data.price),
          stock: Number(data.stock),
          image: data.image,
          category: data.category,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt
        });
      });
      // Sort products by creation timestamp (newest first)
      items.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });
      setProducts(items);
      setLoadingProducts(false);
    }, (error) => {
      console.warn("Product listener warning (perhaps guest access rules):", error.message);
      // Fail gracefully: guests may face snapshot issues if guest read rules differ, but our rule is allow read: if true!
      setLoadingProducts(false);
    });

    return () => unsubscribe();
  }, []);

  // Auto-seed empty catalog for Administrator
  useEffect(() => {
    if (profile?.role === UserRole.ADMIN && !loadingProducts && products.length === 0) {
      console.log('Detected logged-in administrator with empty catalog. Initiating database seed...');
      seedDefaultCatalog();
    }
  }, [profile, loadingProducts, products.length]);

  // Listen to Customer or Admin orders in real-time
  useEffect(() => {
    if (!user) {
      setAllOrders([]);
      setUserOrders([]);
      setLoadingOrders(false);
      return;
    }

    setLoadingOrders(true);
    const ordersRef = collection(db, 'orders');

    // Subscribe to customer-specific orders
    const qUser = query(ordersRef, where('userId', '==', user.uid));
    const unsubUserOrders = onSnapshot(qUser, (snapshot) => {
      const items: Order[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ id: docSnap.id, ...docSnap.data() } as Order);
      });
      items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setUserOrders(items);
      setLoadingOrders(false);
    }, (error) => {
      console.error("Failed to load user orders:", error);
    });

    // Subscribe to all orders ONLY if role is Admin
    let unsubAllOrders = () => {};
    if (profile?.role === UserRole.ADMIN) {
      const qAll = query(ordersRef);
      unsubAllOrders = onSnapshot(qAll, (snapshot) => {
        const items: Order[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setAllOrders(items);
      }, (error) => {
        console.warn("Unauthorized to view all orders (yet):", error.message);
      });
    }

    return () => {
      unsubUserOrders();
      unsubAllOrders();
    };
  }, [user, profile]);

  // Auth Operations
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  // Product CRUD (Admin permissions required)
  const createProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const docId = 'prod_' + Math.random().toString(36).substring(2, 11);
    const docRef = doc(db, 'products', docId);
    const timestamp = Timestamp.now();
    const payload = {
      ...productData,
      createdAt: timestamp,
      updatedAt: timestamp
    };

    try {
      await setDoc(docRef, payload);
      return docId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `products/${docId}`);
      return '';
    }
  };

  const updateProduct = async (id: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>) => {
    const docRef = doc(db, 'products', id);
    const payload = {
      ...productData,
      updatedAt: Timestamp.now()
    };
    try {
      await updateDoc(docRef, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${id}`);
    }
  };

  const deleteProduct = async (id: string) => {
    const docRef = doc(db, 'products', id);
    try {
      await deleteDoc(docRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  // Pre-seed some default catalog items for instant experience
  const seedDefaultCatalog = async () => {
    const existingNames = products.map(p => p.name.toLowerCase());

    const defaults = [
      {
        name: "AeroANC Headphones",
        description: "Zero-compromise wireless active noise cancellation headset. High fidelity 40mm transducers and breathable memory foam cups deliver flawless auditory isolation.",
        price: 249.99,
        stock: 12,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
        category: "Audio"
      },
      {
        name: "Grid-60 Mechanical Keyboard",
        description: "Tactile engineering built on cherry MX brown keys with hot-swappable double-shot PBT keycaps. Encased inside a pristine space-gray milled aluminum frame.",
        price: 189.50,
        stock: 8,
        image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=600&q=80",
        category: "Workstation"
      },
      {
        name: "Siphon Brewing Station",
        description: "An elegant vacuum pressure siphon coffee maker. Precise glass craft, copper accent columns, and a highly stable spirit burner create the ultimate bespoke morning cup.",
        price: 135.00,
        stock: 5,
        image: "https://images.unsplash.com/photo-1517256064527-09c53b2d0bc6?auto=format&fit=crop&w=600&q=80",
        category: "Lifestyle"
      },
      {
        name: "Chronos Chronograph Wearable",
        description: "Full smart monitoring, heart sleep health telemetry, and 7-day battery packed under a custom titanium ring bezel with high-contrast customizable dial designs.",
        price: 299.00,
        stock: 6,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
        category: "Wearables"
      },
      {
        name: "Tether Leather Rucksack",
        description: "Premium full-grain rugged cowhide back-saddle. Rain-shield waxed linings, solid brass buckles, and individual cushioned pockets protecting up to a 16\" tech notebook.",
        price: 165.00,
        stock: 15,
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
        category: "Bags"
      },
      {
        name: "Zenolith Wireless Charger",
        description: "A solid block of raw basalt stone embedded with high-speed magnetic charging coils, milled by hand. Raw, organic texture brings nature to the clean workspace.",
        price: 145.00,
        stock: 7,
        image: "https://images.unsplash.com/photo-1622445262465-2481c4574875?auto=format&fit=crop&w=600&q=80",
        category: "Workstation"
      },
      {
        name: "Koma Brass Hourglass",
        description: "A sleek solid-brass mechanical hour-tracking gauge filled with carbonized iron sand beads. A meditative masterpiece measuring physical time through magnetic steel grains.",
        price: 110.00,
        stock: 4,
        image: "https://images.unsplash.com/photo-1543157148-f68f214f1129?auto=format&fit=crop&w=600&q=80",
        category: "Lifestyle"
      },
      {
        name: "Iris Brass Desk Lamp",
        description: "A cantilever architectural task lamp utilizing warm high-CRI LEDs, solid marble counter-weights, and hand-rubbed brass rods for a perfect timeless angle.",
        price: 320.00,
        stock: 3,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
        category: "Workstation"
      },
      {
        name: "Vapor Copper Humidifier",
        description: "An ultrasonic cold-mist humidifier encased in gorgeous heavy brushed copper. Complete with ambient warm glow filaments and water level safety triggers.",
        price: 195.00,
        stock: 9,
        image: "https://images.unsplash.com/photo-1519183071298-a2962feb14f4?auto=format&fit=crop&w=600&q=80",
        category: "Lifestyle"
      },
      {
        name: "Nocturne Felt Desk Mat",
        description: "Heavy-weight double-faced genuine merino wool-felt desk mat with finished hand-stitched borders. Extremely tactile surface optimizing mouse traction and wrist comfort.",
        price: 75.00,
        stock: 14,
        image: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?auto=format&fit=crop&w=600&q=80",
        category: "Workstation"
      }
    ];

    const missingDefaults = defaults.filter(item => !existingNames.includes(item.name.toLowerCase()));
    if (missingDefaults.length === 0) return;

    try {
      const batch = writeBatch(db);
      missingDefaults.forEach((item) => {
        const id = 'prod_' + Math.random().toString(36).substring(2, 11);
        const ref = doc(db, 'products', id);
        batch.set(ref, {
          ...item,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        });
      });
      await batch.commit();
    } catch (err) {
      console.error("Error seeding default catalog:", err);
    }
  };

  // Cart Operations
  const addToCart = (product: Product, quantity: number = 1) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.product.id === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + quantity;
        // Clip to stock or maximum 10 items
        updated[existingIdx].quantity = Math.min(newQty, product.stock, 10);
        return updated;
      } else {
        return [...prev, { product, quantity: Math.min(quantity, product.stock, 10) }];
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(quantity, item.product.stock, 10) }
          : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  // Orders Management
  const placeOrder = async (customerName: string, customerEmail: string) => {
    if (!user) throw new Error('You must be signed in to place an order.');
    if (cart.length === 0) throw new Error('Your cart is empty.');

    const orderId = 'ord_' + Math.random().toString(36).substring(2, 11);
    const orderRef = doc(db, 'orders', orderId);

    const orderItems: OrderItem[] = cart.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.image
    }));

    const newOrder: Omit<Order, 'id'> = {
      userId: user.uid,
      customerEmail,
      customerName,
      items: orderItems,
      total: Number(cartTotal.toFixed(2)),
      status: OrderStatus.PENDING,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };

    // Use a Firestore Batch to record the order AND decrement stock
    const batch = writeBatch(db);
    batch.set(orderRef, newOrder);

    // Update remaining stock on products
    try {
      for (const item of cart) {
        const prodRef = doc(db, 'products', item.product.id);
        const currentStock = item.product.stock;
        const remainingStock = Math.max(0, currentStock - item.quantity);
        batch.update(prodRef, { stock: remainingStock, updatedAt: Timestamp.now() });
      }

      await batch.commit();
      clearCart();
      return orderId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
      return '';
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const orderRef = doc(db, 'orders', orderId);
    try {
      await updateDoc(orderRef, {
        status,
        updatedAt: Timestamp.now()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const cancelUserOrder = async (orderId: string) => {
    const orderRef = doc(db, 'orders', orderId);
    try {
      // Look up current order state first to log and revert inventory safely
      const snap = await getDoc(orderRef);
      if (!snap.exists()) return;
      const orderData = snap.data() as Order;

      // Customer can cancel. Let's do a batch to cancel and restock items!
      const batch = writeBatch(db);
      batch.update(orderRef, {
        status: OrderStatus.CANCELLED,
        updatedAt: Timestamp.now()
      });

      // Restore stock for cancelled order items
      for (const item of orderData.items) {
        const prodRef = doc(db, 'products', item.productId);
        const prodSnap = await getDoc(prodRef);
        if (prodSnap.exists()) {
          const currentStock = prodSnap.data().stock || 0;
          batch.update(prodRef, {
            stock: currentStock + item.quantity,
            updatedAt: Timestamp.now()
          });
        }
      }

      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  return (
    <StoreContext.Provider value={{
      user,
      profile,
      isAdmin: profile?.role === UserRole.ADMIN,
      loadingAuth,
      loginWithGoogle,
      logout,
      products,
      loadingProducts,
      createProduct,
      updateProduct,
      deleteProduct,
      seedDefaultCatalog,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      cartTotal,
      cartCount,
      allOrders,
      userOrders,
      loadingOrders,
      placeOrder,
      updateOrderStatus,
      cancelUserOrder,
      connectionStatus
    }}>
      {children}
    </StoreContext.Provider>
  );
};
