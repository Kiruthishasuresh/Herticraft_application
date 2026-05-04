import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { productAPI, orderAPI, reportAPI } from '../services/api';
import { formatCurrency, formatDate, downloadCSV, downloadExcel, downloadPDF } from '../utils/helpers';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FiPackage, FiDollarSign, FiShoppingBag, FiAlertTriangle, FiPlus, FiEdit, FiTrash2, FiDownload, FiTrendingUp } from 'react-icons/fi';

const CATEGORIES = ['Pottery','Textiles','Jewelry','Woodwork','Paintings','Sculptures','Metalwork','Leather','Embroidery','Basketry','Glasswork','Other'];
const CHART_COLORS = ['#D4AF37','#E8C84A','#B8960C','#22C55E','#3B82F6','#8B5CF6','#EF4444','#F59E0B'];

const SellerDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [productReport, setProductReport] = useState([]);
  const [inventoryReport, setInventoryReport] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [reportPeriod, setReportPeriod] = useState('daily');
  const [reportDates, setReportDates] = useState({ startDate: '', endDate: '' });

  const [productForm, setProductForm] = useState({
    name: '', description: '', price: '', category: 'Pottery', stock: '', images: [''], videoUrl: '', material: '', origin: '', tags: '', weight: '', dimensions: ''
  });

  useEffect(() => {
    loadTabData();
  }, [tab]);

  const loadTabData = async () => {
    setLoading(true);
    try {
      if (tab === 'overview') {
        const res = await reportAPI.sellerStats();
        setStats(res.data);
        const salesRes = await reportAPI.sellerSales({ period: 'daily' });
        setSalesData(salesRes.data.sales || []);
      } else if (tab === 'products') {
        const res = await productAPI.getMyProducts({ limit: 50 });
        setProducts(res.data.products || []);
      } else if (tab === 'orders') {
        const res = await orderAPI.getSellerOrders({ limit: 50 });
        setOrders(res.data.orders || []);
      } else if (tab === 'inventory') {
        const res = await reportAPI.sellerInventory();
        setInventoryReport(res.data);
      } else if (tab === 'reports') {
        const salesRes = await reportAPI.sellerSales({ period: reportPeriod, ...reportDates });
        setSalesData(salesRes.data.sales || []);
        const prodRes = await reportAPI.sellerProducts();
        setProductReport(prodRes.data.report || []);
      }
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...productForm,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        tags: productForm.tags ? productForm.tags.split(',').map(t => t.trim()) : [],
        images: productForm.images.filter(i => i.trim()),
      };
      if (editingProduct) {
        await productAPI.update(editingProduct._id, data);
      } else {
        await productAPI.create(data);
      }
      setShowAddProduct(false);
      setEditingProduct(null);
      setProductForm({ name: '', description: '', price: '', category: 'Pottery', stock: '', images: [''], videoUrl: '', material: '', origin: '', tags: '', weight: '', dimensions: '' });
      loadTabData();
    } catch (err) { alert(err.response?.data?.message || 'Error saving product'); }
  };

  const handleEditProduct = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock,
      images: p.images?.length ? p.images : [''], videoUrl: p.videoUrl || '', material: p.material || '',
      origin: p.origin || '', tags: p.tags?.join(', ') || '', weight: p.weight || '', dimensions: p.dimensions || ''
    });
    setShowAddProduct(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Delete this product?')) return;
    await productAPI.delete(id);
    loadTabData();
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    await orderAPI.updateStatus(orderId, status);
    loadTabData();
  };

  const tabs = [
    { id: 'overview', label: t('dashboard.overview'), icon: '📊' },
    { id: 'products', label: t('dashboard.products'), icon: '🎨' },
    { id: 'orders', label: t('dashboard.orders'), icon: '📦' },
    { id: 'inventory', label: t('dashboard.inventory'), icon: '📋' },
    { id: 'reports', label: t('dashboard.reports'), icon: '📈' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-gradient">Seller Dashboard</h1>
        <p className="text-text-muted mt-1">{user?.shopName || user?.name}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 overflow-x-auto border-b border-border pb-0">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition ${
              tab === t.id ? 'text-gold border-gold' : 'text-text-muted border-transparent hover:text-text-secondary'
            }`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* OVERVIEW TAB */}
          {tab === 'overview' && (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {[
                  { label: t('dashboard.total_revenue'), value: formatCurrency(stats.totalRevenue), icon: <FiDollarSign />, color: 'text-gold' },
                  { label: t('dashboard.total_orders'), value: stats.totalOrders || 0, icon: <FiShoppingBag />, color: 'text-blue-400' },
                  { label: t('dashboard.total_products'), value: stats.totalProducts || 0, icon: <FiPackage />, color: 'text-purple-400' },
                  { label: 'Low Stock', value: stats.lowStock || 0, icon: <FiAlertTriangle />, color: 'text-yellow-400' },
                  { label: 'Out of Stock', value: stats.outOfStock || 0, icon: <FiAlertTriangle />, color: 'text-red-400' },
                ].map(s => (
                  <div key={s.label} className="bg-bg-card border border-border rounded-xl p-4">
                    <div className={`text-2xl mb-2 ${s.color}`}>{s.icon}</div>
                    <p className="text-2xl font-bold text-text-primary">{s.value}</p>
                    <p className="text-text-muted text-xs mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Sales Chart */}
              {salesData.length > 0 && (
                <div className="bg-bg-card border border-border rounded-xl p-6">
                  <h3 className="text-lg font-serif font-semibold text-gold mb-4 flex items-center gap-2"><FiTrendingUp /> Sales Overview</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="_id" stroke="#777" tick={{ fontSize: 12 }} />
                      <YAxis stroke="#777" tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: '#1C1C1C', border: '1px solid #333', borderRadius: 8 }} />
                      <Bar dataKey="totalSales" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* PRODUCTS TAB */}
          {tab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <p className="text-text-muted">{products.length} products</p>
                <button onClick={() => { setShowAddProduct(true); setEditingProduct(null); setProductForm({ name: '', description: '', price: '', category: 'Pottery', stock: '', images: [''], videoUrl: '', material: '', origin: '', tags: '', weight: '', dimensions: '' }); }}
                  className="btn-gold flex items-center gap-2"><FiPlus /> {t('dashboard.add_product')}</button>
              </div>

              {/* Add/Edit Product Modal */}
              {showAddProduct && (
                <div className="modal-overlay" onClick={() => setShowAddProduct(false)}>
                  <div className="bg-bg-card rounded-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto animate-fadeIn" onClick={e => e.stopPropagation()}>
                    <div className="p-6 border-b border-border">
                      <h2 className="text-xl font-serif font-bold text-gold">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                    </div>
                    <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
                      <div><label className="text-text-secondary text-sm block mb-1">Product Name *</label><input value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="input-gold" required /></div>
                      <div><label className="text-text-secondary text-sm block mb-1">Description *</label><textarea value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} className="input-gold" rows={3} required /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-text-secondary text-sm block mb-1">Price (₹) *</label><input type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="input-gold" required /></div>
                        <div><label className="text-text-secondary text-sm block mb-1">Stock *</label><input type="number" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="input-gold" required /></div>
                      </div>
                      <div><label className="text-text-secondary text-sm block mb-1">Category *</label><select value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} className="input-gold">{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                      <div><label className="text-text-secondary text-sm block mb-1">Image URL</label><input value={productForm.images[0]} onChange={e => setProductForm({...productForm, images: [e.target.value]})} className="input-gold" placeholder="https://..." /></div>
                      <div><label className="text-text-secondary text-sm block mb-1">Video URL</label><input value={productForm.videoUrl} onChange={e => setProductForm({...productForm, videoUrl: e.target.value})} className="input-gold" placeholder="YouTube/video link" /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-text-secondary text-sm block mb-1">Material</label><input value={productForm.material} onChange={e => setProductForm({...productForm, material: e.target.value})} className="input-gold" /></div>
                        <div><label className="text-text-secondary text-sm block mb-1">Origin</label><input value={productForm.origin} onChange={e => setProductForm({...productForm, origin: e.target.value})} className="input-gold" /></div>
                      </div>
                      <div><label className="text-text-secondary text-sm block mb-1">Tags (comma separated)</label><input value={productForm.tags} onChange={e => setProductForm({...productForm, tags: e.target.value})} className="input-gold" placeholder="handmade, ceramic, traditional" /></div>
                      <div className="flex gap-3 pt-2">
                        <button type="button" onClick={() => setShowAddProduct(false)} className="btn-outline flex-1">{t('common.cancel')}</button>
                        <button type="submit" className="btn-gold flex-1">{t('common.save')}</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Products List */}
              <div className="space-y-3">
                {products.map(p => (
                  <div key={p._id} className="bg-bg-card border border-border rounded-xl p-4 flex items-center gap-4">
                    <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=100'} alt={p.name} className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-text-primary font-medium truncate">{p.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-text-muted">
                        <span>{p.category}</span><span>•</span>
                        <span className={p.stock > 0 ? (p.stock < 10 ? 'text-yellow-400' : 'text-success') : 'text-danger'}>Stock: {p.stock}</span>
                        <span>•</span><span>⭐ {p.averageRating?.toFixed(1)}</span>
                      </div>
                    </div>
                    <p className="text-gold font-bold whitespace-nowrap">{formatCurrency(p.price)}</p>
                    <div className="flex gap-2">
                      <button onClick={() => handleEditProduct(p)} className="p-2 text-text-muted hover:text-gold transition"><FiEdit size={16} /></button>
                      <button onClick={() => handleDeleteProduct(p._id)} className="p-2 text-text-muted hover:text-danger transition"><FiTrash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="text-center py-16 bg-bg-card rounded-xl border border-border"><p className="text-5xl mb-4">📦</p><h3 className="text-xl font-serif text-text-secondary">No orders yet</h3></div>
              ) : orders.map(order => (
                <div key={order._id} className="bg-bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-text-primary font-medium">Order #{order._id?.slice(-8)}</p>
                      <p className="text-text-muted text-xs">{formatDate(order.createdAt)} • {order.user?.name || 'Customer'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gold font-bold">{formatCurrency(order.totalPrice)}</span>
                      <select value={order.status} onChange={e => handleUpdateOrderStatus(order._id, e.target.value)}
                        className="input-gold text-xs py-1 px-2 w-auto">
                        {['placed','packed','shipped','delivered','cancelled'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2 overflow-x-auto">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-bg-primary p-2 rounded-lg text-xs min-w-0">
                        <img src={item.image || ''} alt="" className="w-8 h-8 rounded object-cover bg-bg-hover" />
                        <span className="text-text-secondary truncate max-w-[120px]">{item.name}</span>
                        <span className="text-text-muted">×{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* INVENTORY TAB */}
          {tab === 'inventory' && (
            <div>
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-bg-card border border-border rounded-xl p-5 text-center">
                  <p className="text-3xl font-bold text-text-primary">{inventoryReport.total || 0}</p>
                  <p className="text-text-muted text-sm">Total Products</p>
                </div>
                <div className="bg-bg-card border border-yellow-500/30 rounded-xl p-5 text-center">
                  <p className="text-3xl font-bold text-yellow-400">{inventoryReport.lowStock?.length || 0}</p>
                  <p className="text-text-muted text-sm">Low Stock (&lt;10)</p>
                </div>
                <div className="bg-bg-card border border-red-500/30 rounded-xl p-5 text-center">
                  <p className="text-3xl font-bold text-red-400">{inventoryReport.outOfStock?.length || 0}</p>
                  <p className="text-text-muted text-sm">Out of Stock</p>
                </div>
              </div>

              {inventoryReport.lowStock?.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-gold font-semibold mb-3">⚠️ Low Stock Items</h3>
                  <div className="space-y-2">
                    {inventoryReport.lowStock.map(p => (
                      <div key={p._id} className="bg-bg-card border border-yellow-500/20 rounded-lg p-3 flex justify-between items-center">
                        <span className="text-text-primary">{p.name}</span>
                        <span className="text-yellow-400 font-bold">{p.stock} left</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3 className="text-text-secondary font-semibold mb-3">All Products Inventory</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border">
                    <th className="text-left py-3 text-text-muted font-medium">Product</th>
                    <th className="text-left py-3 text-text-muted font-medium">Category</th>
                    <th className="text-right py-3 text-text-muted font-medium">Price</th>
                    <th className="text-right py-3 text-text-muted font-medium">Stock</th>
                    <th className="text-center py-3 text-text-muted font-medium">Status</th>
                  </tr></thead>
                  <tbody>
                    {inventoryReport.products?.map(p => (
                      <tr key={p._id} className="border-b border-border/50 hover:bg-bg-hover transition">
                        <td className="py-3 text-text-primary">{p.name}</td>
                        <td className="py-3 text-text-muted">{p.category}</td>
                        <td className="py-3 text-gold text-right">{formatCurrency(p.price)}</td>
                        <td className="py-3 text-right font-medium">{p.stock}</td>
                        <td className="py-3 text-center">
                          <span className={`text-xs px-2 py-1 rounded-full ${p.stock === 0 ? 'bg-red-500/10 text-red-400' : p.stock < 10 ? 'bg-yellow-500/10 text-yellow-400' : 'bg-green-500/10 text-green-400'}`}>
                            {p.stock === 0 ? 'Out' : p.stock < 10 ? 'Low' : 'OK'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {tab === 'reports' && (
            <div>
              {/* Report Controls */}
              <div className="bg-bg-card border border-border rounded-xl p-4 mb-6 flex flex-wrap gap-4 items-end">
                <div>
                  <label className="text-text-muted text-xs block mb-1">Period</label>
                  <select value={reportPeriod} onChange={e => setReportPeriod(e.target.value)} className="input-gold text-sm py-1.5 w-auto">
                    <option value="daily">{t('report.daily')}</option>
                    <option value="monthly">{t('report.monthly')}</option>
                    <option value="yearly">{t('report.yearly')}</option>
                  </select>
                </div>
                <div>
                  <label className="text-text-muted text-xs block mb-1">From</label>
                  <input type="date" value={reportDates.startDate} onChange={e => setReportDates({...reportDates, startDate: e.target.value})} className="input-gold text-sm py-1.5" />
                </div>
                <div>
                  <label className="text-text-muted text-xs block mb-1">To</label>
                  <input type="date" value={reportDates.endDate} onChange={e => setReportDates({...reportDates, endDate: e.target.value})} className="input-gold text-sm py-1.5" />
                </div>
                <button onClick={loadTabData} className="btn-gold text-sm py-1.5 px-4">Generate</button>
                <div className="flex gap-2 ml-auto">
                  <button onClick={() => downloadPDF(salesData.map(s => ({ Date: s._id, Sales: s.totalSales, Orders: s.orderCount })), 'seller_sales', 'Sales Report')}
                    className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1"><FiDownload /> PDF</button>
                  <button onClick={() => downloadExcel(salesData.map(s => ({ Date: s._id, Sales: s.totalSales, Orders: s.orderCount })), 'seller_sales')}
                    className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1"><FiDownload /> Excel</button>
                  <button onClick={() => downloadCSV(salesData.map(s => ({ Date: s._id, Sales: s.totalSales, Orders: s.orderCount })), 'seller_sales')}
                    className="btn-outline text-xs py-1.5 px-3 flex items-center gap-1"><FiDownload /> CSV</button>
                </div>
              </div>

              {/* Sales Chart */}
              {salesData.length > 0 && (
                <div className="bg-bg-card border border-border rounded-xl p-6 mb-6">
                  <h3 className="text-gold font-semibold mb-4">{t('report.sales')}</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="_id" stroke="#777" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#777" tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#1C1C1C', border: '1px solid #333', borderRadius: 8 }} />
                      <Line type="monotone" dataKey="totalSales" stroke="#D4AF37" strokeWidth={2} dot={{ fill: '#D4AF37' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Product Performance */}
              {productReport.length > 0 && (
                <div className="bg-bg-card border border-border rounded-xl p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-gold font-semibold">{t('report.product_perf')}</h3>
                    <div className="flex gap-2">
                      <button onClick={() => downloadPDF(productReport.map(p => ({ Name: p.name, Price: p.price, Sold: p.totalSold, Revenue: p.totalRevenue, Stock: p.stock, Rating: p.averageRating })), 'product_report', 'Product Performance')}
                        className="btn-outline text-xs py-1 px-2"><FiDownload /> PDF</button>
                      <button onClick={() => downloadExcel(productReport.map(p => ({ Name: p.name, Price: p.price, Sold: p.totalSold, Revenue: p.totalRevenue, Stock: p.stock, Rating: p.averageRating })), 'product_report')}
                        className="btn-outline text-xs py-1 px-2"><FiDownload /> Excel</button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b border-border">
                        <th className="text-left py-2 text-text-muted">Product</th>
                        <th className="text-right py-2 text-text-muted">Price</th>
                        <th className="text-right py-2 text-text-muted">Sold</th>
                        <th className="text-right py-2 text-text-muted">Revenue</th>
                        <th className="text-right py-2 text-text-muted">Stock</th>
                        <th className="text-right py-2 text-text-muted">Rating</th>
                      </tr></thead>
                      <tbody>
                        {productReport.map(p => (
                          <tr key={p._id} className="border-b border-border/50">
                            <td className="py-2 text-text-primary">{p.name}</td>
                            <td className="py-2 text-right">{formatCurrency(p.price)}</td>
                            <td className="py-2 text-right text-gold font-medium">{p.totalSold}</td>
                            <td className="py-2 text-right text-gold">{formatCurrency(p.totalRevenue)}</td>
                            <td className="py-2 text-right">{p.stock}</td>
                            <td className="py-2 text-right">⭐ {p.averageRating?.toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SellerDashboard;
