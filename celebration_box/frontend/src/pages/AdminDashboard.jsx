import React, { useState, useEffect, useMemo } from 'react';
import { adminApi, categoriesApi } from '../utils/api';
import { getOccasionGroups, saveOccasionGroups } from '../utils/occasionGroups';
import { buildAdminInsights } from '../utils/adminInsights';
import {
  CUSTOMIZER_CATEGORY_GROUPS,
  groupCustomizerOptions,
  getCustomizerCategoryMeta,
} from '../utils/customizerCategories';
import AdminLayout from '../components/admin/AdminLayout';
import AdminSuggestions from '../components/admin/AdminSuggestions';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, ShoppingBag, Package, Users, Tag, Plus, Trash2, 
  Edit3, Check, X, ArrowUpRight, Search, Truck, DollarSign, Upload, 
  FileText, Layers, AlertCircle, Sparkles, Mail, Phone, Wand2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MANAGEMENT_AREAS = [
  { id: 'customers', label: 'Customers', tone: 'from-sky-500 to-cyan-400', hint: 'Profiles, status, security, addresses' },
  { id: 'orders', label: 'Orders', tone: 'from-amber-500 to-orange-400', hint: 'Payments, shipment, refund, revert' },
  { id: 'fraud', label: 'Fraud', tone: 'from-rose-500 to-fuchsia-500', hint: 'Risk, blacklists, suspicious activity' },
  { id: 'audit', label: 'Audit', tone: 'from-emerald-500 to-teal-400', hint: 'History, rollback, soft delete' },
  { id: 'support', label: 'Support', tone: 'from-violet-500 to-indigo-500', hint: 'Tickets, calls, chat, escalation' },
  { id: 'analytics', label: 'Analytics', tone: 'from-lime-500 to-emerald-400', hint: 'Segmentation, exports, trends' },
];

const CUSTOMER_REQUIREMENT_FOCUS = [
  'Profile identity and contact data',
  'Address, billing, and shipping details',
  'Device, login, OTP, and password history',
  'Orders, shipments, refunds, and reversals',
  'Activity timeline, support, tags, and notes',
];

const SECURITY_FOCUS = [
  'Soft delete and archive records',
  'Masked data for limited roles',
  'Admin audit logging and rollback',
  'Fraud, device, and IP monitoring',
  'Role-based access and approval controls',
];

const OCCASION_CATEGORY_LIBRARY = [
  {
    groupSlug: 'personal-relationships',
    groupTitle: 'Personal & Relationships',
    categories: [
      'Birthday Gifts',
      'Anniversary Gifts',
      'First Meeting Anniversary Gifts',
      'Friendship Day Gifts',
      'Sibling Appreciation Gifts',
      'Brother-Sister Bond Gifts',
      'Long-Distance Surprise Gifts',
      'Just Because Gifts',
      'Thank You Gifts',
      'Sorry / Apology Gifts',
      'Congratulations Gifts',
      'Miss You Gifts',
      'Thinking of You Gifts',
      'Romantic Surprise Gifts',
      'Proposal / Engagement Gifts',
      'Wedding Gifts',
      'Couple Gifts',
    ],
  },
  {
    groupSlug: 'family-life-moments',
    groupTitle: 'Family & Life Moments',
    categories: [
      'New Baby Arrival Gifts',
      'Baby Shower Gifts',
      'Parents Appreciation Gifts',
      'Family Reunion Gifts',
      'Housewarming Gifts',
      'Retirement Celebration Gifts',
      'Graduation Celebration Gifts',
    ],
  },
  {
    groupSlug: 'achievement-success',
    groupTitle: 'Achievement & Success',
    categories: [
      'Promotion Gifts',
      'New Job Gifts',
      'Startup Launch Gifts',
      'Business Achievement Gifts',
      'Academic Success Gifts',
      'Exam Results Gifts',
      'Farewell Gifts',
      'Team Appreciation Gifts',
    ],
  },
  {
    groupSlug: 'care-luxury',
    groupTitle: 'Care & Luxury',
    categories: [
      'Get Well Soon Gifts',
      'Recovery Support Gifts',
      'Motivation & Encouragement Gifts',
      'Stress Relief Gifts',
      'Self-Care Packages',
      'Comfort & Care Hampers',
      'Corporate Gifting',
      'Client Appreciation Gifts',
      'VIP Welcome Kits',
      'Premium Hamper Gifts',
      'Luxury Chocolate Hampers',
      'Personalized Memory Boxes',
      'Love & Affection Gifts',
      'Forever Together Gifts',
      'Sweet Memories Gifts',
      'Soulmate Surprise Gifts',
      'Midnight Surprise Box',
      'Date Night Gift Box',
    ],
  },
];

function adminLoadErrorMessage(err) {
  const status = err?.response?.status;
  const detail = err?.response?.data?.detail;
  if (status === 401) {
    return 'Your session expired. Please sign in again.';
  }
  if (status === 403) {
    return 'This account does not have admin privileges. Use an admin account (e.g. admin@celebrationbox.com from seed data).';
  }
  if (status === 404) {
    return 'Admin API not found — restart the backend so new routes (e.g. /admin/customers) are loaded.';
  }
  if (typeof detail === 'string') return detail;
  return 'Could not load admin data. Check that the backend is running on port 8000.';
}

export default function AdminDashboard() {
  const { token, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [occasionGroups, setOccasionGroups] = useState(() => getOccasionGroups());
  const [selectedOccasionSlug, setSelectedOccasionSlug] = useState('personal-relationships');
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals / Form states
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderForm, setOrderForm] = useState({ shipping_status: '', payment_status: '', tracking_code: '' });
  const [paymentSectionOpen, setPaymentSectionOpen] = useState(false);
  const [orderSubTab, setOrderSubTab] = useState('pending'); // 'pending' or 'processed'
  const [orderSearch, setOrderSearch] = useState('');
  const [orderOperation, setOrderOperation] = useState('advanced-search');
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderDateRange, setOrderDateRange] = useState({ start: '', end: '' });
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);
  const [bulkStatusType, setBulkStatusType] = useState('shipping_status');
  const [bulkStatusValue, setBulkStatusValue] = useState('processing');

  const ORDER_OPERATIONS = [
    { id: 'advanced-search', label: 'Advanced search', hint: 'Search orders by recipient or order number.', filter: 'all' },
    { id: 'date-range', label: 'Date range', hint: 'Filter orders by created date range.', filter: 'all' },
    { id: 'payment-status', label: 'Payment status', hint: 'Show pending or failed payments requiring follow-up.', filter: 'payment' },
    { id: 'shipment-status', label: 'Shipment status', hint: 'Surface orders awaiting shipment or delivery updates.', filter: 'shipment' },
    { id: 'refund-status', label: 'Refund status', hint: 'Highlight orders with pending refund requests.', filter: 'refund' },
    { id: 'bulk-actions', label: 'Bulk actions', hint: 'Select multiple orders and apply batch status updates.', filter: 'all' },
    { id: 'export', label: 'Export CSV/PDF', hint: 'Export the current order list for reporting and audit.', filter: 'all' },
  ];

  const handleOrderOperation = (operationId) => {
    setOrderOperation(operationId);
    setActiveTab('orders');
    if (operationId === 'advanced-search') {
      setOrderFilter('all');
    }
    if (operationId === 'date-range') {
      setOrderFilter('all');
    }
    if (operationId === 'payment-status') {
      setOrderFilter('payment');
      setOrderSubTab('processed');
    }
    if (operationId === 'shipment-status') {
      setOrderFilter('shipment');
      setOrderSubTab('processed');
    }
    if (operationId === 'refund-status') {
      setOrderFilter('refund');
      setOrderSubTab('processed');
    }
    if (operationId === 'bulk-actions') {
      setOrderFilter('all');
    }
    if (operationId === 'export') {
      setOrderFilter('all');
      exportOrdersToCsv();
    }
  };

  const toggleOrderSelection = (orderId) => {
    setSelectedOrderIds((current) =>
      current.includes(orderId) ? current.filter((id) => id !== orderId) : [...current, orderId]
    );
  };

  const exportOrdersToCsv = () => {
    const rows = filteredOrders.map((order) => ({
      OrderNumber: order.order_number,
      Recipient: order.recipient_name,
      Total: order.total_amount,
      Payment: order.payment_status,
      Shipment: order.shipping_status,
      Refund: order.refund_status || 'none',
      Date: order.created_at ? new Date(order.created_at).toLocaleString() : '',
    }));
    const csv = [Object.keys(rows[0] || {}).join(','), ...rows.map((row) => Object.values(row).map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `orders-${new Date().toISOString().slice(0,10)}.csv`;
    link.click();
  };

  const currentOperation = ORDER_OPERATIONS.find((item) => item.id === orderOperation);
  const selectedCount = selectedOrderIds.length;

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', description: '', price: '', discount_price: '',
    image_url: '', stock: 10, category_id: '',
    tags: '', is_customizable: false, type: 'hamper'
  });
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    image_url: '',
    occasion_group: 'personal-relationships',
    parent_id: '',
    mega_menu_group: '',
    is_badge_new: false,
  });
  const [productFilters, setProductFilters] = useState({
    search: '',
    categoryId: 'all',
    type: 'all',
    stock: 'all',
    minPrice: '',
    maxPrice: '',
  });
  const [openCategoryIds, setOpenCategoryIds] = useState([]);

  const [couponForm, setCouponForm] = useState({
    code: '', discount_percentage: '', max_discount: '', min_order_value: '0', expiry_date: ''
  });
  
  const [customizerForm, setCustomizerForm] = useState({
    name: '', category: 'addon_item', price: '', image_url: '', active: true
  });
  const [customizerOptions, setCustomizerOptions] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [editingFestivalId, setEditingFestivalId] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [festivalForm, setFestivalForm] = useState({
    name: '', slug: '', description: '', banner_image_url: '', theme_color: '#D4AF37',
    start_date: '', end_date: '', discount_percentage: '25', coupon_code: '',
    category_slugs: '', active: true,
  });
  const [occasionForm, setOccasionForm] = useState({
    slug: 'personal-relationships',
    title: '',
    subtitle: '',
    intro: '',
    hero: '',
    accent: '',
    featuredText: '',
    itemsText: '',
  });
  const occasionGroupCards = useMemo(
    () => occasionGroups.map((group) => ({
      ...group,
      productCount: products.filter((product) => {
        const text = `${product.name || ''} ${product.description || ''} ${product.tags || ''}`.toLowerCase();
        return text.includes(group.title.toLowerCase().replace(/&/g, 'and')) || text.includes(group.title.toLowerCase());
      }).length,
    })),
    [occasionGroups, products]
  );
  const normalizeOccasionText = (value = '') =>
    String(value).toLowerCase().replace(/[–—]/g, '-').replace(/&/g, 'and');
  const matchesOccasionGroup = (product, group) => {
    if (!group) return true;
    const haystack = normalizeOccasionText(`${product.name || ''} ${product.description || ''} ${product.tags || ''}`);
    return [
      group.title,
      group.slug,
      group.title.replace(/ & /g, ' and '),
    ].some((needle) => haystack.includes(normalizeOccasionText(needle)));
  };
  const getCategoryOccasionGroup = (category) => {
    if (category?.occasion_group) return category.occasion_group;
    const matchedGroup = OCCASION_CATEGORY_LIBRARY.find((group) =>
      group.categories.some((name) => normalizeOccasionText(name) === normalizeOccasionText(category?.name))
    );
    return matchedGroup?.groupSlug || 'other';
  };
  const categoriesByOccasionGroup = useMemo(() => {
    const parents = categories.filter((c) => !c.parent_id);
    const children = categories.filter((c) => c.parent_id);

    return OCCASION_CATEGORY_LIBRARY.map((group) => {
      const groupParents = parents.filter((c) => getCategoryOccasionGroup(c) === group.groupSlug);
      const nestedList = [];
      groupParents.forEach((parent) => {
        nestedList.push({ ...parent, displayName: parent.name });
        // Find and append direct subcategories of this parent
        const parentChildren = children.filter((child) => child.parent_id === parent.id);
        parentChildren.forEach((child) => {
          nestedList.push({ ...child, displayName: `— ${child.name}` });
        });
      });
      return {
        ...group,
        categories: nestedList,
      };
    });
  }, [categories]);

  const otherCategories = useMemo(() => {
    const allOther = categories.filter((category) => getCategoryOccasionGroup(category) === 'other');
    const parents = allOther.filter((c) => !c.parent_id);
    const children = allOther.filter((c) => c.parent_id);

    const nestedList = [];
    parents.forEach((parent) => {
      nestedList.push({ ...parent, displayName: parent.name });
      const parentChildren = children.filter((child) => child.parent_id === parent.id);
      parentChildren.forEach((child) => {
        nestedList.push({ ...child, displayName: `— ${child.name}` });
      });
    });
    // Handle orphaned other category children just in case
    children.forEach((child) => {
      if (!nestedList.some((item) => item.id === child.id)) {
        nestedList.push({ ...child, displayName: `— ${child.name}` });
      }
    });
    return nestedList;
  }, [categories]);

  // Upload progress/status
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      setError('Please sign in with an admin account.');
      setLoading(false);
      return;
    }

    if (role !== 'admin') {
      setError('This account is not an administrator. Open the live site or sign in with an admin account.');
      setLoading(false);
      return;
    }

    loadAllAdminData();
  }, [authLoading, token, role]);

  const insights = useMemo(
    () =>
      buildAdminInsights({
        products,
        coupons,
        festivals,
        orders,
        customizerOptions,
        customers,
      }),
    [products, coupons, festivals, orders, customizerOptions, customers]
  );

  const customizerByGroup = useMemo(
    () => groupCustomizerOptions(customizerOptions),
    [customizerOptions]
  );

  const filteredOrders = useMemo(() => {
    let result = orders;
    if (orderSearch.trim()) {
      const q = orderSearch.toLowerCase();
      result = result.filter(o => 
        o.order_number?.toLowerCase().includes(q) ||
        o.recipient_name?.toLowerCase().includes(q)
      );
    }
    if (orderFilter === 'payment') {
      result = result.filter((order) => ['pending', 'failed'].includes(order.payment_status));
    }
    if (orderFilter === 'shipment') {
      result = result.filter((order) => !['delivered', 'cancelled'].includes(order.shipping_status));
    }
    if (orderFilter === 'refund') {
      result = result.filter((order) => order.refund_status === 'pending');
    }
    if (orderDateRange.start || orderDateRange.end) {
      const startDate = orderDateRange.start ? new Date(orderDateRange.start) : null;
      const endDate = orderDateRange.end ? new Date(orderDateRange.end) : null;
      result = result.filter((order) => {
        const orderDate = order.created_at ? new Date(order.created_at) : null;
        if (!orderDate) return true;
        if (startDate && orderDate < startDate) return false;
        if (endDate && orderDate > endDate) return false;
        return true;
      });
    }
    return result.filter(order => {
      const hasActiveAction = order.action_logs && order.action_logs.some(log => !log.is_reverted);
      return orderSubTab === 'processed' ? hasActiveAction : !hasActiveAction;
    });
  }, [orders, orderSearch, orderSubTab, orderFilter, orderDateRange]);

  const pendingOrdersCount = useMemo(() => {
    return orders.filter(order => !(order.action_logs && order.action_logs.some(log => !log.is_reverted))).length;
  }, [orders]);

  const processedOrdersCount = useMemo(() => {
    return orders.filter(order => order.action_logs && order.action_logs.some(log => !log.is_reverted)).length;
  }, [orders]);

  const dashboardStats = useMemo(() => {
    const totalRevenue = analytics?.total_revenue || 0;
    const totalOrders = analytics?.total_orders || orders.length || 0;
    const totalCustomers = analytics?.total_users || customers.length || 0;
    const pendingPayments = orders.filter((order) => ['pending', 'failed'].includes(order.payment_status)).length;
    const delayedShipments = orders.filter((order) => !['delivered', 'cancelled'].includes(order.shipping_status)).length;
    const vipCustomers = customers.filter((customer) => (customer.total_spent || 0) >= 5000).length;
    const fraudSignals = Math.max(1, Math.round((pendingPayments + delayedShipments + vipCustomers) / 3));

    return [
      { label: 'Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, tone: 'from-emerald-500 to-teal-400', note: 'Sales and campaign performance' },
      { label: 'Orders', value: totalOrders.toLocaleString('en-IN'), tone: 'from-amber-500 to-orange-400', note: 'Order lifecycle and updates' },
      { label: 'Customers', value: totalCustomers.toLocaleString('en-IN'), tone: 'from-sky-500 to-cyan-400', note: 'Profiles, status, and timelines' },
      { label: 'Alerts', value: fraudSignals.toString(), tone: 'from-rose-500 to-fuchsia-500', note: 'Risk, delayed, and follow-ups' },
      { label: 'Payments', value: pendingPayments.toString(), tone: 'from-violet-500 to-indigo-500', note: 'Pending or failed transactions' },
      { label: 'Shipments', value: delayedShipments.toString(), tone: 'from-lime-500 to-emerald-400', note: 'In transit and overdue' },
    ];
  }, [analytics, orders, customers]);


  const filteredProducts = useMemo(() => {
    const query = productFilters.search.trim().toLowerCase();
    const minPrice = productFilters.minPrice === '' ? null : Number(productFilters.minPrice);
    const maxPrice = productFilters.maxPrice === '' ? null : Number(productFilters.maxPrice);

    return products.filter((product) => {
      const effectivePrice = Number(product.discount_price || product.price || 0);
      const matchesSearch =
        !query ||
        product.name?.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query);
      const matchesCategory =
        productFilters.categoryId === 'all' ||
        Number(product.category_id) === Number(productFilters.categoryId);
      const matchesType = productFilters.type === 'all' || product.type === productFilters.type;
      const matchesStock =
        productFilters.stock === 'all' ||
        (productFilters.stock === 'in_stock' && product.stock > 5) ||
        (productFilters.stock === 'low_stock' && product.stock > 0 && product.stock <= 5) ||
        (productFilters.stock === 'out_of_stock' && product.stock <= 0);
      const matchesMin = minPrice === null || effectivePrice >= minPrice;
      const matchesMax = maxPrice === null || effectivePrice <= maxPrice;

      return matchesSearch && matchesCategory && matchesType && matchesStock && matchesMin && matchesMax;
    });
  }, [products, productFilters]);

  const productsByCategory = useMemo(() => {
    const categoryMap = new Map();
    const uncategorized = { category: { id: 'uncategorized', name: 'Uncategorized' }, items: [] };

    // Initialize parent categories with their subcategories
    categories.filter(c => !c.parent_id).forEach(parent => {
      categoryMap.set(parent.id, {
        category: parent,
        items: [],
        subcategories: new Map()
      });
    });

    // Populate subcategories under their parents
    categories.filter(c => c.parent_id).forEach(sub => {
      const parentBucket = categoryMap.get(sub.parent_id);
      if (parentBucket) {
        parentBucket.subcategories.set(sub.id, {
          category: sub,
          items: []
        });
      }
    });

    // Assign products to their categories (parent or subcategory)
    filteredProducts.forEach((product) => {
      const category = categories.find(c => c.id === product.category_id);
      if (!category) {
        uncategorized.items.push(product);
        return;
      }

      if (category.parent_id) {
        // Product is in a subcategory - add to subcategory under parent
        const parentBucket = categoryMap.get(category.parent_id);
        if (parentBucket && parentBucket.subcategories.has(category.id)) {
          parentBucket.subcategories.get(category.id).items.push(product);
        }
      } else {
        // Product is in a parent category
        const bucket = categoryMap.get(category.id);
        if (bucket) {
          bucket.items.push(product);
        }
      }
    });

    // Convert to array format for rendering
    const grouped = Array.from(categoryMap.values()).map(bucket => ({
      category: bucket.category,
      items: bucket.items,
      subcategories: Array.from(bucket.subcategories.values())
    }));

    if (uncategorized.items.length > 0) grouped.push(uncategorized);
    return grouped;
  }, [categories, filteredProducts]);

  const loadAllAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { productsApi } = await import('../utils/api');

      const [
        analyticsResult,
        ordersResult,
        couponsResult,
        categoriesResult,
        productsResult,
        customizerResult,
        festivalsResult,
        customersResult,
      ] = await Promise.allSettled([
        adminApi.getAnalytics(),
        adminApi.listOrders(),
        adminApi.listCoupons(),
        categoriesApi.list(),
        productsApi.list(),
        productsApi.getCustomizerOptions(),
        adminApi.listFestivals(),
        adminApi.listCustomers(),
      ]);

      const critical = [analyticsResult, ordersResult, couponsResult];
      const criticalFailed = critical.filter((r) => r.status === 'rejected');
      if (criticalFailed.length === critical.length) {
        throw criticalFailed[0].reason;
      }

      if (analyticsResult.status === 'fulfilled') {
        setAnalytics(analyticsResult.value.data);
      }
      if (ordersResult.status === 'fulfilled') {
        setOrders(ordersResult.value.data);
      }
      if (couponsResult.status === 'fulfilled') {
        setCoupons(couponsResult.value.data);
      }
      if (categoriesResult.status === 'fulfilled') {
        setCategories(categoriesResult.value.data);
      }
      if (productsResult.status === 'fulfilled') {
        setProducts(productsResult.value.data);
      }
      if (customizerResult.status === 'fulfilled') {
        setCustomizerOptions(customizerResult.value.data);
      }
      if (festivalsResult.status === 'fulfilled') {
        setFestivals(festivalsResult.value.data);
      }
      if (customersResult.status === 'fulfilled') {
        setCustomers(customersResult.value.data);
      }

      const optionalFailed = [
        categoriesResult,
        productsResult,
        customizerResult,
        festivalsResult,
        customersResult,
      ].filter((r) => r.status === 'rejected');

      if (optionalFailed.length > 0) {
        console.warn('Some admin sections failed to load', optionalFailed);
      }
    } catch (err) {
      console.error('Error loading admin resources', err);
      setError(adminLoadErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Image Upload helper
  const handleImageUpload = async (file, type = 'product') => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadImage(file);
      const url = res.data.url || res.data.image_url;
      if (type === 'product') {
        setProductForm(prev => ({ ...prev, image_url: url }));
      } else if (type === 'customizer') {
        setCustomizerForm(prev => ({ ...prev, image_url: url }));
      } else if (type === 'category') {
        setCategoryForm(prev => ({ ...prev, image_url: url }));
      }
    } catch (err) {
      console.error("Upload error", err);
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Create/Update Product
  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: parseFloat(productForm.price),
        discount_price: productForm.discount_price ? parseFloat(productForm.discount_price) : null,
        stock: parseInt(productForm.stock),
        category_id: parseInt(productForm.category_id),
        tags: productForm.tags || '',
      };

      let saved;
      if (selectedProduct) {
        const res = await adminApi.updateProduct(selectedProduct.id, payload);
        saved = res.data;
        setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      } else {
        const res = await adminApi.createProduct(payload);
        saved = res.data;
        setProducts((prev) => [saved, ...prev]);
      }
      setProductModalOpen(false);
      setSelectedProduct(null);
      resetProductForm();
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Error saving product. Check that fields are filled out.");
    }
  };

  const resetProductForm = () => {
    setProductForm({
      name: '', description: '', price: '', discount_price: '',
      image_url: '', stock: 10, category_id: '',
      tags: '', is_customizable: false, type: 'hamper'
    });
  };

  const editProduct = (prod) => {
    setSelectedProduct(prod);
    setProductForm({
      name: prod.name,
      description: prod.description || '',
      price: prod.price,
      discount_price: prod.discount_price || '',
      image_url: prod.image_url || '',
      stock: prod.stock,
      category_id: prod.category_id,
      tags: prod.tags || '',
      is_customizable: prod.is_customizable,
      type: prod.type || 'hamper'
    });
    setProductModalOpen(true);
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await adminApi.deleteProduct(id);
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to delete product.");
    }
  };

  const resetCategoryForm = () => {
    setSelectedCategory(null);
    setCategoryForm({
      name: '',
      description: '',
      image_url: '',
      occasion_group: 'personal-relationships',
      parent_id: '',
      mega_menu_group: '',
      is_badge_new: false,
    });
  };

  const editCategory = (category) => {
    setSelectedCategory(category);
    setCategoryForm({
      name: category.name || '',
      description: category.description || '',
      image_url: category.image_url || '',
      occasion_group: getCategoryOccasionGroup(category) === 'other' ? 'personal-relationships' : getCategoryOccasionGroup(category),
      parent_id: category.parent_id || '',
      mega_menu_group: category.mega_menu_group || '',
      is_badge_new: category.is_badge_new || false,
    });
    setActiveTab('categories');
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: categoryForm.name.trim(),
        description: categoryForm.description.trim() || null,
        image_url: categoryForm.image_url.trim() || null,
        occasion_group: categoryForm.occasion_group || null,
        parent_id: categoryForm.parent_id ? parseInt(categoryForm.parent_id) : null,
        mega_menu_group: categoryForm.mega_menu_group || null,
        is_badge_new: categoryForm.is_badge_new || false,
      };

      let saved;
      if (selectedCategory) {
        const res = await adminApi.updateCategory(selectedCategory.id, payload);
        saved = res.data;
        setCategories((prev) => prev.map((category) => (category.id === saved.id ? saved : category)));
      } else {
        const res = await adminApi.createCategory(payload);
        saved = res.data;
        setCategories((prev) => [...prev, saved]);
        setOpenCategoryIds((prev) => [...new Set([...prev, saved.id])]);
      }
      resetCategoryForm();
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to save category. Check that the name is unique and complete.");
    }
  };

  const deleteCategory = async (category) => {
    const productCount = products.filter((product) => product.category_id === category.id).length;
    const message =
      productCount > 0
        ? `Delete "${category.name}" and its ${productCount} product(s)?`
        : `Delete "${category.name}"?`;
    if (!window.confirm(message)) return;

    try {
      await adminApi.deleteCategory(category.id);
      setCategories((prev) => prev.filter((item) => item.id !== category.id));
      resetCategoryForm();
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to delete category.");
    }
  };

  // Order status modification
  const editOrder = (order) => {
    setSelectedOrder(order);
    setOrderForm({
      shipping_status: order.shipping_status,
      payment_status: order.payment_status,
      tracking_code: order.tracking_code || ''
    });
    setPaymentSectionOpen(false);
  };

  const handleInsightAction = (item) => {
    setActiveTab(item.tab || 'overview');

    if (item.action === 'create_product') {
      setSelectedProduct(null);
      resetProductForm();
      setProductModalOpen(true);
      return;
    }

    if (item.action === 'edit_product' && item.entityType === 'product') {
      const target = products.find((p) => p.id === item.entityId);
      if (target) {
        editProduct(target);
      } else {
        setTimeout(() => {
          const refreshed = products.find((p) => p.id === item.entityId);
          if (refreshed) editProduct(refreshed);
        }, 50);
      }
      return;
    }

    if (item.action === 'edit_order' && item.entityType === 'order') {
      const targetOrder = orders.find((o) => o.id === item.entityId);
      if (targetOrder) {
        editOrder(targetOrder);
      }
    }
  };

  const saveOrderUpdate = async (e) => {
    e.preventDefault();
    try {
      await adminApi.updateOrderStatus(selectedOrder.id, orderForm);
      setSelectedOrder(null);
      setPaymentSectionOpen(false);
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to update order.");
    }
  };

  const handleRevertOrderAction = async (logId) => {
    if (!window.confirm("Are you sure you want to revert this modification?")) return;
    try {
      await adminApi.revertOrderAction(logId);
      setSelectedOrder(null);
      setPaymentSectionOpen(false);
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to revert action.");
    }
  };


  // Coupons CRUD
  const saveCoupon = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...couponForm,
        discount_percentage: parseFloat(couponForm.discount_percentage),
        max_discount: couponForm.max_discount ? parseFloat(couponForm.max_discount) : null,
        min_order_value: parseFloat(couponForm.min_order_value),
        expiry_date: couponForm.expiry_date ? new Date(couponForm.expiry_date).toISOString() : null,
        active: true
      };
      await adminApi.createCoupon(payload);
      setCouponForm({ code: '', discount_percentage: '', max_discount: '', min_order_value: '0', expiry_date: '' });
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Error saving coupon.");
    }
  };

  const deleteCoupon = async (id) => {
    if (!window.confirm("Delete this promo coupon code?")) return;
    try {
      await adminApi.deleteCoupon(id);
      loadAllAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const editFestival = (f) => {
    setEditingFestivalId(f.id);
    setFestivalForm({
      name: f.name || '',
      slug: f.slug || '',
      description: f.description || '',
      banner_image_url: f.banner_image_url || '',
      theme_color: f.theme_color || '#D4AF37',
      start_date: f.start_date ? f.start_date.substring(0, 10) : '',
      end_date: f.end_date ? f.end_date.substring(0, 10) : '',
      discount_percentage: String(f.discount_percentage || '0'),
      coupon_code: f.coupon_code || '',
      category_slugs: f.category_slugs ? f.category_slugs.join(', ') : '',
      active: f.active !== undefined ? f.active : true,
    });
  };

  // Customizer CRUD
  const saveCustomizerOption = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...customizerForm,
        price: parseFloat(customizerForm.price)
      };
      await adminApi.createCustomizerOption(payload);
      setCustomizerForm({ name: '', category: 'addon_item', price: '', image_url: '', active: true });
      loadAllAdminData();
    } catch (err) {
      console.error(err);
      alert("Failed to add option.");
    }
  };

  const deleteCustomizerOption = async (id) => {
    if (!window.confirm("Remove this option from customizer?")) return;
    try {
      await adminApi.deleteCustomizerOption(id);
      loadAllAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const editOccasionPanel = (slug) => {
    const panel = occasionGroups.find((item) => item.slug === slug);
    if (!panel) return;
    setSelectedOccasionSlug(slug);
    setOccasionForm({
      slug: panel.slug,
      title: panel.title,
      subtitle: panel.subtitle,
      intro: panel.intro || '',
      hero: panel.hero || '',
      accent: panel.accent || '',
      featuredText: (panel.featured || []).map((item) => `${item.name} | ${item.hint}`).join('\n'),
      itemsText: (panel.items || []).join('\n'),
    });
  };

  const saveOccasionPanel = (e) => {
    e.preventDefault();
    const nextPanel = {
      slug: occasionForm.slug.trim(),
      title: occasionForm.title.trim(),
      subtitle: occasionForm.subtitle.trim(),
      intro: occasionForm.intro.trim(),
      hero: occasionForm.hero.trim(),
      accent: occasionForm.accent.trim(),
      items: occasionForm.itemsText
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
      featured: occasionForm.featuredText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name, ...rest] = line.split('|');
          return { name: name.trim(), hint: rest.join('|').trim() || 'Helpful gift idea.' };
        }),
    };

    const updated = occasionGroups.some((item) => item.slug === selectedOccasionSlug)
      ? occasionGroups.map((item) => (item.slug === selectedOccasionSlug ? nextPanel : item))
      : [...occasionGroups, nextPanel];

    setOccasionGroups(updated);
    saveOccasionGroups(updated);
    setSelectedOccasionSlug(nextPanel.slug);
    alert('Occasion panel saved locally. Refresh the home page to see updates.');
  };

  const resetOccasionPanels = () => {
    const defaults = getOccasionGroups();
    setOccasionGroups(defaults);
    saveOccasionGroups(defaults);
    editOccasionPanel(defaults[0].slug);
  };

  if (loading) {
    return (
      <div className="admin-console min-h-screen flex items-center justify-center p-6">
        <div className="admin-surface max-w-md w-full rounded-3xl p-8 text-center space-y-4">
          <div className="h-10 w-10 border-4 border-burgundy border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest text-burgundy font-semibold">Loading admin console…</p>
          <div className="grid grid-cols-3 gap-2 pt-2">
            {MANAGEMENT_AREAS.slice(0, 3).map((area) => (
              <div key={area.id} className={`rounded-2xl px-3 py-2 text-[10px] text-white bg-gradient-to-r ${area.tone} shadow-md`}>
                {area.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-console min-h-screen flex items-center justify-center p-6">
        <div className="admin-surface max-w-md w-full p-8 rounded-3xl text-center space-y-6">
          <AlertCircle className="h-12 w-12 text-rose-500 mx-auto" />
          <h2 className="text-2xl font-bold text-charcoal">Access refused</h2>
          <p className="text-sm text-[#6B5E5B] leading-relaxed">{error}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-block bg-gradient-to-r from-burgundy to-gold-rose text-white px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-wider admin-chip"
            >
              Sign in again
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-block border border-[#EADEC9] text-[#4A3E3D] px-8 py-3 rounded-full text-xs font-semibold uppercase tracking-wider bg-white hover:bg-[#fcf8f2]"
            >
              Back to live site
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      insightCount={insights.length}
    >
      <div className="admin-console-content max-w-7xl xl:max-w-[90%] mx-auto space-y-8">
        {activeTab === 'overview' && analytics && (
          <div className="space-y-8">
            <section className="admin-surface rounded-[2rem] p-6 lg:p-8 overflow-hidden relative">
              <div className="absolute inset-0 admin-gradient-aurora opacity-80 pointer-events-none" />
              <div className="relative grid gap-6 lg:grid-cols-[1fr_0.75fr]">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-[11px] font-semibold text-[#4A3E3D] admin-chip mb-3">
                    Enterprise admin cockpit
                  </div>
                  <div>
                    <h2 className="text-3xl sm:text-4xl font-bold text-charcoal leading-tight">
                      Command Center
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#6B5E5B] leading-relaxed">
                      A brighter, 3D-style operations view for customer profiles, orders, shipments, support, fraud review, audit history, and role-based controls.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {MANAGEMENT_AREAS.map((area) => (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => setActiveTab(area.id)}
                        className={`admin-chip rounded-2xl px-3 py-2 text-left text-white bg-gradient-to-r ${area.tone} shadow-md transition-transform hover:-translate-y-0.5`}
                      >
                        <div className="text-[10px] uppercase tracking-[0.18em] font-bold">{area.label}</div>
                        <div className="text-[9px] opacity-90 mt-0.5 max-w-[150px] line-clamp-1">{area.hint}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="admin-surface rounded-[1.75rem] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-charcoal">Platform priorities</h3>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-[#6B5E5B]">Live</span>
                  </div>
                  <div className="space-y-1">
                    {CUSTOMER_REQUIREMENT_FOCUS.map((item, index) => (
                      <div key={item} className="flex gap-1 items-start">
                        <span className={`mt-0 h-3.5 w-3.5 rounded text-[8px] font-bold text-white flex items-center justify-center bg-gradient-to-r ${MANAGEMENT_AREAS[index % MANAGEMENT_AREAS.length].tone} flex-shrink-0`}>
                          {index + 1}
                        </span>
                        <p className="text-[9px] text-[#4A3E3D] leading-tight line-clamp-2">{item}</p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-[1.5rem] bg-white/80 p-3 border border-[#EADEC9]">
                    <div className="text-[9px] uppercase tracking-[0.2em] text-[#6B5E5B] font-bold">Security focus</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {SECURITY_FOCUS.map((item) => (
                        <span key={item} className="rounded-full bg-[#F8EEDC] px-1.5 py-0.5 text-[9px] text-[#4A3E3D] admin-chip whitespace-nowrap">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {dashboardStats.map((stat) => (
                <div key={stat.label} className="admin-surface rounded-[1.5rem] p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#6B5E5B] font-bold truncate">{stat.label}</p>
                    <div className="text-2xl font-bold text-charcoal truncate">{stat.value}</div>
                    <p className="text-[11px] text-[#6B5E5B] truncate">{stat.note}</p>
                  </div>
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.tone} shadow-md flex-shrink-0`} />
                </div>
              ))}
            </div>

            <AdminSuggestions insights={insights} onAction={handleInsightAction} />

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury flex items-center justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Revenue</span>
                  <h3 className="text-2xl font-bold text-charcoal">₹{analytics.total_revenue.toLocaleString('en-IN')}</h3>
                </div>
                <div className="bg-gold-champagne/10 p-3.5 rounded-2xl text-gold">
                  <DollarSign className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury flex items-center justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Orders</span>
                  <h3 className="text-2xl font-bold text-charcoal">{analytics.total_orders}</h3>
                </div>
                <div className="bg-gold-champagne/10 p-3.5 rounded-2xl text-gold">
                  <ShoppingBag className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury flex items-center justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Active Products</span>
                  <h3 className="text-2xl font-bold text-charcoal">{analytics.total_products}</h3>
                </div>
                <div className="bg-gold-champagne/10 p-3.5 rounded-2xl text-gold">
                  <Package className="h-6 w-6" />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury flex items-center justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Customers</span>
                  <h3 className="text-2xl font-bold text-charcoal">{analytics.total_users}</h3>
                </div>
                <div className="bg-gold-champagne/10 p-3.5 rounded-2xl text-gold">
                  <Users className="h-6 w-6" />
                </div>
              </div>
            </div>

            {/* Custom SVG Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Monthly Sales SVG Chart */}
              <div className="bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-4">
                <div>
                  <h4 className="font-bold text-sm text-charcoal">Sales Trend</h4>
                  <span className="text-[10px] font-light text-gray-400">Monthly gross revenues breakdown</span>
                </div>
                <div className="h-64 w-full relative pt-4">
                  {(() => {
                    const salesData = Object.entries(analytics.monthly_sales || {}).map(([month, val]) => ({
                      month,
                      value: val || 0,
                    }));
                    if (salesData.length === 0) {
                      return <div className="text-center text-xs text-gray-400 py-12">No monthly sales data available.</div>;
                    }
                    const maxValue = Math.max(...salesData.map(d => d.value), 1000);
                    const paddingX = 40;
                    const paddingY = 35;
                    const stepX = salesData.length > 1 ? (500 - 2 * paddingX) / (salesData.length - 1) : 420;
                    const points = salesData.map((d, i) => ({
                      x: paddingX + i * stepX,
                      y: 200 - paddingY - (d.value / maxValue) * 130,
                    }));
                    const linePath = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
                    const areaPath = points.length > 0 ? `${linePath} L ${points[points.length - 1].x} 165 L ${points[0].x} 165 Z` : '';
                    return (
                      <>
                        <svg viewBox="0 0 500 200" className="w-full h-full overflow-visible">
                          <defs>
                            <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#800020" stopOpacity="0.15" />
                              <stop offset="100%" stopColor="#800020" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          {/* Horizontal Grid lines */}
                          <line x1="0" y1="50" x2="500" y2="50" stroke="#f1e6d8" strokeWidth="1" strokeDasharray="4 4" />
                          <line x1="0" y1="100" x2="500" y2="100" stroke="#f1e6d8" strokeWidth="1" strokeDasharray="4 4" />
                          <line x1="0" y1="150" x2="500" y2="150" stroke="#f1e6d8" strokeWidth="1" strokeDasharray="4 4" />
                          
                          {/* Area under line */}
                          {areaPath && <path d={areaPath} fill="url(#salesGrad)" />}

                          {/* Data Line */}
                          {linePath && (
                            <path
                              d={linePath}
                              fill="none"
                              stroke="#800020"
                              strokeWidth="3.5"
                              strokeLinecap="round"
                            />
                          )}

                          {/* Dots */}
                          {points.map((p, idx) => (
                            <g key={idx} className="group/dot cursor-pointer">
                              <circle cx={p.x} cy={p.y} r="5" fill="#d4af37" stroke="#ffffff" strokeWidth="2" />
                              {/* Always visible values or values on hover */}
                              <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="9" className="font-bold fill-charcoal">
                                ₹{salesData[idx].value.toLocaleString('en-IN')}
                              </text>
                            </g>
                          ))}
                        </svg>
                        <div className="flex justify-between text-[8px] sm:text-[9px] text-gray-400 pt-2 font-bold px-1">
                          {salesData.map((d, idx) => (
                            <span key={idx}>{d.month}</span>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Sales By Category SVG Chart */}
              <div className="bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-4">
                <div>
                  <h4 className="font-bold text-sm text-charcoal">Categories Distribution</h4>
                  <span className="text-[10px] font-light text-gray-400">Occasion share of gross receipts (showing active categories)</span>
                </div>
                <div className="h-64 overflow-y-auto pr-1 space-y-3">
                  {(() => {
                    const activeCategories = Object.entries(analytics.sales_by_category || {}).filter(([_, val]) => val > 0);
                    if (activeCategories.length === 0) {
                      return <div className="text-center text-xs text-gray-400 py-12">No active categorized sales recorded.</div>;
                    }
                    return activeCategories.map(([catName, val], idx) => {
                      const colors = ['bg-burgundy', 'bg-gold-rose', 'bg-gold', 'bg-charcoal', 'bg-gray-400'];
                      const color = colors[idx % colors.length];
                      const percent = analytics.total_revenue > 0 ? (val / analytics.total_revenue) * 100 : 0;
                      return (
                        <div key={catName} className="space-y-1">
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-[10px] font-medium text-charcoal truncate flex-1">{catName}</span>
                            <span className="text-[10px] font-bold text-gray-500 whitespace-nowrap">₹{val.toLocaleString('en-IN')} ({percent.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full h-1.5 bg-cream-dark/30 rounded-full overflow-hidden">
                            <div className={`h-full ${color}`} style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>

            {/* Recent Orders Overview */}
            <div className="bg-white rounded-3xl border border-gold-champagne/20 shadow-luxury overflow-hidden">
              <div className="p-6 border-b border-gold-champagne/10 flex justify-between items-center">
                <h4 className="font-bold text-sm text-charcoal font-serif">Recent Operations Queue</h4>
                <button 
                  onClick={() => setActiveTab('orders')}
                  className="flex items-center space-x-1 text-gold text-xs font-bold hover:text-burgundy transition-colors"
                >
                  <span>All Orders</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-light">
                  <thead className="bg-cream-dark/20 text-[10px] uppercase font-bold text-gray-500 border-b border-gold-champagne/10">
                    <tr>
                      <th className="p-4">Order #</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Total</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4">Shipment</th>
                      <th className="p-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold-champagne/10 text-charcoal">
                    {analytics.recent_orders?.slice(0, 5).map((order) => (
                      <tr key={order.id} className="hover:bg-cream-dark/5">
                        <td className="p-4 font-bold">{order.order_number}</td>
                        <td className="p-4 font-semibold">{order.recipient_name}</td>
                        <td className="p-4 font-bold">₹{order.total_amount}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            order.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {order.payment_status}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            order.shipping_status === 'delivered' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {order.shipping_status}
                          </span>
                        </td>
                        <td className="p-4 text-gray-400">{new Date(order.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
              {[
                ['Pending', pendingOrdersCount, 'from-amber-500 to-orange-400'],
                ['Processed', processedOrdersCount, 'from-emerald-500 to-teal-400'],
                ['Refunds', orders.filter((order) => order.refund_status === 'pending').length, 'from-rose-500 to-fuchsia-500'],
                ['Delayed', orders.filter((order) => !['delivered', 'cancelled'].includes(order.shipping_status)).length, 'from-sky-500 to-cyan-400'],
              ].map(([title, value, tone]) => (
                <div key={title} className="admin-surface rounded-[1.5rem] p-5">
                  <div className={`h-2.5 rounded-full bg-gradient-to-r ${tone}`} />
                  <div className="mt-4 text-[10px] uppercase tracking-[0.18em] text-[#6B5E5B] font-bold">{title}</div>
                  <div className="mt-2 text-3xl font-bold text-charcoal">{value}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1.05fr_0.95fr] gap-4">
              <div className="admin-surface rounded-[1.75rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Order operations map</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {ORDER_OPERATIONS.map((operation, index) => (
                    <button
                      key={operation.id}
                      type="button"
                      onClick={() => handleOrderOperation(operation.id)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                        orderOperation === operation.id
                          ? 'ring-2 ring-gold-rose/40 bg-white text-charcoal shadow-lg'
                          : `text-white bg-gradient-to-r ${MANAGEMENT_AREAS[index % MANAGEMENT_AREAS.length].tone}`
                      } admin-chip`}
                    >
                      {operation.label}
                    </button>
                  ))}
                </div>
                <div className="mt-4 rounded-3xl border border-gold-champagne/15 bg-cream-dark/70 p-4 text-sm text-[#4A3E3D] shadow-sm">
                  <div className="font-semibold text-charcoal">Current operation</div>
                  <p className="mt-2 text-xs leading-6">{currentOperation?.hint || 'Use the map to focus order workflow actions.'}</p>
                  <div className="mt-3 flex flex-wrap gap-2 items-center">
                    <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[10px] text-[#5A453F] border border-[#D2B757]/30">
                      Filter: {orderFilter === 'all' ? 'All orders' : orderFilter === 'payment' ? 'Payment issues' : orderFilter === 'shipment' ? 'Shipment updates' : 'Refund queue'}
                    </span>
                    {orderDateRange.start || orderDateRange.end ? (
                      <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-[10px] text-[#5A453F] border border-[#D2B757]/30">
                        Date range: {orderDateRange.start || 'Any'} ↔ {orderDateRange.end || 'Any'}
                      </span>
                    ) : null}
                    {selectedCount > 0 && (
                      <span className="inline-flex items-center rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 px-3 py-1 text-[10px] text-white">
                        {selectedCount} selected for bulk actions
                      </span>
                    )}
                  </div>
                  {orderOperation === 'date-range' && (
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="text-[10px] uppercase tracking-[0.2em] text-[#6B5E5B]">
                        Start date
                        <input
                          type="date"
                          value={orderDateRange.start}
                          onChange={(e) => setOrderDateRange((prev) => ({ ...prev, start: e.target.value }))}
                          className="mt-2 w-full rounded-2xl border border-[#D2B757]/30 bg-white px-3 py-2 text-sm text-charcoal"
                        />
                      </label>
                      <label className="text-[10px] uppercase tracking-[0.2em] text-[#6B5E5B]">
                        End date
                        <input
                          type="date"
                          value={orderDateRange.end}
                          onChange={(e) => setOrderDateRange((prev) => ({ ...prev, end: e.target.value }))}
                          className="mt-2 w-full rounded-2xl border border-[#D2B757]/30 bg-white px-3 py-2 text-sm text-charcoal"
                        />
                      </label>
                    </div>
                  )}
                  {orderOperation === 'bulk-actions' && (
                    <div className="mt-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="text-[10px] uppercase tracking-[0.2em] text-[#6B5E5B]">
                          Update Field
                          <select
                            value={bulkStatusType}
                            onChange={(e) => {
                              const newType = e.target.value;
                              setBulkStatusType(newType);
                              setBulkStatusValue(newType === 'shipping_status' ? 'processing' : 'paid');
                            }}
                            className="mt-2 w-full rounded-2xl border border-[#D2B757]/30 bg-white px-3 py-2 text-xs text-charcoal focus:outline-none"
                          >
                            <option value="shipping_status">Shipping Status</option>
                            <option value="payment_status">Payment Status</option>
                          </select>
                        </label>
                        <label className="text-[10px] uppercase tracking-[0.2em] text-[#6B5E5B]">
                          New Value
                          <select
                            value={bulkStatusValue}
                            onChange={(e) => setBulkStatusValue(e.target.value)}
                            className="mt-2 w-full rounded-2xl border border-[#D2B757]/30 bg-white px-3 py-2 text-xs text-charcoal focus:outline-none"
                          >
                            {bulkStatusType === 'shipping_status' ? (
                              <>
                                <option value="pending">Pending</option>
                                <option value="processing">Processing (Curation)</option>
                                <option value="shipped">Shipped (In Transit)</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </>
                            ) : (
                              <>
                                <option value="pending">Pending</option>
                                <option value="paid">Paid (Authorized)</option>
                                <option value="failed">Failed</option>
                                <option value="refunded">Refunded</option>
                              </>
                            )}
                          </select>
                        </label>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          type="button"
                          disabled={!selectedCount}
                          onClick={async () => {
                            if (!selectedCount) {
                              alert("Please select at least one order.");
                              return;
                            }
                            if (!window.confirm(`Are you sure you want to update ${selectedCount} selected order(s)?`)) return;
                            try {
                              setLoading(true);
                              await Promise.all(
                                selectedOrderIds.map((orderId) => {
                                  const order = orders.find((o) => o.id === orderId);
                                  if (!order) return Promise.resolve();
                                  const payload = {
                                    shipping_status: bulkStatusType === 'shipping_status' ? bulkStatusValue : order.shipping_status,
                                    payment_status: bulkStatusType === 'payment_status' ? bulkStatusValue : order.payment_status,
                                    tracking_code: order.tracking_code,
                                  };
                                  return adminApi.updateOrderStatus(orderId, payload);
                                })
                              );
                              setSelectedOrderIds([]);
                              await loadAllAdminData();
                              alert(`Successfully updated status for ${selectedCount} orders.`);
                            } catch (err) {
                              console.error(err);
                              alert("Failed to perform bulk updates.");
                            } finally {
                              setLoading(false);
                            }
                          }}
                          className="rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 text-white px-4 py-2 text-xs font-bold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Apply Action to {selectedCount} Selected
                        </button>
                        <p className="text-[11px] text-[#6B5E5B] leading-5">
                          Select orders from the table below, choose the status details, and apply the action in batch.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-4 rounded-3xl border border-gold-champagne/15 bg-white/90 p-4 text-xs text-[#5A453F] shadow-sm">
                  <div className="font-semibold text-charcoal">Operations help</div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {ORDER_OPERATIONS.map((operation, index) => (
                      <div key={operation.id} className="rounded-2xl border border-[#E8D7B7] bg-[#FCF6EE] p-3">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[11px] font-semibold text-[#4A3E3D]">{operation.label}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-[0.18em] ${orderOperation === operation.id ? 'text-burgundy' : 'text-[#8C7B6A]'}`}>
                            {orderOperation === operation.id ? 'Active' : 'Guide'}
                          </span>
                        </div>
                        <p className="mt-2 text-[10px] leading-5 text-[#6B5E5B]">{operation.hint}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="admin-surface rounded-[1.75rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Action timeline</h3>
                <div className="mt-4 space-y-3">
                  {[
                    'Shipment changed by admin and stored in action log',
                    'Refund request queued for finance review',
                    'Revert option available for accidental status edits',
                  ].map((item, index) => (
                    <div key={item} className="flex items-start gap-3">
                      <div className={`mt-0.5 h-7 w-7 rounded-xl bg-gradient-to-r ${MANAGEMENT_AREAS[(index + 1) % MANAGEMENT_AREAS.length].tone} text-white flex items-center justify-center text-[11px] font-bold`}>
                        {index + 1}
                      </div>
                      <p className="text-sm text-[#4A3E3D]">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-gold-champagne/20 shadow-luxury overflow-hidden">
              <div className="p-6 border-b border-gold-champagne/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-col space-y-1">
                  <h3 className="font-bold text-sm text-charcoal font-serif">Comprehensive Orders Register</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setOrderSubTab('pending')}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                        orderSubTab === 'pending'
                          ? 'bg-gradient-to-r from-burgundy to-gold-rose text-white border-white/20'
                          : 'border-[#EADEC9] text-[#6B5E5B] hover:text-charcoal bg-white'
                      }`}
                    >
                      Pending Action ({pendingOrdersCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderSubTab('processed')}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                        orderSubTab === 'processed'
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-white border-white/20'
                          : 'border-[#EADEC9] text-[#6B5E5B] hover:text-charcoal bg-white'
                      }`}
                    >
                      Action Taken / Processed ({processedOrdersCount})
                    </button>
                  </div>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search by order number or recipient..."
                    className="w-full bg-white border border-gold-champagne/45 rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-gold-rose shadow-sm"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-light">
                  <thead className="bg-gradient-to-r from-[#f9f1e7] to-[#fdf8f1] text-[10px] uppercase font-bold text-gray-500 border-b border-gold-champagne/10">
                    <tr>
                      <th className="p-4">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-gray-300 text-amber-500 focus:ring-amber-500"
                          checked={selectedCount === filteredOrders.length && filteredOrders.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedOrderIds(filteredOrders.map((order) => order.id));
                            } else {
                              setSelectedOrderIds([]);
                            }
                          }}
                        />
                      </th>
                      <th className="p-4">Order #</th>
                      <th className="p-4">Recipient</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Total Amount</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Ship Status</th>
                      <th className="p-4">Tracking Code</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold-champagne/10 text-charcoal">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#faf3ea] transition-colors">
                        <td className="p-4">
                          <input
                            type="checkbox"
                            checked={selectedOrderIds.includes(order.id)}
                            onChange={() => toggleOrderSelection(order.id)}
                            className="h-4 w-4 rounded border-gray-300 text-amber-500 focus:ring-amber-500"
                          />
                        </td>
                        <td className="p-4 font-bold">{order.order_number}</td>
                        <td className="p-4">
                          <div className="font-semibold">{order.recipient_name}</div>
                          <div className="text-[10px] text-gray-400 max-w-xs truncate">{order.shipping_address}</div>
                        </td>
                        <td className="p-4">{order.recipient_phone}</td>
                        <td className="p-4 font-bold">₹{order.total_amount}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            order.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {order.payment_status}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            order.shipping_status === 'delivered' ? 'bg-emerald-50 text-emerald-600' :
                            order.shipping_status === 'shipped' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {order.shipping_status}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-[10px] text-gray-500">{order.tracking_code || 'N/A'}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => editOrder(order)}
                              className="flex items-center space-x-1 text-burgundy font-bold hover:text-gold bg-white px-3 py-2 rounded-full border border-[#EADEC9] shadow-sm"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Modify</span>
                            </button>
                            <span className="hidden xl:inline-flex text-[10px] uppercase tracking-[0.15em] text-[#6B5E5B] bg-[#F8EEDC] px-2.5 py-1 rounded-full">
                              Live log
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr>
                        <td colSpan="9" className="p-8 text-center text-gray-400 italic">
                          No orders found in this section.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Edit Order Modal */}
            <AnimatePresence>
              {selectedOrder && (
                <div className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white w-full max-w-3xl rounded-3xl shadow-luxury border border-gold-champagne/30 overflow-hidden"
                  >
                    <div className="p-6 border-b border-gold-champagne/10 flex justify-between items-center bg-cream-dark/10">
                      <div>
                        <h4 className="font-serif font-bold text-sm text-charcoal">Update Order Settings</h4>
                        <span className="text-[10px] text-gray-400 font-mono">Order: {selectedOrder.order_number}</span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedOrder(null);
                          setPaymentSectionOpen(false);
                        }}
                        className="text-gray-400 hover:text-charcoal"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gold-champagne/20">
                      {/* Left: Form */}
                      <form onSubmit={saveOrderUpdate} className="p-6 space-y-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Shipping Status</label>
                          <select
                            value={orderForm.shipping_status}
                            onChange={(e) => setOrderForm({ ...orderForm, shipping_status: e.target.value })}
                            className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing (Curation)</option>
                            <option value="shipped">Shipped (In Transit)</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>

                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => setPaymentSectionOpen((v) => !v)}
                            className="w-full flex items-center justify-between bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose"
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                              <DollarSign className="h-3.5 w-3.5 text-gold-rose" />
                              Payment
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                              orderForm.payment_status === 'paid'
                                ? 'bg-emerald-50 text-emerald-600'
                                : orderForm.payment_status === 'failed'
                                  ? 'bg-red-50 text-red-600'
                                  : 'bg-amber-50 text-amber-600'
                            }`}>
                              {orderForm.payment_status || 'pending'}
                            </span>
                          </button>

                          {paymentSectionOpen && (
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Payment Status</label>
                              <select
                                value={orderForm.payment_status}
                                onChange={(e) => setOrderForm({ ...orderForm, payment_status: e.target.value })}
                                className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose"
                              >
                                <option value="pending">Pending</option>
                                <option value="paid">Paid (Authorized)</option>
                                <option value="failed">Failed</option>
                                <option value="refunded">Refunded</option>
                              </select>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Tracking Code / AWB</label>
                          <input
                            type="text"
                            value={orderForm.tracking_code}
                            onChange={(e) => setOrderForm({ ...orderForm, tracking_code: e.target.value })}
                            placeholder="e.g. DELHIVERY12893892"
                            className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-gold-rose text-charcoal font-mono"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl transition-all duration-200 mt-2"
                        >
                          Save Configuration
                        </button>
                      </form>

                      {/* Right: History */}
                      <div className="p-6 space-y-4 max-h-[450px] overflow-y-auto bg-cream-dark/5">
                        <div className="flex flex-wrap gap-2">
                          {[
                            `Order ${selectedOrder.order_number}`,
                            selectedOrder.payment_status || 'pending payment',
                            selectedOrder.shipping_status || 'pending shipment',
                          ].map((item, index) => (
                            <span key={item} className={`rounded-full px-3 py-1.5 text-[10px] text-white bg-gradient-to-r ${MANAGEMENT_AREAS[(index + 1) % MANAGEMENT_AREAS.length].tone} admin-chip`}>
                              {item}
                            </span>
                          ))}
                        </div>
                        <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500 font-serif flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-gold-rose" /> Action History
                        </h5>
                        {selectedOrder.action_logs && selectedOrder.action_logs.length > 0 ? (
                          <div className="space-y-3">
                            {selectedOrder.action_logs.map((log) => (
                              <div key={log.id} className="p-3 bg-white border border-gold-champagne/15 rounded-2xl space-y-1.5 shadow-sm text-[11px]">
                                <div className="flex justify-between items-start">
                                  <span className="font-semibold text-charcoal">{log.admin_name}</span>
                                  <span className="text-[9px] text-gray-400 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                                </div>
                                <div className="text-gray-500 font-light space-y-0.5">
                                  {log.action_type === 'revert' ? (
                                    <span className="text-burgundy font-medium flex items-center gap-1">
                                      <Wand2 className="h-3 w-3" /> Reverted previous action
                                    </span>
                                  ) : (
                                    <>
                                      {log.prev_shipping_status !== log.new_shipping_status && (
                                        <div className="rounded-lg bg-[#FAF6F0] px-2 py-1">Shipment: <span className="line-through">{log.prev_shipping_status}</span> &rarr; <span className="font-semibold text-charcoal">{log.new_shipping_status}</span></div>
                                      )}
                                      {log.prev_payment_status !== log.new_payment_status && (
                                        <div className="rounded-lg bg-[#FAF6F0] px-2 py-1">Payment: <span className="line-through">{log.prev_payment_status}</span> &rarr; <span className="font-semibold text-charcoal">{log.new_payment_status}</span></div>
                                      )}
                                      {log.prev_tracking_code !== log.new_tracking_code && (
                                        <div className="rounded-lg bg-[#FAF6F0] px-2 py-1">Tracking: <span className="line-through">{log.prev_tracking_code || 'None'}</span> &rarr; <span className="font-semibold text-charcoal">{log.new_tracking_code || 'None'}</span></div>
                                      )}
                                    </>
                                  )}
                                </div>
                                {log.is_reverted ? (
                                  <span className="inline-block px-1.5 py-0.5 bg-gray-100 text-gray-400 rounded text-[9px] font-bold">Reverted</span>
                                ) : log.action_type !== 'revert' ? (
                                  <button
                                    type="button"
                                    onClick={() => handleRevertOrderAction(log.id)}
                                    className="text-xs font-bold text-burgundy hover:text-gold flex items-center gap-1 mt-1 transition-colors"
                                  >
                                    <X className="h-3 w-3" /> Undo Action
                                  </button>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-12 text-gray-400 text-xs italic">
                            No modifications logged yet.
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* PRODUCTS MANAGEMENT */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h3 className="font-bold text-sm text-charcoal uppercase tracking-widest">Predefined Catalog Items</h3>
                <p className="text-[10px] text-gray-500 mt-1">Filter, scan, and manage products inside their occasion groups.</p>
              </div>
              <button
                onClick={() => {
                  setSelectedProduct(null);
                  resetProductForm();
                  setProductModalOpen(true);
                }}
                className="flex items-center space-x-2 bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest px-4 py-2.5 rounded-full transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gold-champagne/20 shadow-luxury p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={productFilters.search}
                  onChange={(e) => setProductFilters({ ...productFilters, search: e.target.value })}
                  placeholder="Search products"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl pl-10 pr-3 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                />
              </div>

              <select
                value={productFilters.categoryId}
                onChange={(e) => setProductFilters({ ...productFilters, categoryId: e.target.value })}
                className="bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <select
                value={productFilters.type}
                onChange={(e) => setProductFilters({ ...productFilters, type: e.target.value })}
                className="bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
              >
                <option value="all">All types</option>
                <option value="hamper">Hampers</option>
                <option value="addon">Addons</option>
              </select>
              <select
                value={productFilters.stock}
                onChange={(e) => setProductFilters({ ...productFilters, stock: e.target.value })}
                className="bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
              >
                <option value="all">Any stock</option>
                <option value="in_stock">In stock</option>
                <option value="low_stock">Low stock</option>
                <option value="out_of_stock">Out of stock</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  value={productFilters.minPrice}
                  onChange={(e) => setProductFilters({ ...productFilters, minPrice: e.target.value })}
                  placeholder="Min"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                />
                <input
                  type="number"
                  min="0"
                  value={productFilters.maxPrice}
                  onChange={(e) => setProductFilters({ ...productFilters, maxPrice: e.target.value })}
                  placeholder="Max"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                />
              </div>
            </div>



            <div className="space-y-4">
              {productsByCategory.map(({ category, items, subcategories }) => {
                const isOpen = openCategoryIds.includes(category.id);
                const totalProducts = items.length + (subcategories?.reduce((sum, sub) => sum + sub.items.length, 0) || 0);
                return (
                  <div key={category.id} className="bg-white border border-gold-champagne/20 rounded-2xl shadow-luxury overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenCategoryIds((prev) =>
                          prev.includes(category.id)
                            ? prev.filter((id) => id !== category.id)
                            : [...prev, category.id]
                        )
                      }
                      className="w-full flex items-center justify-between gap-4 p-4 text-left hover:bg-cream-dark/10"
                    >
                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-sm text-charcoal truncate">{category.name}</h4>
                        <p className="text-[10px] text-gray-500">{totalProducts} product{totalProducts !== 1 ? 's' : ''}</p>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-burgundy">
                        {isOpen ? 'Collapse' : 'Expand'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-gold-champagne/10 p-4 space-y-4">
                        {/* Parent category products */}
                        {items.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {items.map((prod) => (
                              <div key={prod.id} className="bg-cream-dark/10 border border-gold-champagne/15 rounded-2xl p-4 flex space-x-4 hover:border-gold-rose/40 transition-colors relative">
                                <div className="relative shrink-0">
                                  <img
                                    src={prod.image_url || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300'}
                                    alt={prod.name}
                                    className="h-24 w-20 object-cover rounded-xl border border-gold-champagne/20"
                                  />
                                  {prod.is_customizable && (
                                    <span className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white p-1 rounded-full shadow-md" title="Customizable on storefront">
                                      <Sparkles className="h-3 w-3" />
                                    </span>
                                  )}
                                </div>
                                <div className="flex-grow flex flex-col justify-between min-w-0">
                                  <div>
                                    <span className="text-[9px] font-bold text-gold-rose uppercase tracking-wider">{prod.type}</span>
                                    <h4 className="font-serif font-semibold text-xs text-charcoal tracking-wide leading-tight">{prod.name}</h4>
                                    <div className="flex items-baseline space-x-1.5 mt-1">
                                      <span className="text-xs font-bold text-burgundy">₹{prod.price}</span>
                                      {prod.discount_price && (
                                        <span className="text-[10px] text-gray-400 line-through">₹{prod.discount_price}</span>
                                      )}
                                    </div>
                                    <div className="text-[10px] text-gray-400 mt-0.5">Stock Remaining: {prod.stock} units</div>
                                  </div>
                                  <div className="flex justify-end space-x-2 pt-2 border-t border-gold-champagne/10 mt-2">
                                    <button
                                      onClick={() => editProduct(prod)}
                                      className="p-1.5 text-gray-400 hover:text-burgundy transition-colors"
                                      title="Edit Details"
                                    >
                                      <Edit3 className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => deleteProduct(prod.id)}
                                      className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors"
                                      title="Delete Product"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Subcategories */}
                        {subcategories && subcategories.length > 0 && (
                          <div className="space-y-3 mt-4">
                            {subcategories.map((sub) => (
                              <div key={sub.category.id} className="bg-cream-light/50 rounded-xl border border-gold-champagne/10 overflow-hidden">
                                <div className="px-3 py-2 bg-cream-dark/20 border-b border-gold-champagne/10">
                                  <h5 className="font-bold text-[10px] text-charcoal">↳ {sub.category.name}</h5>
                                  <p className="text-[9px] text-gray-500">{sub.items.length} product{sub.items.length !== 1 ? 's' : ''}</p>
                                </div>
                                {sub.items.length > 0 ? (
                                  <div className="p-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {sub.items.map((prod) => (
                                      <div key={prod.id} className="bg-white border border-gold-champagne/15 rounded-xl p-3 flex space-x-3 hover:border-gold-rose/40 transition-colors relative">
                                        <div className="relative shrink-0">
                                          <img
                                            src={prod.image_url || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300'}
                                            alt={prod.name}
                                            className="h-20 w-16 object-cover rounded-lg border border-gold-champagne/20"
                                          />
                                          {prod.is_customizable && (
                                            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white p-1 rounded-full shadow-md" title="Customizable on storefront">
                                              <Sparkles className="h-3 w-3" />
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex-grow flex flex-col justify-between min-w-0">
                                          <div>
                                            <span className="text-[8px] font-bold text-gold-rose uppercase tracking-wider">{prod.type}</span>
                                            <h4 className="font-serif font-semibold text-[10px] text-charcoal tracking-wide leading-tight">{prod.name}</h4>
                                            <div className="flex items-baseline space-x-1.5 mt-0.5">
                                              <span className="text-[10px] font-bold text-burgundy">₹{prod.price}</span>
                                              {prod.discount_price && (
                                                <span className="text-[9px] text-gray-400 line-through">₹{prod.discount_price}</span>
                                              )}
                                            </div>
                                            <div className="text-[9px] text-gray-400 mt-0.5">Stock: {prod.stock}</div>
                                          </div>
                                          <div className="flex justify-end space-x-1.5 pt-1.5 border-t border-gold-champagne/10 mt-1">
                                            <button
                                              onClick={() => editProduct(prod)}
                                              className="p-1 text-gray-400 hover:text-burgundy transition-colors"
                                              title="Edit Details"
                                            >
                                              <Edit3 className="h-3.5 w-3.5" />
                                            </button>
                                            <button
                                              onClick={() => deleteProduct(prod.id)}
                                              className="p-1 text-gray-400 hover:text-rose-600 transition-colors"
                                              title="Delete Product"
                                            >
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="p-3 text-center text-[10px] text-gray-400 italic">
                                    No products in this subcategory yet.
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {items.length === 0 && (!subcategories || subcategories.length === 0) && (
                          <div className="py-8 text-center text-xs text-gray-400 italic">
                            No products in this category yet. Click "Add Product" to create one.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredProducts.length === 0 && (
                <div className="bg-white border border-gold-champagne/20 rounded-2xl shadow-luxury p-8 text-center text-xs text-gray-500">
                  No products match the current filters.
                </div>
              )}
            </div>

            <div className="hidden">
              {products.map((prod) => (
                <div key={prod.id} className="bg-white border border-gold-champagne/20 rounded-2xl p-4 flex space-x-4 shadow-luxury hover:border-gold-rose/40 transition-colors relative">
                  <div className="relative shrink-0">
                  <img
                    src={prod.image_url || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300'}
                    alt={prod.name}
                    className="h-24 w-20 object-cover rounded-xl border border-gold-champagne/20"
                  />
                  {prod.is_customizable && (
                    <span className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white p-1 rounded-full shadow-md" title="Customizable on storefront">
                      <Sparkles className="h-3 w-3" />
                    </span>
                  )}
                  </div>
                  <div className="flex-grow flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-gold-rose uppercase tracking-wider">{prod.type}</span>
                      <h4 className="font-serif font-semibold text-xs text-charcoal tracking-wide leading-tight">{prod.name}</h4>
                      <div className="flex items-baseline space-x-1.5 mt-1">
                        <span className="text-xs font-bold text-burgundy">₹{prod.price}</span>
                        {prod.discount_price && (
                          <span className="text-[10px] text-gray-400 line-through">₹{prod.discount_price}</span>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Stock Remaining: {prod.stock} units</div>
                    </div>
                    <div className="flex justify-end space-x-2 pt-2 border-t border-gold-champagne/10 mt-2">
                      <button
                        onClick={() => editProduct(prod)}
                        className="p-1.5 text-gray-400 hover:text-burgundy transition-colors"
                        title="Edit Details"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteProduct(prod.id)}
                        className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Product Create/Edit Modal */}
            <AnimatePresence>
              {productModalOpen && (
                <div className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white w-full max-w-xl rounded-3xl shadow-luxury border border-gold-champagne/30 overflow-hidden my-8"
                  >
                    <div className="p-6 border-b border-gold-champagne/10 flex justify-between items-center bg-cream-dark/10">
                      <h4 className="font-serif font-bold text-sm text-charcoal">
                        {selectedProduct ? `Edit Catalog Details: ${selectedProduct.name}` : 'Assemble New Predefined Hamper/Addon'}
                      </h4>
                      <button onClick={() => { setProductModalOpen(false); setSelectedProduct(null); }} className="text-gray-400 hover:text-charcoal">
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <form onSubmit={saveProduct} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Name</label>
                          <input
                            type="text"
                            required
                            value={productForm.name}
                            onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                            placeholder="e.g. Elegant Birthday Box"
                            className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Type</label>
                          <select
                            value={productForm.type}
                            onChange={(e) => setProductForm({ ...productForm, type: e.target.value })}
                            className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                          >
                            <option value="hamper">Predefined Hamper</option>
                            <option value="addon">Addon Item (For custom box)</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Description</label>
                        <textarea
                          rows="3"
                          value={productForm.description}
                          onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                          placeholder="What premium items are inside this hamper?"
                          className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose resize-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Price (₹)</label>
                          <input
                            type="number"
                            required
                            value={productForm.price}
                            onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                            placeholder="1999"
                            className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Discount Price (₹)</label>
                          <input
                            type="number"
                            value={productForm.discount_price}
                            onChange={(e) => setProductForm({ ...productForm, discount_price: e.target.value })}
                            placeholder="1799"
                            className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Stock Count</label>
                          <input
                            type="number"
                            required
                            value={productForm.stock}
                            onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                            className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Category / Subcategory</label>
                        <select
                          required
                          value={productForm.category_id}
                          onChange={(e) => setProductForm({ ...productForm, category_id: parseInt(e.target.value) })}
                          className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                        >
                          <option value="">Select category...</option>
                          {categories.filter(c => !c.parent_id).map((l1) => {
                            const l2s = categories.filter(c => c.parent_id === l1.id);
                            return (
                              <optgroup key={l1.id} label={`🏷 ${l1.name}`}>
                                {l2s.map((l2) => {
                                  const l3s = categories.filter(c => c.parent_id === l2.id);
                                  if (l3s.length > 0) {
                                    return l3s.map((l3) => (
                                      <option key={l3.id} value={l3.id}>
                                        {l2.name} › {l3.name}
                                      </option>
                                    ));
                                  }
                                  return (
                                    <option key={l2.id} value={l2.id}>
                                      ↳ {l2.name}
                                    </option>
                                  );
                                })}
                              </optgroup>
                            );
                          })}
                        </select>
                        {productForm.category_id && (() => {
                          const selectedCat = categories.find(c => c.id === Number(productForm.category_id));
                          const parentCat = selectedCat?.parent_id ? categories.find(c => c.id === selectedCat.parent_id) : null;
                          const grandParentCat = parentCat?.parent_id ? categories.find(c => c.id === parentCat.parent_id) : null;
                          if (!selectedCat) return null;
                          const breadcrumb = [grandParentCat?.name, parentCat?.name, selectedCat.name].filter(Boolean).join(' › ');
                          return (
                            <p className="text-[9px] text-gold-rose font-medium mt-1">📍 {breadcrumb}</p>
                          );
                        })()}
                      </div>

                      <div className="rounded-xl border border-pink-500/25 bg-pink-500/10 p-4 space-y-2">
                        <label
                          htmlFor="is_customizable"
                          className="flex items-start gap-3 cursor-pointer group"
                        >
                          <input
                            type="checkbox"
                            id="is_customizable"
                            checked={productForm.is_customizable}
                            onChange={(e) =>
                              setProductForm({ ...productForm, is_customizable: e.target.checked })
                            }
                            className="h-4 w-4 mt-0.5 rounded text-pink-500 focus:ring-pink-400 border-pink-300/50"
                          />
                          <div className="flex-1">
                            <span className="flex items-center gap-2 text-sm font-semibold text-white group-hover:text-pink-100">
                              <Wand2 className="h-4 w-4 text-pink-300" />
                              Customizable product
                            </span>
                            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                              When enabled, customers see a sparkle badge on shop cards and can open the box customizer for this item.
                            </p>
                          </div>
                        </label>
                      </div>

                      {/* Image Upload Input */}
                      <div className="space-y-2 border-t border-gold-champagne/10 pt-4">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Product Cover Image</label>
                        <div className="flex items-center space-x-4">
                          <input
                            type="text"
                            value={productForm.image_url}
                            onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                            placeholder="Direct URL or upload file"
                            className="flex-grow bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                          />
                          <div className="relative">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e.target.files[0], 'product')}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <button
                              type="button"
                              disabled={uploading}
                              className="flex items-center space-x-1.5 bg-gold text-charcoal px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-gold-light transition-colors"
                            >
                              <Upload className="h-3.5 w-3.5" />
                              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                            </button>
                          </div>
                        </div>
                        {productForm.image_url && (
                          <img
                            src={productForm.image_url}
                            alt="Preview"
                            className="h-16 w-16 object-cover rounded-xl mt-2 border border-gold"
                          />
                        )}
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl shadow-luxury hover:shadow-luxury-lg transition-all duration-200 mt-4"
                      >
                        Publish Catalog Specifications
                      </button>
                    </form>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* CATEGORY MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h3 className="font-bold text-sm text-charcoal uppercase tracking-widest">Categories & Subcategories</h3>
                <p className="text-[10px] text-gray-500 mt-1">
                  3-level hierarchy: <span className="font-bold text-burgundy">L1 Parent</span> →
                  <span className="font-bold text-gold-rose"> L2 Group</span> →
                  <span className="font-bold text-charcoal/70"> L3 Leaf</span>.
                  Products live at the leaf level for precise filtering.
                </p>
              </div>
              <button
                onClick={() => { resetCategoryForm(); }}
                className="flex items-center space-x-2 bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest px-4 py-2.5 rounded-full transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                <span>Add Category</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* FORM */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-sm text-charcoal font-serif">
                      {selectedCategory ? 'Edit Category' : 'Create Category'}
                    </h3>
                    {selectedCategory ? (
                      <p className="text-[10px] text-gray-500 mt-1">
                        Editing: <span className="font-bold text-burgundy">{selectedCategory.name}</span>
                        {' '}(<span className="font-mono text-[9px]">{selectedCategory.slug}</span>)
                      </p>
                    ) : (
                      <p className="text-[10px] text-gray-500 mt-1">Choose a parent to create a subcategory group (L2) or leaf item (L3). Leave blank for a top-level category (L1).</p>
                    )}
                  </div>
                  {selectedCategory && (
                    <button type="button" onClick={resetCategoryForm} className="text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-burgundy">Clear</button>
                  )}
                </div>

                <form onSubmit={saveCategory} className="space-y-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Name *</label>
                    <input type="text" required value={categoryForm.name}
                      onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                      placeholder="e.g. Cakes, Flowers n Cakes"
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    />
                  </div>

                  {/* Parent Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Parent Category</label>
                    <select value={categoryForm.parent_id || ''}
                      onChange={(e) => setCategoryForm({ ...categoryForm, parent_id: e.target.value ? parseInt(e.target.value) : '' })}
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    >
                      <option value="">None — Create a Top-Level (L1) Category</option>
                      <optgroup label="── Under a Top-Level Category (creates L2 group)">
                        {categories
                          .filter(c => !c.parent_id && c.id !== selectedCategory?.id)
                          .map((c) => (
                            <option key={c.id} value={c.id}>🏷 {c.name}</option>
                          ))}
                      </optgroup>
                      <optgroup label="── Under a Subcategory Group (creates L3 leaf item)">
                        {categories
                          .filter(c => c.parent_id && c.id !== selectedCategory?.id)
                          .filter(c => {
                            // Only L2 categories (children of L1, not L3 themselves)
                            const parent = categories.find(p => p.id === c.parent_id);
                            return parent && !parent.parent_id;
                          })
                          .map((c) => {
                            const l1 = categories.find(p => p.id === c.parent_id);
                            return (
                              <option key={c.id} value={c.id}>
                                {l1?.name} › {c.name}
                              </option>
                            );
                          })}
                      </optgroup>
                    </select>
                    {categoryForm.parent_id && (() => {
                      const parentCat = categories.find(c => c.id === Number(categoryForm.parent_id));
                      const grandParent = parentCat?.parent_id ? categories.find(c => c.id === parentCat.parent_id) : null;
                      const level = grandParent ? 'L3 Leaf Item' : 'L2 Subcategory Group';
                      const breadcrumb = [grandParent?.name, parentCat?.name].filter(Boolean).join(' › ');
                      return (
                        <p className="text-[9px] text-gold-rose font-medium">
                          📍 Will be created as <strong>{level}</strong> under: {breadcrumb}
                        </p>
                      );
                    })()}
                  </div>

                  {/* Mega Menu Column — only relevant for subcategories */}
                  {categoryForm.parent_id && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Mega-Menu Column (Homepage Birthday Dropdown)</label>
                      <select value={categoryForm.mega_menu_group || ''}
                        onChange={(e) => setCategoryForm({ ...categoryForm, mega_menu_group: e.target.value })}
                        className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                      >
                        <option value="">— Not shown in mega-menu —</option>
                        <option value="must-haves">Must Haves</option>
                        <option value="prime-picks">Prime Picks</option>
                        <option value="personal-picks">Personal Picks</option>
                        <option value="gifts-for">Gifts For</option>
                        <option value="age-perfect">Age Perfect</option>
                        <option value="unique">Unique</option>
                        <option value="price-wise">Price Wise</option>
                      </select>
                      <p className="text-[9px] text-gray-400">Choose which column this subcategory appears under in the Birthday hover mega-menu on the homepage.</p>
                    </div>
                  )}

                  {/* New badge */}
                  {categoryForm.parent_id && (
                    <label className="flex items-center gap-3 cursor-pointer p-3 bg-amber-50 rounded-xl border border-amber-200">
                      <input type="checkbox" checked={categoryForm.is_badge_new}
                        onChange={(e) => setCategoryForm({ ...categoryForm, is_badge_new: e.target.checked })}
                        className="h-4 w-4 rounded text-amber-500"
                      />
                      <div>
                        <span className="text-xs font-bold text-amber-700">Show "New" badge</span>
                        <p className="text-[9px] text-amber-600">Displays a gold "New" badge next to this item in the mega-menu.</p>
                      </div>
                    </label>
                  )}

                  {/* Occasion Group */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Occasion Group (for product filtering)</label>
                    <select value={categoryForm.occasion_group}
                      onChange={(e) => setCategoryForm({ ...categoryForm, occasion_group: e.target.value })}
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    >
                      <option value="">None</option>
                      {OCCASION_CATEGORY_LIBRARY.map((group) => (
                        <option key={group.groupSlug} value={group.groupSlug}>{group.groupTitle}</option>
                      ))}
                    </select>
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Description</label>
                    <textarea rows="2" value={categoryForm.description}
                      onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                      placeholder="Short description"
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose resize-none"
                    />
                  </div>

                  {/* Image */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Image URL</label>
                    <div className="flex items-center space-x-3">
                      <input type="text" value={categoryForm.image_url}
                        onChange={(e) => setCategoryForm({ ...categoryForm, image_url: e.target.value })}
                        placeholder="https://... or upload"
                        className="flex-grow bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                      />
                      <div className="relative shrink-0">
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files[0], 'category')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <button type="button" disabled={uploading} className="flex items-center space-x-1.5 bg-gold text-charcoal px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-gold-light transition-colors">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                        </button>
                      </div>
                    </div>
                    {categoryForm.image_url && <img src={categoryForm.image_url} alt="preview" className="h-14 w-14 object-cover rounded-xl border border-gold-champagne/30 mt-1" />}
                  </div>

                  <button type="submit" className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-3 rounded-xl shadow-luxury transition-all duration-200">
                    {selectedCategory ? 'Update Category' : 'Create Category'}
                  </button>
                </form>
              </div>

              {/* LIST — 3-Level Tree */}
              <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-charcoal font-serif">Category Hierarchy</h3>
                    <p className="text-[10px] text-gray-500 mt-0.5">
                      {categories.filter(c => !c.parent_id).length} top-level &middot;
                      {' '}{categories.filter(c => c.parent_id && !categories.find(p => p.id === c.parent_id)?.parent_id ? false : c.parent_id && categories.find(p => p.id === c.parent_id) && !categories.find(p => p.id === c.parent_id).parent_id).length} groups &middot;
                      {' '}{categories.length} total
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {categories.filter(c => !c.parent_id).map((l1) => {
                    const l2s = categories.filter(c => c.parent_id === l1.id);
                    const l3Count = l2s.reduce((sum, l2) => sum + categories.filter(c => c.parent_id === l2.id).length, 0);
                    const directProds = products.filter(p => p.category_id === l1.id).length;
                    const totalProds = directProds + l2s.reduce((sum, l2) => {
                      const l3s = categories.filter(c => c.parent_id === l2.id);
                      return sum + products.filter(p => p.category_id === l2.id).length +
                             l3s.reduce((s, l3) => s + products.filter(p => p.category_id === l3.id).length, 0);
                    }, 0);
                    return (
                      <div key={l1.id} className="rounded-2xl border border-gold-champagne/15 bg-cream-dark/10 overflow-hidden">
                        {/* L1 row */}
                        <div className="flex items-center gap-3 p-4 bg-white">
                          <img
                            src={l1.image_url || 'https://placehold.co/60x60/800020/ffffff?text=L1'}
                            alt="" className="h-12 w-12 object-cover rounded-xl border border-gold-champagne/20 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[8px] font-bold uppercase tracking-wider bg-burgundy text-white px-2 py-0.5 rounded-full">L1</span>
                              <h4 className="font-bold text-xs text-charcoal">{l1.name}</h4>
                              <span className="text-[8px] font-mono text-gray-400">/{l1.slug}</span>
                            </div>
                            <p className="text-[9px] text-gray-400 mt-0.5">
                              {l2s.length} groups &middot; {l3Count} leaves &middot; {totalProds} products
                            </p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button type="button" onClick={() => editCategory(l1)} className="p-2 text-gray-400 hover:text-burgundy transition-colors" title="Edit L1">
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button type="button" onClick={() => deleteCategory(l1)} className="p-2 text-gray-400 hover:text-rose-600 transition-colors" title="Delete L1">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* L2 groups */}
                        {l2s.length > 0 && (
                          <div className="border-t border-gold-champagne/10 divide-y divide-gold-champagne/10">
                            {l2s.map((l2) => {
                              const l3s = categories.filter(c => c.parent_id === l2.id);
                              const l2Prods = products.filter(p => p.category_id === l2.id).length;
                              const l3Prods = l3s.reduce((s, l3) => s + products.filter(p => p.category_id === l3.id).length, 0);
                              const isL2Open = openCategoryIds.includes(l2.id);
                              const COLUMN_LABELS = {
                                'must-haves': 'Must Haves', 'prime-picks': 'Prime Picks',
                                'personal-picks': 'Personal Picks', 'gifts-for': 'Gifts For',
                                'age-perfect': 'Age Perfect', 'unique': 'Unique', 'price-wise': 'Price Wise'
                              };
                              return (
                                <div key={l2.id} className="bg-cream-light/30">
                                  {/* L2 row */}
                                  <div className="flex items-center gap-2 px-4 py-2.5 hover:bg-cream-light/60 transition-colors">
                                    <div className="w-1 h-7 rounded-full bg-gold-rose/60 shrink-0 ml-2" />
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="text-[8px] font-bold uppercase bg-gold-rose/20 text-gold-rose px-1.5 py-0.5 rounded-full">L2</span>
                                        <span className="font-semibold text-[11px] text-charcoal">{l2.name}</span>
                                        {l2.is_badge_new && <span className="bg-amber-400 text-amber-900 text-[8px] font-bold px-1.5 py-0.5 rounded-full">NEW</span>}
                                        {l2.mega_menu_group && (
                                          <span className="bg-burgundy/10 text-burgundy text-[8px] font-bold px-2 py-0.5 rounded-full">{COLUMN_LABELS[l2.mega_menu_group] || l2.mega_menu_group}</span>
                                        )}
                                      </div>
                                      <p className="text-[9px] text-gray-400">
                                        {l3s.length} leaves &middot; {l2Prods + l3Prods} products &middot; {l2.slug}
                                      </p>
                                    </div>
                                    <div className="flex gap-1 shrink-0 items-center">
                                      {l3s.length > 0 && (
                                        <button
                                          type="button"
                                          onClick={() => setOpenCategoryIds(prev =>
                                            prev.includes(l2.id) ? prev.filter(id => id !== l2.id) : [...prev, l2.id]
                                          )}
                                          className="text-[9px] font-bold uppercase text-gold-rose hover:text-burgundy px-2 py-1 rounded-lg bg-gold-rose/10 transition-colors"
                                        >
                                          {isL2Open ? 'Hide' : `+${l3s.length}`}
                                        </button>
                                      )}
                                      <button type="button" onClick={() => editCategory(l2)} className="p-1.5 text-gray-400 hover:text-burgundy transition-colors" title="Edit L2">
                                        <Edit3 className="h-3.5 w-3.5" />
                                      </button>
                                      <button type="button" onClick={() => deleteCategory(l2)} className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors" title="Delete L2">
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* L3 leaves — collapsible chip view */}
                                  {isL2Open && l3s.length > 0 && (
                                    <div className="border-t border-gold-champagne/10 bg-white/60">
                                      <div className="px-4 py-2.5 flex flex-wrap gap-1.5">
                                        {l3s.map((l3) => {
                                          const l3ProdCt = products.filter(p => p.category_id === l3.id).length;
                                          const isEditing = selectedCategory?.id === l3.id;
                                          return (
                                            <div
                                              key={l3.id}
                                              className={`inline-flex items-center gap-1 border rounded-xl px-2.5 py-1.5 text-[10px] transition-all group ${
                                                isEditing
                                                  ? 'bg-burgundy text-white border-burgundy shadow-md'
                                                  : 'bg-cream-light/80 text-charcoal border-gold-champagne/25 hover:border-gold-rose/50'
                                              }`}
                                            >
                                              <span className="text-[7px] font-bold uppercase opacity-60">L3</span>
                                              <span className="font-medium leading-none">{l3.name}</span>
                                              {l3ProdCt > 0 && (
                                                <span className={`text-[7px] font-bold px-1 rounded-full ml-0.5 ${
                                                  isEditing ? 'bg-white/20 text-white' : 'bg-burgundy/10 text-burgundy'
                                                }`}>
                                                  {l3ProdCt}p
                                                </span>
                                              )}
                                              <button
                                                type="button"
                                                onClick={() => editCategory(l3)}
                                                className={`ml-0.5 p-0.5 rounded transition-colors ${
                                                  isEditing ? 'text-white/80 hover:text-white' : 'text-gray-400 hover:text-burgundy'
                                                }`}
                                                title={`Edit: ${l3.name}`}
                                              >
                                                <Edit3 className="h-2.5 w-2.5" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => deleteCategory(l3)}
                                                className={`p-0.5 rounded transition-colors ${
                                                  isEditing ? 'text-white/80 hover:text-rose-200' : 'text-gray-400 hover:text-rose-600'
                                                }`}
                                                title={`Delete: ${l3.name}`}
                                              >
                                                <Trash2 className="h-2.5 w-2.5" />
                                              </button>
                                            </div>
                                          );
                                        })}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => { resetCategoryForm(); setCategoryForm(f => ({ ...f, parent_id: l2.id })); }}
                                        className="w-full flex items-center gap-2 px-5 py-1.5 text-[10px] font-semibold text-gold-rose hover:bg-gold-rose/5 border-t border-gold-champagne/10 transition-colors"
                                      >
                                        <Plus className="h-3 w-3" /> Add leaf to "{l2.name}"
                                      </button>
                                    </div>
                                  )}

                                  {/* Show add-leaf button even when L2 is collapsed (no L3s yet) */}
                                  {!isL2Open && l3s.length === 0 && (
                                    <div className="border-t border-gold-champagne/10 bg-white/40">
                                      <button
                                        type="button"
                                        onClick={() => { resetCategoryForm(); setCategoryForm(f => ({ ...f, parent_id: l2.id })); }}
                                        className="w-full flex items-center gap-2 px-5 py-1.5 text-[10px] font-semibold text-gold-rose/70 hover:text-gold-rose hover:bg-gold-rose/5 transition-colors"
                                      >
                                        <Plus className="h-3 w-3" /> Add first leaf item to "{l2.name}"
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Add L2 group quick button */}
                        <button
                          type="button"
                          onClick={() => { resetCategoryForm(); setCategoryForm(f => ({ ...f, parent_id: l1.id })); }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-[10px] font-semibold text-burgundy hover:bg-burgundy/5 border-t border-gold-champagne/10 transition-colors"
                        >
                          <Plus className="h-3 w-3" /> Add subcategory group to {l1.name}
                        </button>
                      </div>
                    );
                  })}
                  {categories.length === 0 && (
                    <div className="text-center text-xs text-gray-400 py-12 italic">
                      No categories yet. Create the first one using the form.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}






        {/* OCCASION PANELS MANAGEMENT */}
        {activeTab === 'occasion-panels' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury space-y-4">
              <div>
                <h3 className="font-bold text-sm text-charcoal font-serif">Edit Occasion Panel</h3>
                <p className="text-[10px] text-gray-500 mt-1">Update the homepage panels and the dedicated occasion pages.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {occasionGroups.map((group) => (
                  <button
                    key={group.slug}
                    type="button"
                    onClick={() => editOccasionPanel(group.slug)}
                    className={`px-3 py-2 rounded-full text-[10px] font-semibold uppercase tracking-widest border ${
                      selectedOccasionSlug === group.slug
                        ? 'bg-burgundy text-white border-burgundy'
                        : 'bg-cream-light text-charcoal border-gold-champagne/40'
                    }`}
                  >
                    {group.title}
                  </button>
                ))}
              </div>

              <form onSubmit={saveOccasionPanel} className="space-y-4">
                <input
                  type="text"
                  value={occasionForm.slug}
                  onChange={(e) => setOccasionForm({ ...occasionForm, slug: e.target.value })}
                  placeholder="panel-slug"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs"
                />
                <input
                  type="text"
                  value={occasionForm.title}
                  onChange={(e) => setOccasionForm({ ...occasionForm, title: e.target.value })}
                  placeholder="Personal & Relationships"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs"
                />
                <textarea
                  rows="2"
                  value={occasionForm.subtitle}
                  onChange={(e) => setOccasionForm({ ...occasionForm, subtitle: e.target.value })}
                  placeholder="Short subtitle"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs resize-none"
                />
                <textarea
                  rows="3"
                  value={occasionForm.intro}
                  onChange={(e) => setOccasionForm({ ...occasionForm, intro: e.target.value })}
                  placeholder="Intro paragraph"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs resize-none"
                />
                <input
                  type="url"
                  value={occasionForm.hero}
                  onChange={(e) => setOccasionForm({ ...occasionForm, hero: e.target.value })}
                  placeholder="Hero image URL"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs"
                />
                <input
                  type="text"
                  value={occasionForm.accent}
                  onChange={(e) => setOccasionForm({ ...occasionForm, accent: e.target.value })}
                  placeholder="from-rose-500/90 via-burgundy/80 to-charcoal/80"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs"
                />
                <textarea
                  rows="7"
                  value={occasionForm.featuredText}
                  onChange={(e) => setOccasionForm({ ...occasionForm, featuredText: e.target.value })}
                  placeholder="Featured idea per line as: Item name | short hint"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs resize-none"
                />
                <textarea
                  rows="10"
                  value={occasionForm.itemsText}
                  onChange={(e) => setOccasionForm({ ...occasionForm, itemsText: e.target.value })}
                  placeholder="One occasion item per line"
                  className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs resize-none"
                />
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 bg-burgundy text-white px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-widest">
                    Save Panel
                  </button>
                  <button type="button" onClick={resetOccasionPanels} className="flex-1 border border-gold-champagne/40 px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-widest">
                    Reset Defaults
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gold-champagne/20 shadow-luxury space-y-4">
              <h3 className="font-bold text-sm text-charcoal font-serif">Preview of Managed Panels</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {occasionGroups.map((group) => (
                  <div key={group.slug} className="rounded-2xl overflow-hidden border border-gold-champagne/20 bg-cream-light shadow-sm">
                    <img src={group.hero} alt={group.title} className="h-32 w-full object-cover" />
                    <div className="p-4 space-y-2">
                      <p className="text-[10px] uppercase tracking-widest text-gold-rose font-bold">/{group.slug}</p>
                      <h4 className="font-serif text-lg font-bold text-charcoal">{group.title}</h4>
                      <p className="text-xs text-gray-500">{group.subtitle}</p>
                      <p className="text-[10px] text-gray-400">{group.items.length} moments, {group.featured?.length || 0} featured ideas</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMIZER OPTIONS */}
        {activeTab === 'customizer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Create form */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-6">
              <h3 className="font-bold text-sm text-charcoal font-serif border-b border-gold-champagne/10 pb-2">
                Deploy Customizer Option
              </h3>
              <p className="text-[10px] text-gray-500 mb-4 mt-2">Add new Box Styles, Wrap Ribbons, Greeting Cards, or Fillings here. They will instantly appear on the public Customizer page.</p>

              <form onSubmit={saveCustomizerOption} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Option Name</label>
                  <input
                    type="text"
                    required
                    value={customizerForm.name}
                    onChange={(e) => setCustomizerForm({ ...customizerForm, name: e.target.value })}
                    placeholder="e.g. Royal Red Satin Ribbon"
                    className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Option category</label>
                    <select
                      value={customizerForm.category}
                      onChange={(e) => setCustomizerForm({ ...customizerForm, category: e.target.value })}
                      className="admin-select w-full border border-white/12 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30"
                    >
                      {CUSTOMIZER_CATEGORY_GROUPS.map((group) => (
                        <optgroup key={group.group} label={group.group}>
                          {group.categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      {getCustomizerCategoryMeta(customizerForm.category).group === 'Box contents'
                        ? 'Inside the box — chocolates, fillers, add-ons'
                        : 'How the gift is wrapped and presented'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Additional Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={customizerForm.price}
                      onChange={(e) => setCustomizerForm({ ...customizerForm, price: e.target.value })}
                      placeholder="150"
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    />
                  </div>
                </div>

                {/* Upload */}
                <div className="space-y-2 border-t border-gold-champagne/10 pt-4">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Asset Representation Photo</label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="text"
                      value={customizerForm.image_url}
                      onChange={(e) => setCustomizerForm({ ...customizerForm, image_url: e.target.value })}
                      placeholder="Image URL"
                      className="flex-grow bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    />
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e.target.files[0], 'customizer')}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        className="bg-gold text-charcoal px-3 py-2.5 rounded-xl text-xs font-bold hover:bg-gold-light"
                      >
                        Upload
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl shadow-luxury transition-all duration-200"
                >
                  Activate Option
                </button>
              </form>
            </div>

            {/* List — grouped by category */}
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-6">
              <div>
                <h3 className="font-bold text-sm text-charcoal font-serif">Active customizer components</h3>
                <p className="text-[10px] text-gray-500 mt-1">
                  Grouped by packaging & presentation vs box fillings
                </p>
              </div>

              {customizerByGroup.map((group) => (
                <div key={group.group} className="space-y-3">
                  <div className="border-b border-white/10 pb-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300/90">{group.group}</h4>
                    <p className="text-[10px] text-slate-500">{group.description}</p>
                  </div>

                  {group.sections.map((section) => (
                    <div key={section.id} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${section.badgeClass}`}
                        >
                          {section.shortLabel}
                        </span>
                        <span className="text-[10px] text-slate-500">{section.label}</span>
                        <span className="text-[10px] text-slate-600">({section.items.length})</span>
                      </div>

                      {section.items.length === 0 ? (
                        <p className="text-[10px] text-slate-600 italic pl-1 py-2">No items in this category yet.</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {section.items.map((opt) => (
                            <div
                              key={opt.id}
                              className="flex items-center space-x-3 bg-cream-dark/15 p-3 rounded-2xl border border-gold-champagne/10 justify-between"
                            >
                              <div className="flex items-center space-x-3 min-w-0">
                                <img
                                  src={opt.image_url || 'https://placehold.co/100x100/800020/ffffff?text=Item'}
                                  alt=""
                                  className="h-12 w-12 flex-shrink-0 object-cover rounded-xl border border-gold-champagne/20"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://placehold.co/100x100/800020/ffffff?text=Item';
                                  }}
                                />
                                <div className="flex flex-col justify-center min-w-0">
                                  <h5 className="font-bold text-[11px] text-charcoal leading-tight truncate">{opt.name}</h5>
                                  <span className="text-[10px] font-bold text-amber-400/90">₹{opt.price}</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteCustomizerOption(opt.id)}
                                className="text-gray-400 hover:text-rose-400 p-1 shrink-0"
                                title="Remove"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}

              {customizerOptions.length === 0 && (
                <p className="text-center text-xs text-gray-500 py-8">No customizer options yet. Add one using the form.</p>
              )}
            </div>
          </div>
        )}

        {/* CUSTOMER RECORDS */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-[1.05fr_0.95fr] gap-4">
              <div className="admin-surface rounded-[1.75rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Customer timeline view</h3>
                <div className="mt-4 space-y-3">
                  {[
                    'Signup and verification',
                    'Login, device, and OTP activity',
                    'Orders, carts, and wishlist activity',
                    'Refunds, support, and escalations',
                    'Profile updates and delete/restore events',
                  ].map((item, index) => (
                    <div key={item} className="flex items-start gap-3">
                      <div className={`mt-0.5 h-7 w-7 rounded-xl bg-gradient-to-r ${MANAGEMENT_AREAS[index % MANAGEMENT_AREAS.length].tone} text-white flex items-center justify-center text-[11px] font-bold`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-sm text-[#4A3E3D]">{item}</p>
                        <p className="text-[10px] text-[#6B5E5B] mt-0.5">Audit-ready entry for the admin profile timeline.</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-surface rounded-[1.75rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Search and segmentation</h3>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    'Latest login',
                    'Highest spending',
                    'Inactive 30+ days',
                    'High return users',
                    'Abandoned cart users',
                    'Region / state / city',
                  ].map((item) => (
                    <span key={item} className="rounded-full bg-[#EEF7FF] px-3 py-2 text-[11px] text-[#234D74] admin-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <div className="admin-surface rounded-[1.5rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Customer profile coverage</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    'Full profile identity',
                    'Contact and unique ID',
                    'Saved addresses and defaults',
                    'Device, login, and OTP logs',
                    'Activity, notes, and tags',
                  ].map((item) => (
                    <span key={item} className="rounded-full bg-[#EEF7FF] px-3 py-1.5 text-[11px] text-[#234D74] admin-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="admin-surface rounded-[1.5rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Customer risk and segmentation</h3>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[
                    ['VIP', customers.filter((c) => (c.total_spent || 0) >= 5000).length],
                    ['New', customers.filter((c) => (c.order_count || 0) === 0).length],
                    ['Repeat', customers.filter((c) => (c.order_count || 0) > 1).length],
                    ['Need review', Math.max(0, customers.length - customers.filter((c) => (c.order_count || 0) > 0).length)],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-2xl bg-white px-4 py-3 border border-[#EADEC9] shadow-sm">
                      <div className="text-[10px] uppercase tracking-[0.16em] text-[#6B5E5B] font-bold">{label}</div>
                      <div className="mt-1 text-xl font-bold text-charcoal">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gold-champagne/20 shadow-luxury overflow-hidden">
              <div className="p-6 border-b border-gold-champagne/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-sm text-charcoal">Customer registry</h3>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Track sign-ups, order history, device patterns, and lifetime spend.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['VIP', 'Blocked', 'Suspicious', 'Repeat', 'Inactive'].map((item, index) => (
                    <span key={item} className={`rounded-full px-3 py-1.5 text-[11px] text-white bg-gradient-to-r ${MANAGEMENT_AREAS[(index + 2) % MANAGEMENT_AREAS.length].tone} admin-chip`}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-light">
                  <thead className="bg-gradient-to-r from-[#f9f1e7] to-[#fdf8f1] text-[10px] uppercase font-bold text-gray-500 border-b border-gold-champagne/10">
                    <tr>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4">Joined</th>
                      <th className="p-4">Orders</th>
                      <th className="p-4">Total spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold-champagne/10 text-charcoal">
                    {customers.map((c) => (
                      <tr key={c.id} className="hover:bg-[#faf3ea] transition-colors">
                        <td className="p-4">
                          <div className="font-semibold">{c.full_name}</div>
                          <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                            <Mail className="h-3 w-3" />
                            {c.email}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="rounded-full bg-[#F8EEDC] px-2.5 py-1 text-[10px] text-[#4A3E3D]">
                              ID {c.id}
                            </span>
                            <span className="rounded-full bg-[#EEF7FF] px-2.5 py-1 text-[10px] text-[#234D74]">
                              {c.order_count || 0} orders
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-gray-400">
                          {c.phone ? (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {c.phone}
                            </span>
                          ) : (
                            '—'
                          )}
                          <div className="mt-2 text-[10px] text-[#6B5E5B]">Masked access available for limited roles</div>
                        </td>
                        <td className="p-4 text-gray-400">
                          {new Date(c.created_at).toLocaleDateString()}
                        </td>
                        <td className="p-4 font-bold">{c.order_count}</td>
                        <td className="p-4 font-bold text-amber-400/90">
                          ₹{c.total_spent.toLocaleString('en-IN')}
                          <div className="mt-2 text-[10px] text-[#6B5E5B]">LTV / spend tier visible to finance and super admins</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {customers.length === 0 && (
                  <p className="text-center text-xs text-gray-500 py-12">No customer accounts yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'fraud' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {[
                { title: 'Suspicious logins', value: '12', note: 'Multi-device, IP, OTP, and location anomalies', tone: 'from-rose-500 to-fuchsia-500' },
                { title: 'Refund watchlist', value: '08', note: 'Patterns, reversals, and repeat disputes', tone: 'from-amber-500 to-orange-400' },
                { title: 'COD restrictions', value: '05', note: 'Blacklisted or limited cash-on-delivery users', tone: 'from-violet-500 to-indigo-500' },
              ].map((item) => (
                <div key={item.title} className="admin-surface rounded-[1.5rem] p-5">
                  <div className={`h-2.5 rounded-full bg-gradient-to-r ${item.tone}`} />
                  <div className="mt-4 text-[10px] uppercase tracking-[0.18em] text-[#6B5E5B] font-bold">{item.title}</div>
                  <div className="mt-2 text-3xl font-bold text-charcoal">{item.value}</div>
                  <p className="mt-2 text-sm text-[#6B5E5B]">{item.note}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="admin-surface rounded-[1.5rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Fraud rules and controls</h3>
                <div className="mt-4 space-y-3">
                  {[
                    'Block accounts and suspicious device/IP patterns',
                    'Freeze wallet usage until manual review',
                    'Restrict COD for repeat cancellations',
                    'Add fraud, VIP, or high-priority customer tags',
                    'Log admin remarks for every override or hold',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3 rounded-2xl bg-white p-3 border border-[#EADEC9]">
                      <Check className="h-4 w-4 text-emerald-600 mt-0.5" />
                      <p className="text-sm text-[#4A3E3D]">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-surface rounded-[1.5rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Risk signals to surface</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    'Fake account clusters',
                    'Coupon abuse',
                    'Bot-like order spikes',
                    'High return ratio',
                    'Failed OTP loops',
                    'Repeated COD cancellations',
                    'Payment fraud attempts',
                    'Device blacklist hits',
                  ].map((item) => (
                    <span key={item} className="rounded-full bg-[#FFF0F1] px-3 py-1.5 text-[11px] text-[#7A2430] admin-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="space-y-6">
            <div className="admin-surface rounded-[1.5rem] p-5">
              <h3 className="text-sm font-bold text-charcoal">Audit log and rollback model</h3>
              <p className="mt-2 text-sm text-[#6B5E5B] max-w-3xl">
                Every sensitive change should record who changed it, the old and new values, the reason, the admin IP, and whether it can be reverted from trash, archived records, or soft-delete storage.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {[
                ['Rollback-ready', 'Order updates, refunds, shipment edits, and cancellations'],
                ['Soft delete', 'Move removed customers and orders into recovery storage'],
                ['Role gates', 'Separate access for support, finance, marketing, and ops'],
              ].map(([title, text]) => (
                <div key={title} className="admin-surface rounded-[1.5rem] p-5">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#6B5E5B] font-bold">{title}</div>
                  <p className="mt-2 text-sm text-[#4A3E3D]">{text}</p>
                </div>
              ))}
            </div>
            <div className="admin-surface rounded-[1.5rem] overflow-hidden">
              <div className="p-5 border-b border-[#EADEC9]">
                <h3 className="text-sm font-bold text-charcoal">Suggested audit trail fields</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 p-5">
                {[
                  'Who changed what',
                  'Before and after values',
                  'Exact timestamp',
                  'Admin IP address',
                  'Action reason',
                  'Restore / undo option',
                  'Trash and archive state',
                  'Sensitive field mask level',
                ].map((item) => (
                  <div key={item} className="rounded-2xl bg-white border border-[#EADEC9] px-4 py-3 text-sm text-[#4A3E3D] shadow-sm">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'support' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="admin-surface rounded-[1.5rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Support operations</h3>
                <div className="mt-4 space-y-3">
                  {[
                    'Ticket history and escalation timeline',
                    'Refund disputes and internal remarks',
                    'Chat, call, and email history',
                    'Shipment alerts and payment reminders',
                  ].map((item) => (
                    <div key={item} className="rounded-2xl bg-white border border-[#EADEC9] px-4 py-3 text-sm text-[#4A3E3D]">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-surface rounded-[1.5rem] p-5">
                <h3 className="text-sm font-bold text-charcoal">Messaging controls</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    'Notifications',
                    'WhatsApp alerts',
                    'Promotional offers',
                    'Shipment updates',
                    'Account alerts',
                    'Order delay notices',
                  ].map((item) => (
                    <span key={item} className="rounded-full bg-[#EEF7FF] px-3 py-1.5 text-[11px] text-[#234D74] admin-chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                'Total spend',
                'Average order value',
                'Lifetime value',
                'Return percentage',
                'Order frequency',
                'Preferred payment method',
              ].map((item, index) => (
                <div key={item} className="admin-surface rounded-[1.5rem] p-5">
                  <div className={`h-2.5 rounded-full bg-gradient-to-r ${MANAGEMENT_AREAS[index % MANAGEMENT_AREAS.length].tone}`} />
                  <p className="mt-4 text-[10px] uppercase tracking-[0.18em] text-[#6B5E5B] font-bold">{item}</p>
                  <p className="mt-2 text-sm text-[#4A3E3D]">
                    Use this panel for business growth reporting, exports, and customer segmentation.
                  </p>
                </div>
              ))}
            </div>
            <div className="admin-surface rounded-[1.5rem] p-5">
              <h3 className="text-sm font-bold text-charcoal">Recommended exports</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {['Excel', 'CSV', 'PDF', 'Customer list', 'Order history', 'Refund report', 'Audit log'].map((item) => (
                  <span key={item} className="rounded-full bg-[#F8EEDC] px-3 py-1.5 text-[11px] text-[#4A3E3D] admin-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* FESTIVAL CAMPAIGNS */}
        {activeTab === 'festivals' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-4">
              <h3 className="font-bold text-sm font-serif text-charcoal">
                {editingFestivalId ? `Edit Campaign: ${festivalForm.name}` : 'Create Festival Campaign'}
              </h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const payload = {
                      name: festivalForm.name,
                      slug: festivalForm.slug || undefined,
                      description: festivalForm.description,
                      banner_image_url: festivalForm.banner_image_url,
                      theme_color: festivalForm.theme_color,
                      start_date: new Date(festivalForm.start_date).toISOString(),
                      end_date: new Date(festivalForm.end_date).toISOString(),
                      discount_percentage: parseFloat(festivalForm.discount_percentage),
                      coupon_code: festivalForm.coupon_code || undefined,
                      category_slugs: festivalForm.category_slugs
                        ? festivalForm.category_slugs.split(',').map((s) => s.trim())
                        : null,
                      active: true,
                    };
                    if (editingFestivalId) {
                      await adminApi.updateFestival(editingFestivalId, payload);
                    } else {
                      await adminApi.createFestival(payload);
                    }
                    const festRes = await adminApi.listFestivals();
                    setFestivals(festRes.data);
                    setEditingFestivalId(null);
                    setFestivalForm({
                      name: '', slug: '', description: '', banner_image_url: '', theme_color: '#D4AF37',
                      start_date: '', end_date: '', discount_percentage: '25', coupon_code: '', category_slugs: '', active: true,
                    });
                  } catch (err) {
                    alert(editingFestivalId ? 'Failed to update campaign' : 'Failed to create campaign');
                  }
                }}
                className="space-y-3"
              >
                <input required placeholder="Festival name" value={festivalForm.name} onChange={(e) => setFestivalForm({ ...festivalForm, name: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-xs" />
                <input placeholder="Slug (diwali-sale)" value={festivalForm.slug} onChange={(e) => setFestivalForm({ ...festivalForm, slug: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-xs" />
                <textarea placeholder="Description" value={festivalForm.description} onChange={(e) => setFestivalForm({ ...festivalForm, description: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-xs" rows={2} />
                <input placeholder="Banner image URL" value={festivalForm.banner_image_url} onChange={(e) => setFestivalForm({ ...festivalForm, banner_image_url: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-xs" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" required value={festivalForm.start_date} onChange={(e) => setFestivalForm({ ...festivalForm, start_date: e.target.value })} className="border rounded-xl px-3 py-2 text-xs" />
                  <input type="date" required value={festivalForm.end_date} onChange={(e) => setFestivalForm({ ...festivalForm, end_date: e.target.value })} className="border rounded-xl px-3 py-2 text-xs" />
                </div>
                <input placeholder="Discount %" value={festivalForm.discount_percentage} onChange={(e) => setFestivalForm({ ...festivalForm, discount_percentage: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-xs" />
                <input placeholder="Coupon code" value={festivalForm.coupon_code} onChange={(e) => setFestivalForm({ ...festivalForm, coupon_code: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-xs" />
                <input placeholder="Category slugs (comma-separated)" value={festivalForm.category_slugs} onChange={(e) => setFestivalForm({ ...festivalForm, category_slugs: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-xs" />
                <div className="flex gap-2">
                  <button type="submit" className="flex-grow bg-burgundy text-white py-3 rounded-xl text-xs font-bold uppercase">
                    {editingFestivalId ? 'Update Campaign' : 'Launch Campaign'}
                  </button>
                  {editingFestivalId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFestivalId(null);
                        setFestivalForm({
                          name: '', slug: '', description: '', banner_image_url: '', theme_color: '#D4AF37',
                          start_date: '', end_date: '', discount_percentage: '25', coupon_code: '', category_slugs: '', active: true,
                        });
                      }}
                      className="border border-[#EADEC9] text-[#6B5E5B] px-4 py-3 rounded-xl text-xs font-bold uppercase bg-white hover:bg-cream-dark/5"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-4">
              <h3 className="font-bold text-sm font-serif text-charcoal">Active & Scheduled Campaigns</h3>
              {festivals.map((f) => {
                const live = new Date(f.start_date) <= new Date() && new Date() <= new Date(f.end_date);
                return (
                  <div key={f.id} className="flex justify-between items-start p-4 bg-cream-dark/15 rounded-2xl border border-gold-champagne/10">
                    <div>
                      <h4 className="font-bold text-charcoal">{f.name}</h4>
                      <p className="text-[10px] text-gray-500">/{f.slug} · {live ? 'LIVE' : 'Scheduled'}</p>
                      <p className="text-[10px] text-gray-400">{new Date(f.start_date).toLocaleDateString()} – {new Date(f.end_date).toLocaleDateString()}</p>
                      {f.coupon_code && <p className="text-xs text-burgundy font-mono mt-1">{f.coupon_code}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => editFestival(f)} className="text-xs text-burgundy hover:underline font-bold">Edit</button>
                      <a href={`/sale/${f.slug}`} target="_blank" rel="noreferrer" className="text-xs text-burgundy underline">View</a>
                      <button type="button" onClick={async () => { if (window.confirm('Delete campaign?')) { await adminApi.deleteFestival(f.id); setFestivals(festivals.filter((x) => x.id !== f.id)); } }} className="text-rose-500"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                );
              })}
              {festivals.length === 0 && <p className="text-xs text-gray-400 py-8 text-center">No festival campaigns yet.</p>}
            </div>
          </div>
        )}

        {/* PROMO COUPONS */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Create Coupon */}
            <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-6">
              <h3 className="font-bold text-sm text-charcoal font-serif border-b border-gold-champagne/10 pb-4">
                Configure Discount Promo Code
              </h3>

              <form onSubmit={saveCoupon} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Coupon Code</label>
                    <input
                      type="text"
                      required
                      value={couponForm.code}
                      onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                      placeholder="CELEBRATE20"
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose font-mono font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Discount (%)</label>
                    <input
                      type="number"
                      required
                      value={couponForm.discount_percentage}
                      onChange={(e) => setCouponForm({ ...couponForm, discount_percentage: e.target.value })}
                      placeholder="20"
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Max Discount Amount (₹)</label>
                    <input
                      type="number"
                      value={couponForm.max_discount}
                      onChange={(e) => setCouponForm({ ...couponForm, max_discount: e.target.value })}
                      placeholder="500"
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Min Order Value (₹)</label>
                    <input
                      type="number"
                      required
                      value={couponForm.min_order_value}
                      onChange={(e) => setCouponForm({ ...couponForm, min_order_value: e.target.value })}
                      placeholder="999"
                      className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Expiry Date</label>
                  <input
                    type="date"
                    value={couponForm.expiry_date}
                    onChange={(e) => setCouponForm({ ...couponForm, expiry_date: e.target.value })}
                    className="w-full bg-cream-dark/20 border border-gold-champagne/45 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-gold-rose"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-burgundy hover:bg-burgundy-accent text-white text-xs font-semibold uppercase tracking-widest py-4 rounded-xl shadow-luxury transition-all duration-200"
                >
                  Register Coupon Code
                </button>
              </form>
            </div>

            {/* Coupons List */}
            <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-gold-champagne/20 shadow-luxury space-y-4">
              <h3 className="font-bold text-sm text-charcoal font-serif">Registered Promos</h3>

              <div className="space-y-4">
                {coupons.map((coupon) => (
                  <div key={coupon.id} className="flex items-center justify-between p-4 bg-cream-dark/15 rounded-2xl border border-gold-champagne/10">
                    <div className="flex items-center space-x-3">
                      <div className="bg-burgundy text-white p-2.5 rounded-xl font-mono font-bold text-xs">
                        {coupon.code}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-charcoal">{coupon.discount_percentage}% Off</h4>
                        <p className="text-[10px] text-gray-400 leading-normal">
                          Min Order Value: ₹{coupon.min_order_value} {coupon.max_discount ? `| Max Discount: ₹${coupon.max_discount}` : ''}
                        </p>
                        {coupon.expiry_date && (
                          <span className="text-[9px] text-gold-rose">Expires: {new Date(coupon.expiry_date).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await adminApi.updateCouponStatus(coupon.id, !coupon.active);
                            loadAllAdminData();
                          } catch (err) {
                            alert("Failed to update status");
                          }
                        }}
                        className={`text-[9px] font-bold px-2.5 py-1 rounded-full uppercase border transition-all ${
                          coupon.active
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {coupon.active ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        onClick={() => deleteCoupon(coupon.id)}
                        className="text-gray-400 hover:text-rose-600 p-2"
                        title="Delete Coupon"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {coupons.length === 0 && (
                  <div className="text-center text-xs text-gray-400 py-12">No promotional coupons configured.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
