import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { adminAPI, reportAPI, reviewAPI, productAPI } from '../services/api';
import { formatCurrency, formatDate, downloadCSV, downloadExcel, downloadPDF } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { FiUsers, FiShoppingBag, FiDollarSign, FiPackage, FiCheck, FiX, FiTrash2, FiDownload, FiEye } from 'react-icons/fi';

const COLORS = ['#D4AF37','#E8C84A','#22C55E','#3B82F6','#8B5CF6'];

const AdminDashboard = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (tab === 'overview') {
        const res = await adminAPI.getStats();
        setData(res.data);
      } else if (tab === 'users') {
        const res = await adminAPI.getUsers({ limit: 50 });
        setData(res.data);
      } else if (tab === 'sellers') {
        const [all, pending] = await Promise.all([adminAPI.getUsers({ role: 'seller', limit: 50 }), adminAPI.getPendingSellers()]);
        setData({ sellers: all.data.users, pending: pending.data.sellers });
      } else if (tab === 'products') {
        const res = await reportAPI.adminProducts({});
        setData(res.data);
      } else if (tab === 'reviews') {
        const res = await reviewAPI.getAll({ limit: 50 });
        setData(res.data);
      } else if (tab === 'reports') {
        const [sales, sellers, reviews] = await Promise.all([
          reportAPI.adminSales({ period: 'monthly' }),
          reportAPI.adminSellers(),
          reportAPI.adminReviews()
        ]);
        setData({ sales: sales.data, sellers: sellers.data.report, reviewStats: reviews.data });
      } else if (tab === 'logs') {
        const res = await adminAPI.getLogs({ limit: 50 });
        setData(res.data);
      }
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { load(); }, [tab]);

  const handleApprove = async (id) => { await adminAPI.approveSeller(id); load(); };
  const handleToggleUser = async (id, isActive) => { await adminAPI.updateUser(id, { isActive: !isActive }); load(); };
  const handleDeleteUser = async (id) => { if (confirm('Delete user?')) { await adminAPI.deleteUser(id); load(); } };
  const handleModerateReview = async (id, approved) => { await reviewAPI.moderate(id, approved); load(); };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'sellers', label: 'Sellers', icon: '🏪' },
    { id: 'products', label: 'Products', icon: '🎨' },
    { id: 'reviews', label: 'Reviews', icon: '⭐' },
    { id: 'reports', label: 'Reports', icon: '📈' },
    { id: 'logs', label: 'Logs', icon: '📋' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      <h1 className="text-3xl font-serif font-bold text-gradient mb-2">Admin Dashboard</h1>
      <p className="text-text-muted mb-8">Platform management & analytics</p>

      <div className="flex gap-1 mb-8 overflow-x-auto border-b border-border">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition ${tab === t.id ? 'text-gold border-gold' : 'text-text-muted border-transparent hover:text-text-secondary'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <>
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {[
                  { label: 'Buyers', val: data.stats?.totalUsers, icon: <FiUsers />, c: 'text-blue-400' },
                  { label: 'Sellers', val: data.stats?.totalSellers, icon: <FiShoppingBag />, c: 'text-purple-400' },
                  { label: 'Products', val: data.stats?.totalProducts, icon: <FiPackage />, c: 'text-green-400' },
                  { label: 'Orders', val: data.stats?.totalOrders, icon: <FiShoppingBag />, c: 'text-yellow-400' },
                  { label: 'Revenue', val: formatCurrency(data.stats?.totalRevenue), icon: <FiDollarSign />, c: 'text-gold' },
                ].map(s => (
                  <div key={s.label} className="bg-bg-card border border-border rounded-xl p-4">
                    <div className={`text-xl mb-2 ${s.c}`}>{s.icon}</div>
                    <p className="text-2xl font-bold">{s.val}</p>
                    <p className="text-text-muted text-xs">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-bg-card border border-border rounded-xl p-5">
                  <h3 className="text-gold font-semibold mb-3">Recent Orders</h3>
                  {data.recentOrders?.map(o => (
                    <div key={o._id} className="flex justify-between py-2 border-b border-border/50 text-sm">
                      <span className="text-text-secondary">#{o._id?.slice(-6)} • {o.user?.name}</span>
                      <span className="text-gold">{formatCurrency(o.totalPrice)}</span>
                    </div>
                  ))}
                </div>
                <div className="bg-bg-card border border-border rounded-xl p-5">
                  <h3 className="text-gold font-semibold mb-3">Activity Log</h3>
                  {data.recentLogs?.map(l => (
                    <div key={l._id} className="py-2 border-b border-border/50 text-sm">
                      <p className="text-text-secondary">{l.action} <span className="text-text-muted">• {l.user?.name}</span></p>
                      <p className="text-text-muted text-xs">{formatDate(l.createdAt)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* USERS */}
          {tab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border">
                  <th className="text-left py-3 text-text-muted">Name</th><th className="text-left py-3 text-text-muted">Email</th>
                  <th className="text-left py-3 text-text-muted">Role</th><th className="text-center py-3 text-text-muted">Status</th>
                  <th className="text-left py-3 text-text-muted">Joined</th><th className="text-right py-3 text-text-muted">Actions</th>
                </tr></thead>
                <tbody>
                  {data.users?.map(u => (
                    <tr key={u._id} className="border-b border-border/50 hover:bg-bg-hover transition">
                      <td className="py-3 text-text-primary font-medium">{u.name}</td>
                      <td className="py-3 text-text-muted">{u.email}</td>
                      <td className="py-3"><span className={`text-xs px-2 py-1 rounded-full capitalize ${u.role === 'admin' ? 'bg-red-500/10 text-red-400' : u.role === 'seller' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>{u.role}</span></td>
                      <td className="py-3 text-center"><span className={`text-xs px-2 py-1 rounded-full ${u.isActive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>{u.isActive ? 'Active' : 'Disabled'}</span></td>
                      <td className="py-3 text-text-muted text-xs">{formatDate(u.createdAt)}</td>
                      <td className="py-3 text-right">
                        <button onClick={() => handleToggleUser(u._id, u.isActive)} className="text-text-muted hover:text-gold p-1 text-xs mr-2">{u.isActive ? 'Disable' : 'Enable'}</button>
                        <button onClick={() => handleDeleteUser(u._id)} className="text-text-muted hover:text-danger p-1"><FiTrash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SELLERS */}
          {tab === 'sellers' && (
            <div>
              {data.pending?.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-gold font-semibold mb-3">⏳ Pending Approval ({data.pending.length})</h3>
                  <div className="space-y-3">
                    {data.pending.map(s => (
                      <div key={s._id} className="bg-bg-card border border-yellow-500/30 rounded-xl p-4 flex justify-between items-center">
                        <div>
                          <p className="text-text-primary font-medium">{s.name} — {s.shopName}</p>
                          <p className="text-text-muted text-sm">{s.email}</p>
                        </div>
                        <button onClick={() => handleApprove(s._id)} className="btn-gold text-sm py-1.5 px-4 flex items-center gap-1"><FiCheck /> Approve</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <h3 className="text-text-secondary font-semibold mb-3">All Sellers</h3>
              <div className="space-y-3">
                {data.sellers?.map(s => (
                  <div key={s._id} className="bg-bg-card border border-border rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <p className="text-text-primary font-medium">{s.name} — <span className="text-gold">{s.shopName}</span></p>
                      <p className="text-text-muted text-xs">{s.email} • Joined {formatDate(s.createdAt)}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${s.isApproved ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                      {s.isApproved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="overflow-x-auto">
              <p className="text-text-muted mb-4">{data.total || 0} products</p>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border">
                  <th className="text-left py-3 text-text-muted">Product</th><th className="text-left py-3 text-text-muted">Category</th>
                  <th className="text-left py-3 text-text-muted">Seller</th><th className="text-right py-3 text-text-muted">Price</th>
                  <th className="text-right py-3 text-text-muted">Stock</th><th className="text-right py-3 text-text-muted">Rating</th>
                </tr></thead>
                <tbody>
                  {data.report?.map(p => (
                    <tr key={p._id} className="border-b border-border/50 hover:bg-bg-hover transition">
                      <td className="py-3 text-text-primary">{p.name}</td>
                      <td className="py-3 text-text-muted">{p.category}</td>
                      <td className="py-3 text-text-muted">{p.seller?.shopName || p.seller?.name}</td>
                      <td className="py-3 text-gold text-right">{formatCurrency(p.price)}</td>
                      <td className="py-3 text-right">{p.stock}</td>
                      <td className="py-3 text-right">⭐ {p.averageRating?.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* REVIEWS */}
          {tab === 'reviews' && (
            <div className="space-y-3">
              {data.reviews?.map(r => (
                <div key={r._id} className="bg-bg-card border border-border rounded-xl p-4 flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-gold">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                      <span className="text-text-muted text-xs">by {r.user?.name} on {r.product?.name}</span>
                    </div>
                    {r.title && <p className="text-text-primary font-medium text-sm">{r.title}</p>}
                    <p className="text-text-secondary text-sm">{r.comment}</p>
                    <p className="text-text-muted text-xs mt-1">{formatDate(r.createdAt)}</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {!r.isApproved && <button onClick={() => handleModerateReview(r._id, true)} className="text-green-400 hover:bg-green-400/10 p-1.5 rounded"><FiCheck size={16} /></button>}
                    <button onClick={() => handleModerateReview(r._id, false)} className="text-red-400 hover:bg-red-400/10 p-1.5 rounded"><FiX size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* REPORTS */}
          {tab === 'reports' && (
            <div>
              <div className="flex gap-2 mb-6">
                <button onClick={() => downloadPDF(data.sales?.sales?.map(s => ({ Period: s._id, Sales: s.totalSales, Orders: s.orderCount })) || [], 'admin_sales', 'Platform Sales Report')}
                  className="btn-outline text-sm flex items-center gap-1"><FiDownload /> PDF</button>
                <button onClick={() => downloadExcel(data.sales?.sales?.map(s => ({ Period: s._id, Sales: s.totalSales, Orders: s.orderCount })) || [], 'admin_sales')}
                  className="btn-outline text-sm flex items-center gap-1"><FiDownload /> Excel</button>
                <button onClick={() => downloadCSV(data.sellers?.map(s => ({ Name: s.name, Shop: s.shopName, Revenue: s.totalRevenue, Orders: s.totalOrders, Products: s.productCount })) || [], 'seller_performance')}
                  className="btn-outline text-sm flex items-center gap-1"><FiDownload /> Seller CSV</button>
              </div>

              {/* Revenue Chart */}
              {data.sales?.sales?.length > 0 && (
                <div className="bg-bg-card border border-border rounded-xl p-6 mb-6">
                  <h3 className="text-gold font-semibold mb-4">Revenue Overview (Monthly)</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data.sales.sales}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis dataKey="_id" stroke="#777" tick={{ fontSize: 11 }} />
                      <YAxis stroke="#777" tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#1C1C1C', border: '1px solid #333', borderRadius: 8 }} />
                      <Bar dataKey="totalSales" fill="#D4AF37" radius={[4,4,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-3 gap-4 mt-4 text-center">
                    <div><p className="text-2xl font-bold text-gold">{formatCurrency(data.sales?.summary?.totalRevenue)}</p><p className="text-text-muted text-xs">Total Revenue</p></div>
                    <div><p className="text-2xl font-bold">{data.sales?.summary?.totalOrders}</p><p className="text-text-muted text-xs">Total Orders</p></div>
                    <div><p className="text-2xl font-bold">{formatCurrency(data.sales?.summary?.avgOrderValue)}</p><p className="text-text-muted text-xs">Avg Order</p></div>
                  </div>
                </div>
              )}

              {/* Seller Performance */}
              {data.sellers?.length > 0 && (
                <div className="bg-bg-card border border-border rounded-xl p-6 mb-6">
                  <h3 className="text-gold font-semibold mb-4">Seller Performance</h3>
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-border">
                      <th className="text-left py-2 text-text-muted">Seller</th><th className="text-right py-2 text-text-muted">Revenue</th>
                      <th className="text-right py-2 text-text-muted">Orders</th><th className="text-right py-2 text-text-muted">Products</th>
                    </tr></thead>
                    <tbody>{data.sellers.map(s => (
                      <tr key={s._id} className="border-b border-border/50">
                        <td className="py-2"><p className="text-text-primary">{s.name}</p><p className="text-text-muted text-xs">{s.shopName}</p></td>
                        <td className="py-2 text-right text-gold font-medium">{formatCurrency(s.totalRevenue)}</td>
                        <td className="py-2 text-right">{s.totalOrders}</td>
                        <td className="py-2 text-right">{s.productCount}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}

              {/* Review Stats */}
              {data.reviewStats && (
                <div className="bg-bg-card border border-border rounded-xl p-6">
                  <h3 className="text-gold font-semibold mb-4">Review Statistics</h3>
                  <div className="grid grid-cols-3 gap-4 text-center mb-4">
                    <div><p className="text-2xl font-bold">{data.reviewStats.total}</p><p className="text-text-muted text-xs">Total Reviews</p></div>
                    <div><p className="text-2xl font-bold text-gold">{data.reviewStats.averageRating?.toFixed(1)}</p><p className="text-text-muted text-xs">Avg Rating</p></div>
                    <div><p className="text-2xl font-bold">⭐</p><p className="text-text-muted text-xs">Platform Score</p></div>
                  </div>
                  {data.reviewStats.stats?.length > 0 && (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={data.reviewStats.stats}>
                        <XAxis dataKey="_id" stroke="#777" />
                        <YAxis stroke="#777" />
                        <Tooltip contentStyle={{ background: '#1C1C1C', border: '1px solid #333', borderRadius: 8 }} />
                        <Bar dataKey="count" fill="#D4AF37" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              )}
            </div>
          )}

          {/* LOGS */}
          {tab === 'logs' && (
            <div className="space-y-2">
              {data.logs?.map(l => (
                <div key={l._id} className="bg-bg-card border border-border rounded-lg p-3 flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${l.severity === 'critical' ? 'bg-red-500' : l.severity === 'warning' ? 'bg-yellow-500' : l.severity === 'error' ? 'bg-orange-500' : 'bg-blue-500'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary text-sm font-medium">{l.action}</p>
                    <p className="text-text-muted text-xs truncate">{l.details}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-text-muted text-xs">{l.user?.name}</p>
                    <p className="text-text-muted text-[10px]">{formatDate(l.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
