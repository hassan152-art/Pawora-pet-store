import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  DollarSign,
  ExternalLink,
  LogOut,
  Mail,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShoppingCart,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type {
  AdminStats,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  PayStatus,
  PetCategory,
  Product,
  ProductArtKey,
  PublicUser,
  StoreSettings,
  SubCategory,
} from '../types/store';
import { resolveProductPhoto } from '../utils/productImages';
import { formatMoney } from '../utils/currency';
import { formatPrice, isValidImageUrl } from '../utils/storeLogic';
import { ART_KEY_OPTIONS, PawMark, ProductArt } from './ProductArt';
import { OrderReview } from './OrderReview';

interface AdminDashboardProps {
  user: PublicUser | null;
  onUserChange: (user: PublicUser | null) => void;
  onExit: () => void;
  onDataChanged: () => void;
  onNotify: (msg: string) => void;
}

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'settings' | 'subscribers';

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const PAY_STATUSES: PayStatus[] = ['Unpaid', 'Paid', 'Rejected'];

const STATUS_STYLE: Record<OrderStatus, { pill: string; bar: string }> = {
  Pending: { pill: 'bg-[#FFF3DC] text-[#B47209]', bar: 'bg-[#F0A824]' },
  Confirmed: { pill: 'bg-[#E8F1FD] text-[#245DA8]', bar: 'bg-[#3B82F6]' },
  Shipped: { pill: 'bg-[#F2ECF8] text-[#4C2A6E]', bar: 'bg-[#7856A6]' },
  Delivered: { pill: 'bg-[#E7F6EF] text-[#2E8B64]', bar: 'bg-[#2E8B64]' },
  Cancelled: { pill: 'bg-[#FCE6EC] text-[#B83B5E]', bar: 'bg-[#E86F8F]' },
};

const fullAddress = (o: Order) =>
  [o.address, o.area, o.city, o.state, o.postalCode, o.country].filter(Boolean).join(', ');

export function AdminDashboard({
  user,
  onUserChange,
  onExit,
  onDataChanged,
  onNotify,
}: AdminDashboardProps) {
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [refreshing, setRefreshing] = useState(false);

  // Filters inside tabs
  const [productQuery, setProductQuery] = useState('');
  const [productPetFilter, setProductPetFilter] = useState<'all' | PetCategory>('all');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [copiedEmails, setCopiedEmails] = useState(false);

  // Auth / bootstrap form
  const [authName, setAuthName] = useState('Store Owner');
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Dashboard data
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<PublicUser[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    bank: '',
    jazz: '',
    easy: '',
    freeDeliveryThreshold: 50,
    deliveryFee: 4.99,
  });

  // Product editor modal
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    api
      .getAdminBootstrapStatus()
      .then((res) => setNeedsSetup(res.needsSetup))
      .catch(() => setNeedsSetup(false));
  }, []);

  useEffect(() => {
    if (!editing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editing]);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const [s, p, o, u, n, st] = await Promise.all([
        api.getAdminStats(),
        api.getAdminProducts(),
        api.getAdminOrders(),
        api.getAdminUsers(),
        api.getAdminNewsletter(),
        api.getAdminSettings(),
      ]);
      setStats(s);
      setProducts(p);
      setOrders(o);
      setCustomers(u);
      setSubscribers(n);
      setSettings(st);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not load admin data.');
    } finally {
      setRefreshing(false);
    }
  }, [onNotify]);

  useEffect(() => {
    if (isAdmin) {
      void loadAll();
    }
  }, [isAdmin, loadAll]);

  useEffect(() => {
    if (!isAdmin || tab !== 'orders') return;
    const timer = window.setInterval(() => {
      api.getAdminOrders().then(setOrders, () => {});
    }, 20000);
    return () => window.clearInterval(timer);
  }, [isAdmin, tab]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (productPetFilter !== 'all' && p.category !== productPetFilter) return false;
      if (q && !`${p.name} ${p.tag} ${p.sub} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, productQuery, productPetFilter]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.active && p.stock <= 10).slice(0, 5),
    [products]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      Pending: 0,
      Confirmed: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    for (const o of orders) {
      counts[o.status] = (counts[o.status] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const openNewProduct = () =>
    setEditing({
      name: '',
      category: 'cat',
      sub: 'food',
      tag: 'Featured',
      artKey: 'salmon-bag',
      image: '',
      price: 14.99,
      stock: 25,
      active: 1,
      description: '',
      weight: '',
    });

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const created = await api.bootstrapAdmin({
        name: authName.trim(),
        email: authEmail.trim(),
        password: authPass,
      });
      setNeedsSetup(false);
      setAuthPass('');
      onUserChange(created);
      onNotify('Admin account created. Welcome to Pawora Admin!');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const signedIn = await api.login({ email: authEmail.trim(), password: authPass });
      if (signedIn.role !== 'admin') {
        setAuthError('This account does not have administrator access.');
        return;
      }
      setAuthPass('');
      onUserChange(signedIn);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaveLoading(true);
    try {
      await api.saveAdminProduct({
        id: editing.id,
        name: editing.name || '',
        category: (editing.category || 'cat') as PetCategory,
        sub: (editing.sub || 'food') as SubCategory,
        tag: editing.tag || 'Featured',
        artKey: (editing.artKey || 'default-paw') as ProductArtKey,
        image: editing.image || '',
        price: Number(editing.price || 0),
        stock: Number(editing.stock || 0),
        weight: editing.weight || '',
        description: editing.description || '',
        active: editing.active === 0 ? 0 : 1,
      });
      setEditing(null);
      await loadAll();
      onDataChanged();
      onNotify('Product saved.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await api.deleteAdminProduct(id);
      setConfirmDeleteId(null);
      await loadAll();
      onDataChanged();
      onNotify('Product removed.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not delete product.');
    }
  };

  const handleOrderPatch = async (
    id: number,
    patch: { status?: OrderStatus; pay_status?: PayStatus }
  ) => {
    try {
      await api.updateAdminOrder(id, patch);
      await loadAll();
      onNotify(`Order #${id} updated.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      const updated = await api.saveAdminSettings(settings);
      setSettings(updated);
      onDataChanged();
      onNotify('Store settings updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not save settings.');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCopySubscribers = async () => {
    const text = subscribers.map((s) => s.email).join(', ');
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedEmails(true);
      onNotify('Copied all subscriber emails!');
      window.setTimeout(() => setCopiedEmails(false), 1800);
    } catch {
      onNotify('Could not access clipboard.');
    }
  };

  const handleLogout = async () => {
    await api.logout();
    onUserChange(null);
    onExit();
  };

  // Sign-in / First-run setup view
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#FDF4EE] via-[#FDF9F5] to-[#F1E8F8] px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.38 }}
          className="w-full max-w-md rounded-[28px] border border-[#EDE2DA] bg-white p-6 shadow-xl sm:p-8"
        >
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4C2A6E] hover:text-[#371C53]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to store
          </button>

          <div className="mt-5 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4C2A6E] text-white shadow-sm">
              <Shield className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold leading-tight text-[#211528]">
                {needsSetup ? 'Set Up Admin Access' : 'Pawora Admin'}
              </h1>
              <p className="text-xs text-[#6B5A76]">
                {needsSetup
                  ? 'First-run owner setup — locked after creation'
                  : 'Manage products, orders, customers & settings'}
              </p>
            </div>
          </div>

          {needsSetup === null ? (
            <div className="mt-8 h-32 animate-pulse rounded-2xl bg-[#F2ECF8]" />
          ) : needsSetup ? (
            <form onSubmit={handleBootstrap} className="mt-6 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">Owner Name</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3.5 text-sm focus:border-[#4C2A6E] focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">Admin Email</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="owner@pawora.com"
                  className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3.5 text-sm focus:border-[#4C2A6E] focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                  Choose Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={authPass}
                  onChange={(e) => setAuthPass(e.target.value)}
                  placeholder="Strong private password"
                  className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3.5 text-sm focus:border-[#4C2A6E] focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                />
              </div>
              {authError && (
                <p className="rounded-xl bg-[#FCE6EC] px-3.5 py-2.5 text-xs font-semibold text-[#B83B5E]">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="cta-shine h-12 w-full rounded-full bg-[#4C2A6E] text-sm font-bold text-white transition hover:bg-[#371C53] disabled:opacity-60"
              >
                {authLoading ? 'Creating...' : 'Create Admin Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin} className="mt-6 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">Admin Email</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@pawora.com"
                  className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3.5 text-sm focus:border-[#4C2A6E] focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">Password</label>
                <input
                  type="password"
                  required
                  value={authPass}
                  onChange={(e) => setAuthPass(e.target.value)}
                  placeholder="Your password"
                  className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3.5 text-sm focus:border-[#4C2A6E] focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                />
              </div>
              {authError && (
                <p className="rounded-xl bg-[#FCE6EC] px-3.5 py-2.5 text-xs font-semibold text-[#B83B5E]">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="cta-shine h-12 w-full rounded-full bg-[#4C2A6E] text-sm font-bold text-white transition hover:bg-[#371C53] disabled:opacity-60"
              >
                {authLoading ? 'Signing in...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Package; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'products', label: 'Products', icon: Package, badge: products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, badge: stats?.pending || undefined },
    { id: 'customers', label: 'Customers', icon: Users, badge: customers.length || undefined },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'subscribers', label: 'Subscribers', icon: Mail, badge: subscribers.length || undefined },
  ];

  const renderThumb = (p: Product) => {
    const src = resolveProductPhoto(p.image, p.artKey);
    return src && isValidImageUrl(src) ? (
      <img src={src} alt={p.name} className="h-full w-full object-cover" />
    ) : (
      <ProductArt artKey={p.artKey} className="h-full w-full p-1" />
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F1F8] pb-12">
      {/* Sticky mobile-friendly top bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7DCE9] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4C2A6E] to-[#371C53] text-white shadow-sm">
              <PawMark className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold leading-none text-[#211528] sm:text-xl">
                Pawora Admin
              </h1>
              <p className="mt-0.5 truncate text-[11px] text-[#6B5A76] sm:text-xs">{user.email}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              aria-label="Refresh data"
              title="Refresh data"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2D4CB] bg-white text-[#4C2A6E] transition hover:bg-[#F2ECF8]"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E2D4CB] bg-white px-3 text-xs font-bold text-[#211528] transition hover:bg-[#F2ECF8] sm:px-4"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden min-[400px]:inline">Store</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#FCE6EC] px-3 text-xs font-bold text-[#B83B5E] transition hover:bg-[#F6B9C9] sm:px-4"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Single-row horizontally scrollable mobile tabs / desktop pill tabs */}
        <div className="border-t border-[#F0E6F2] bg-white/90">
          <div className="no-scrollbar mx-auto flex max-w-7xl flex-nowrap items-center gap-1 overflow-x-auto px-3 py-2 sm:px-6 lg:px-8">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 font-playful text-xs font-semibold transition sm:gap-2 sm:px-4 sm:text-sm ${
                    active ? 'text-white' : 'text-[#5C5169] hover:bg-[#F2ECF8] hover:text-[#211528]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-tab-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#4C2A6E] shadow-xs"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${
                        active ? 'bg-[#E86F8F] text-white' : 'bg-[#F2ECF8] text-[#4C2A6E]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
        <AnimatePresence mode="wait">
          {/* OVERVIEW */}
          {tab === 'overview' && stats && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="space-y-5 sm:space-y-6"
            >
              {/* Welcome & Quick Actions Banner */}
              <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#4C2A6E] via-[#40215F] to-[#2B1342] p-5 text-white shadow-lg sm:rounded-[30px] sm:p-7">
                <PawMark className="pointer-events-none absolute -right-6 -bottom-6 h-36 w-36 text-white/10" />
                <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <p className="font-playful text-xs font-semibold uppercase tracking-[0.16em] text-[#F6C453]">
                      Store Control Center
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                      Welcome back, {user.name.split(' ')[0]}!
                    </h2>
                    <p className="mt-1 text-xs text-[#E7DCF2] sm:text-sm">
                      {stats.pending > 0
                        ? `You have ${stats.pending} pending ${stats.pending === 1 ? 'order' : 'orders'} waiting for confirmation.`
                        : 'All orders are caught up — great work!'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('products');
                        openNewProduct();
                      }}
                      className="cta-shine inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#E86F8F] px-4 text-xs font-bold text-white transition hover:bg-[#C94D71] sm:flex-none sm:text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      Add Product
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white/14 px-4 text-xs font-bold text-white ring-1 ring-white/20 transition hover:bg-white/22 sm:flex-none sm:text-sm"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Orders
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('settings')}
                      className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white/14 px-4 text-xs font-bold text-white ring-1 ring-white/20 transition hover:bg-white/22 sm:text-sm"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </button>
                  </div>
                </div>
              </div>

              {/* 4 Colored KPI Cards */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {[
                  {
                    label: 'Total Orders',
                    value: String(stats.orders),
                    sub: `${stats.pending} pending`,
                    icon: ShoppingCart,
                    iconCls: 'bg-[#F2ECF8] text-[#4C2A6E]',
                    onClick: () => setTab('orders'),
                  },
                  {
                    label: 'Paid Revenue',
                    value: formatPrice(stats.revenue),
                    sub: `Vol ${formatPrice(stats.totalVolume)}`,
                    icon: DollarSign,
                    iconCls: 'bg-[#E7F6EF] text-[#2E8B64]',
                    onClick: () => setTab('orders'),
                  },
                  {
                    label: 'Products',
                    value: String(stats.products),
                    sub: `${stats.lowStock} low stock`,
                    icon: Package,
                    iconCls: 'bg-[#FCE6EC] text-[#C94D71]',
                    onClick: () => setTab('products'),
                  },
                  {
                    label: 'Customers',
                    value: String(stats.users),
                    sub: `${stats.subscribers} newsletter`,
                    icon: Users,
                    iconCls: 'bg-[#FFF3DC] text-[#B47209]',
                    onClick: () => setTab('customers'),
                  },
                ].map((kpi, idx) => {
                  const Icon = kpi.icon;
                  return (
                    <motion.button
                      key={kpi.label}
                      type="button"
                      onClick={kpi.onClick}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04, duration: 0.3 }}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex flex-col rounded-[22px] border border-[#EDE2DA] bg-white p-4 text-left shadow-xs transition-shadow hover:shadow-md sm:rounded-[24px] sm:p-5"
                    >
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${kpi.iconCls}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="mt-3 font-playful text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B5A76] sm:text-xs">
                        {kpi.label}
                      </p>
                      <p className="mt-1 truncate font-display text-2xl font-bold text-[#211528] tabular-nums sm:text-3xl">
                        {kpi.value}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#8C7F9C] tabular-nums sm:text-xs">
                        {kpi.sub}
                      </p>
                    </motion.button>
                  );
                })}
              </div>

              {/* Order Status Breakdown + Low Stock Watch */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 sm:gap-5">
                <div className="rounded-[24px] border border-[#EDE2DA] bg-white p-5 lg:col-span-7">
                  <h3 className="font-display text-lg font-bold text-[#211528] sm:text-xl">
                    Order Status Breakdown
                  </h3>
                  <p className="text-xs text-[#6B5A76]">Live distribution across all orders</p>
                  <div className="mt-4 space-y-3">
                    {ORDER_STATUSES.map((status) => {
                      const count = statusCounts[status];
                      const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
                      return (
                        <div key={status}>
                          <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                            <span className="text-[#4F445C]">{status}</span>
                            <span className="text-[#211528] tabular-nums">
                              {count} <span className="text-[#8C7F9C]">({pct}%)</span>
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-[#F3ECF6]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.55 }}
                              className={`h-full rounded-full ${STATUS_STYLE[status].bar}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[24px] border border-[#EDE2DA] bg-white p-5 lg:col-span-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#211528] sm:text-xl">
                      <AlertTriangle className="h-5 w-5 text-[#D99116]" />
                      Low Stock Alert
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTab('products')}
                      className="text-xs font-bold text-[#4C2A6E] hover:underline"
                    >
                      Manage
                    </button>
                  </div>
                  {lowStockProducts.length === 0 ? (
                    <div className="mt-5 rounded-2xl bg-[#E7F6EF] p-5 text-center">
                      <Check className="mx-auto h-7 w-7 text-[#2E8B64]" />
                      <p className="mt-1.5 font-playful text-sm font-semibold text-[#211528]">
                        All items well stocked!
                      </p>
                      <p className="text-xs text-[#496356]">Every active product has 10+ units.</p>
                    </div>
                  ) : (
                    <ul className="mt-4 space-y-2.5">
                      {lowStockProducts.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between gap-3 rounded-2xl bg-[#FDF9F5] p-2.5 ring-1 ring-[#EDE2DA]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[#FDF0F3]">
                              {renderThumb(p)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#211528]">{p.name}</p>
                              <p className="text-[11px] font-semibold text-[#B47209] tabular-nums">
                                {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setEditing({ ...p })}
                            className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#4C2A6E] ring-1 ring-[#E2D4CB] hover:bg-[#F2ECF8]"
                          >
                            Restock
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Recent Orders — mobile cards + desktop table */}
              <div className="rounded-[24px] border border-[#EDE2DA] bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#211528] sm:text-xl">
                    Recent Orders
                  </h3>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTab('orders')}
                      className="text-xs font-bold text-[#4C2A6E] hover:underline"
                    >
                      View all ({orders.length})
                    </button>
                  )}
                </div>

                {orders.length === 0 ? (
                  <p className="mt-4 rounded-2xl bg-[#FDF9F5] py-8 text-center text-sm text-[#6B5A76]">
                    No orders placed yet.
                  </p>
                ) : (
                  <>
                    {/* Mobile cards */}
                    <div className="mt-4 space-y-2.5 md:hidden">
                      {orders.slice(0, 6).map((o) => (
                        <div
                          key={o.id}
                          className="rounded-2xl border border-[#EDE2DA] bg-[#FDF9F5] p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-base font-bold text-[#211528] tabular-nums">
                              #{o.id} · {o.name}
                            </p>
                            <p className="font-display text-base font-bold text-[#4C2A6E] tabular-nums">
                              {formatPrice(o.total)}
                            </p>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B5A76]">
                            {o.city} · {o.payment}
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-playful text-[11px] font-semibold ${
                                STATUS_STYLE[o.status].pill
                              }`}
                            >
                              {o.status}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                o.pay_status === 'Paid'
                                  ? 'bg-[#E7F6EF] text-[#2E8B64]'
                                  : 'bg-[#F2ECF8] text-[#5F4F6A]'
                              }`}
                            >
                              {o.pay_status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop table */}
                    <div className="mt-4 hidden overflow-x-auto md:block">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#EDE2DA] text-xs uppercase tracking-wider text-[#7C708B]">
                            <th className="py-2.5">Order</th>
                            <th className="py-2.5">Customer</th>
                            <th className="py-2.5">Payment</th>
                            <th className="py-2.5">Total</th>
                            <th className="py-2.5">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F6EEF2]">
                          {orders.slice(0, 6).map((o) => (
                            <tr key={o.id}>
                              <td className="py-3 font-bold tabular-nums">#{o.id}</td>
                              <td className="py-3">
                                {o.name} <span className="text-xs text-[#7C708B]">· {o.city}</span>
                              </td>
                              <td className="py-3">{o.payment}</td>
                              <td className="py-3 font-bold tabular-nums">{formatPrice(o.total)}</td>
                              <td className="py-3">
                                <span
                                  className={`mr-1.5 rounded-full px-2.5 py-0.5 font-playful text-[11px] font-semibold ${
                                    STATUS_STYLE[o.status].pill
                                  }`}
                                >
                                  {o.status}
                                </span>
                                <span className="text-xs font-semibold text-[#6B5A76]">
                                  {o.pay_status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="rounded-[24px] border border-[#EDE2DA] bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-display text-xl font-bold text-[#211528]">
                  Products <span className="text-[#8C7F9C] tabular-nums">({filteredProducts.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={openNewProduct}
                  className="cta-shine inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#4C2A6E] px-5 text-sm font-bold text-white transition hover:bg-[#371C53] sm:h-10"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              </div>

              {/* Search + Pet Filter */}
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <label className="relative block flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7F9C]" />
                  <input
                    type="search"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder="Search products..."
                    className="h-10 w-full rounded-full border border-[#E2D4CB] bg-[#FDF9F5] pl-10 pr-4 text-sm focus:border-[#4C2A6E] focus:bg-white focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-3 rounded-full bg-[#F2ECF8] p-1 sm:inline-flex">
                  {(['all', 'cat', 'dog'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setProductPetFilter(p)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                        productPetFilter === p
                          ? 'bg-[#4C2A6E] text-white'
                          : 'text-[#5C5169] hover:text-[#211528]'
                      }`}
                    >
                      {p === 'all' ? 'All' : `${p}s`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile card list */}
              <div className="mt-4 space-y-3 md:hidden">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-[#EDE2DA] bg-[#FDF9F5] p-3.5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FDF0F3]">
                        {renderThumb(p)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate font-playful text-sm font-semibold text-[#211528]">
                            {p.name}
                          </p>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              p.active
                                ? 'bg-[#E7F6EF] text-[#2E8B64]'
                                : 'bg-[#FCE6EC] text-[#B83B5E]'
                            }`}
                          >
                            {p.active ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                        <p className="text-xs capitalize text-[#6B5A76]">
                          {p.category} · {p.sub} · {p.tag}
                        </p>
                        <div className="mt-1.5 flex items-center gap-3 text-xs">
                          <span className="font-display text-base font-bold text-[#4C2A6E] tabular-nums">
                            {formatPrice(p.price)}
                          </span>
                          <span
                            className={`font-semibold tabular-nums ${
                              p.stock <= 10 ? 'text-[#B47209]' : 'text-[#5C5169]'
                            }`}
                          >
                            Stock: {p.stock}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#EDE2DA] pt-3">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...p })}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#E2D4CB] bg-white text-xs font-bold text-[#4C2A6E]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      {confirmDeleteId === p.id ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="inline-flex h-9 items-center justify-center rounded-xl bg-[#C2415E] text-xs font-bold text-white"
                        >
                          Confirm Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(p.id)}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#F4CED9] bg-[#FCE6EC] text-xs font-bold text-[#B83B5E]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="mt-5 hidden overflow-x-auto md:block">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EDE2DA] text-xs uppercase tracking-wider text-[#7C708B]">
                      <th className="py-2.5">Item</th>
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5">Price</th>
                      <th className="py-2.5">Stock</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F6EEF2]">
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#FDF0F3]">
                              {renderThumb(p)}
                            </div>
                            <div>
                              <p className="font-bold text-[#211528]">{p.name}</p>
                              <p className="text-xs text-[#7C708B]">{p.tag}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 capitalize text-[#5C5169]">
                          {p.category} · {p.sub}
                        </td>
                        <td className="py-3 font-bold tabular-nums">{formatPrice(p.price)}</td>
                        <td className="py-3 tabular-nums">
                          <span className={p.stock <= 10 ? 'font-bold text-[#B47209]' : ''}>
                            {p.stock}
                          </span>
                        </td>
                        <td className="py-3 text-xs font-bold">
                          {p.active ? (
                            <span className="rounded-full bg-[#E7F6EF] px-2.5 py-1 text-[#2E8B64]">
                              Active
                            </span>
                          ) : (
                            <span className="rounded-full bg-[#FCE6EC] px-2.5 py-1 text-[#B83B5E]">
                              Hidden
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditing({ ...p })}
                              aria-label={`Edit ${p.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2D4CB] text-[#4C2A6E] hover:bg-[#F2ECF8]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            {confirmDeleteId === p.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id)}
                                className="rounded-lg bg-[#C2415E] px-2.5 py-1 text-xs font-bold text-white"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                aria-label={`Delete ${p.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2D4CB] text-[#B83B5E] hover:bg-[#FCE6EC]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="rounded-[24px] border border-[#EDE2DA] bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-display text-xl font-bold text-[#211528]">
                  Orders <span className="text-[#8C7F9C] tabular-nums">({filteredOrders.length})</span>
                </h2>
              </div>

              {/* Scrollable status filter strip */}
              <div className="no-scrollbar -mx-1 mt-3 flex flex-nowrap gap-1.5 overflow-x-auto px-1 pb-1">
                {(['all', ...ORDER_STATUSES] as const).map((st) => {
                  const active = orderFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderFilter(st)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'bg-[#4C2A6E] text-white'
                          : 'bg-[#F2ECF8] text-[#5C5169] hover:text-[#211528]'
                      }`}
                    >
                      {st === 'all' ? `All (${orders.length})` : `${st} (${statusCounts[st]})`}
                    </button>
                  );
                })}
              </div>

              {filteredOrders.length === 0 ? (
                <p className="mt-5 rounded-2xl bg-[#FDF9F5] py-10 text-center text-sm text-[#6B5A76]">
                  No matching orders found.
                </p>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="mt-4 space-y-3 md:hidden">
                    {filteredOrders.map((o) => (
                      <div
                        key={o.id}
                        className="rounded-2xl border border-[#EDE2DA] bg-[#FDF9F5] p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-base font-bold text-[#211528] tabular-nums">
                              Order #{o.id}
                            </p>
                            <p className="text-xs font-semibold text-[#4F445C]">
                              {o.name} · {o.phone}
                            </p>
                          </div>
                          <p className="font-display text-lg font-bold text-[#4C2A6E] tabular-nums">
                            {formatPrice(o.total)}
                          </p>
                        </div>

                        <p className="mt-1.5 text-xs text-[#6B5A76]">
                          {o.email}
                          <br />
                          {fullAddress(o)}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#4C2A6E]">
                          {o.payment} · Customer pays {formatMoney(o.totalLocal, o.currency)}
                        </p>
                        <OrderReview order={o} onDecide={(patch) => handleOrderPatch(o.id, patch)} />

                        <ul className="mt-2.5 space-y-0.5 border-t border-[#EDE2DA] pt-2 text-xs text-[#5C5169]">
                          {o.items.map((it, idx) => (
                            <li key={`${o.id}-m-${idx}`} className="flex justify-between gap-2">
                              <span className="truncate">
                                {it.qty}× {it.name}
                              </span>
                              <span className="shrink-0 tabular-nums">
                                {formatPrice(it.price * it.qty)}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#EDE2DA] pt-3">
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8C7F9C]">
                              Order Status
                            </span>
                            <select
                              value={o.status}
                              onChange={(e) =>
                                handleOrderPatch(o.id, { status: e.target.value as OrderStatus })
                              }
                              className="h-10 w-full rounded-xl border border-[#E2D4CB] bg-white px-2.5 text-xs font-bold"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="block">
                            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[#8C7F9C]">
                              Payment
                            </span>
                            <select
                              value={o.pay_status}
                              onChange={(e) =>
                                handleOrderPatch(o.id, { pay_status: e.target.value as PayStatus })
                              }
                              className="h-10 w-full rounded-xl border border-[#E2D4CB] bg-white px-2.5 text-xs font-bold"
                            >
                              {PAY_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop table */}
                  <div className="mt-4 hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[760px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#EDE2DA] text-xs uppercase tracking-wider text-[#7C708B]">
                          <th className="py-2.5">Order</th>
                          <th className="py-2.5">Customer &amp; Address</th>
                          <th className="py-2.5">Payment</th>
                          <th className="py-2.5">Total</th>
                          <th className="py-2.5">Status</th>
                          <th className="py-2.5">Pay Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EEF2]">
                        {filteredOrders.map((o) => (
                          <tr key={o.id}>
                            <td className="py-3 font-bold tabular-nums">#{o.id}</td>
                            <td className="py-3">
                              <p className="font-semibold text-[#211528]">
                                {o.name} · {o.phone}
                              </p>
                              <p className="text-xs text-[#6B5A76]">{o.email}</p>
                              <p className="text-xs text-[#6B5A76]">{fullAddress(o)}</p>
                            </td>
                            <td className="py-3">
                              <p>{o.payment}</p>
                              <p className="text-xs text-[#4C2A6E] tabular-nums">
                                Pays {formatMoney(o.totalLocal, o.currency)}
                              </p>
                              <OrderReview order={o} onDecide={(patch) => handleOrderPatch(o.id, patch)} />
                            </td>
                            <td className="py-3 font-bold tabular-nums">{formatPrice(o.total)}</td>
                            <td className="py-3">
                              <select
                                value={o.status}
                                onChange={(e) =>
                                  handleOrderPatch(o.id, { status: e.target.value as OrderStatus })
                                }
                                className="h-9 rounded-lg border border-[#E2D4CB] bg-white px-2.5 text-xs font-semibold"
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3">
                              <select
                                value={o.pay_status}
                                onChange={(e) =>
                                  handleOrderPatch(o.id, {
                                    pay_status: e.target.value as PayStatus,
                                  })
                                }
                                className="h-9 rounded-lg border border-[#E2D4CB] bg-white px-2.5 text-xs font-semibold"
                              >
                                {PAY_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* CUSTOMERS */}
          {tab === 'customers' && (
            <motion.div
              key="customers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="rounded-[24px] border border-[#EDE2DA] bg-white p-4 sm:p-5"
            >
              <h2 className="font-display text-xl font-bold text-[#211528]">
                Customers <span className="text-[#8C7F9C] tabular-nums">({customers.length})</span>
              </h2>
              {customers.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-[#FDF9F5] py-10 text-center text-sm text-[#6B5A76]">
                  No customers yet.
                </p>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="mt-4 space-y-2.5 md:hidden">
                    {customers.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-3 rounded-2xl border border-[#EDE2DA] bg-[#FDF9F5] p-3.5"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4C2A6E] font-display text-base font-bold text-[#F6C453]">
                          {c.name.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#211528]">{c.name}</p>
                          <p className="truncate text-xs text-[#6B5A76]">{c.email}</p>
                          <p className="mt-0.5 text-[11px] text-[#8C7F9C] tabular-nums">
                            {c.phone || 'No phone'}
                            {c.created ? ` · Joined ${new Date(c.created).toLocaleDateString()}` : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop table */}
                  <div className="mt-4 hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[540px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#EDE2DA] text-xs uppercase tracking-wider text-[#7C708B]">
                          <th className="py-2.5">Name</th>
                          <th className="py-2.5">Email</th>
                          <th className="py-2.5">Phone</th>
                          <th className="py-2.5">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6EEF2]">
                        {customers.map((c) => (
                          <tr key={c.id}>
                            <td className="py-3 font-semibold text-[#211528]">{c.name}</td>
                            <td className="py-3">{c.email}</td>
                            <td className="py-3 tabular-nums">{c.phone || '—'}</td>
                            <td className="py-3 text-xs text-[#6B5A76]">
                              {c.created ? new Date(c.created).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <motion.form
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              onSubmit={handleSaveSettings}
              className="max-w-2xl space-y-4 rounded-[24px] border border-[#EDE2DA] bg-white p-5 sm:p-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#211528]">
                  Payment &amp; Delivery Settings
                </h2>
                <p className="text-xs text-[#6B5A76]">
                  Customers send money to these accounts. Put your real details here; leave a box empty to hide that method.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                  Bank / Card Account Details
                </label>
                <textarea
                  rows={2}
                  value={settings.bank}
                  onChange={(e) => setSettings({ ...settings, bank: e.target.value })}
                  className="w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-3.5 py-2.5 text-sm focus:border-[#4C2A6E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                  JazzCash Details
                </label>
                <input
                  type="text"
                  value={settings.jazz}
                  onChange={(e) => setSettings({ ...settings, jazz: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-3.5 text-sm focus:border-[#4C2A6E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                  Easypaisa Details
                </label>
                <input
                  type="text"
                  value={settings.easy}
                  onChange={(e) => setSettings({ ...settings, easy: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-3.5 text-sm focus:border-[#4C2A6E] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                    Free Delivery Threshold ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={settings.freeDeliveryThreshold}
                    onChange={(e) =>
                      setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })
                    }
                    className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-3.5 text-sm tabular-nums focus:border-[#4C2A6E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                    Standard Delivery Fee ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={settings.deliveryFee}
                    onChange={(e) =>
                      setSettings({ ...settings, deliveryFee: Number(e.target.value) })
                    }
                    className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-3.5 text-sm tabular-nums focus:border-[#4C2A6E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saveLoading}
                className="cta-shine h-11 w-full rounded-full bg-[#4C2A6E] px-7 text-sm font-bold text-white transition hover:bg-[#371C53] disabled:opacity-60 sm:w-auto"
              >
                {saveLoading ? 'Saving...' : 'Save Settings'}
              </button>
            </motion.form>
          )}

          {/* SUBSCRIBERS */}
          {tab === 'subscribers' && (
            <motion.div
              key="subscribers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="rounded-[24px] border border-[#EDE2DA] bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-[#211528]">
                  Newsletter{' '}
                  <span className="text-[#8C7F9C] tabular-nums">({subscribers.length})</span>
                </h2>
                {subscribers.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleCopySubscribers()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F2ECF8] px-4 text-xs font-bold text-[#4C2A6E] transition hover:bg-[#4C2A6E] hover:text-white"
                  >
                    {copiedEmails ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedEmails ? 'Copied!' : 'Copy Emails'}
                  </button>
                )}
              </div>

              {subscribers.length === 0 ? (
                <p className="mt-4 rounded-2xl bg-[#FDF9F5] py-10 text-center text-sm text-[#6B5A76]">
                  No subscribers yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[#F6EEF2]">
                  {subscribers.map((sub) => (
                    <li
                      key={sub.id}
                      className="flex flex-col gap-0.5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="truncate font-semibold text-[#211528]">{sub.email}</span>
                      <span className="text-xs text-[#6B5A76]">
                        {new Date(sub.created).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Product create/edit modal (mobile bottom-sheet friendly) */}
      <AnimatePresence>
        {editing && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Edit product"
          >
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-label="Close modal"
              onClick={() => setEditing(null)}
              className="absolute inset-0 bg-[#261F2E]/50 backdrop-blur-[2px]"
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onSubmit={handleSaveProduct}
              className="relative z-10 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold text-[#211528]">
                  {editing.id ? 'Edit Product' : 'New Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  aria-label="Close"
                  className="rounded-full p-2 text-[#6B5A76] hover:bg-[#F2ECF8]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4F445C]">Name</label>
                  <input
                    type="text"
                    required
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">Pet</label>
                    <select
                      value={editing.category || 'cat'}
                      onChange={(e) =>
                        setEditing({ ...editing, category: e.target.value as PetCategory })
                      }
                      className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-white px-3 text-sm"
                    >
                      <option value="cat">Cat</option>
                      <option value="dog">Dog</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">Subcategory</label>
                    <select
                      value={editing.sub || 'food'}
                      onChange={(e) =>
                        setEditing({ ...editing, sub: e.target.value as SubCategory })
                      }
                      className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-white px-3 text-sm"
                    >
                      <option value="food">Food</option>
                      <option value="care">Care</option>
                      <option value="accessories">Accessories</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">Price ($)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      step="0.01"
                      value={editing.price ?? 0}
                      onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                      className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">Stock</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editing.stock ?? 0}
                      onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                      className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3 text-sm tabular-nums"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">Tag</label>
                    <input
                      type="text"
                      value={editing.tag || ''}
                      onChange={(e) => setEditing({ ...editing, tag: e.target.value })}
                      className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                      Illustration Style
                    </label>
                    <select
                      value={editing.artKey || 'default-paw'}
                      onChange={(e) =>
                        setEditing({ ...editing, artKey: e.target.value as ProductArtKey })
                      }
                      className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-white px-3 text-sm"
                    >
                      {ART_KEY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                      Weight / Size
                    </label>
                    <input
                      type="text"
                      value={editing.weight || ''}
                      onChange={(e) => setEditing({ ...editing, weight: e.target.value })}
                      placeholder="e.g. 2 kg"
                      className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                    Custom Image URL (optional)
                  </label>
                  <input
                    type="text"
                    value={editing.image || ''}
                    onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                    placeholder="https://... (leave empty to use Pawora photo)"
                    className="h-11 w-full rounded-xl border border-[#E2D4CB] px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4F445C]">Description</label>
                  <textarea
                    rows={2}
                    value={editing.description || ''}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className="w-full rounded-xl border border-[#E2D4CB] px-3 py-2 text-sm"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#211528]">
                  <input
                    type="checkbox"
                    checked={editing.active !== 0}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked ? 1 : 0 })}
                    className="h-4 w-4 rounded accent-[#4C2A6E]"
                  />
                  Visible in storefront
                </label>
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-11 rounded-full border border-[#E2D4CB] px-5 text-sm font-bold text-[#4F445C]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="cta-shine h-11 rounded-full bg-[#4C2A6E] px-6 text-sm font-bold text-white hover:bg-[#371C53] disabled:opacity-60"
                >
                  {saveLoading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
