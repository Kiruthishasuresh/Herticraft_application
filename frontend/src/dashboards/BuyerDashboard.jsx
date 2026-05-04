import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import OrderTimeline from '../components/OrderTimeline';
import { formatCurrency, formatDate } from '../utils/helpers';
import { FiPackage, FiTruck, FiCheck, FiClock, FiChevronDown, FiChevronUp } from 'react-icons/fi';

const BuyerDashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orderAPI.getMy({ page, limit: 10 });
        setOrders(res.data.orders || []);
        setTotalPages(res.data.pages || 1);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    fetchOrders();
  }, [page]);

  const statusIcon = (status) => {
    switch (status) {
      case 'placed': return <FiClock className="text-blue-400" />;
      case 'packed': return <FiPackage className="text-yellow-400" />;
      case 'shipped': return <FiTruck className="text-purple-400" />;
      case 'delivered': return <FiCheck className="text-green-400" />;
      default: return <FiClock className="text-text-muted" />;
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case 'placed': return 'bg-blue-500/10 text-blue-400';
      case 'packed': return 'bg-yellow-500/10 text-yellow-400';
      case 'shipped': return 'bg-purple-500/10 text-purple-400';
      case 'delivered': return 'bg-green-500/10 text-green-400';
      case 'cancelled': return 'bg-red-500/10 text-red-400';
      default: return 'bg-gray-500/10 text-gray-400';
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-gradient">Welcome back, {user?.name}!</h1>
        <p className="text-text-muted mt-1">Track your heritage treasures</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: orders.length, icon: '📦' },
          { label: 'Delivered', value: orders.filter(o => o.status === 'delivered').length, icon: '✅' },
          { label: 'In Transit', value: orders.filter(o => o.status === 'shipped').length, icon: '🚚' },
          { label: 'Processing', value: orders.filter(o => ['placed', 'packed'].includes(o.status)).length, icon: '⏳' },
        ].map(s => (
          <div key={s.label} className="bg-bg-card border border-border rounded-xl p-4 text-center">
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-2xl font-bold text-gold">{s.value}</p>
            <p className="text-text-muted text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Orders */}
      <h2 className="text-xl font-serif font-semibold text-gold mb-4">{t('order.title')}</h2>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-bg-card rounded-xl p-6 animate-pulse-gold">
              <div className="h-4 bg-bg-hover rounded w-1/3 mb-3" />
              <div className="h-3 bg-bg-hover rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-bg-card border border-border rounded-xl">
          <p className="text-5xl mb-4">🛍️</p>
          <h3 className="text-xl font-serif text-text-secondary mb-2">No orders yet</h3>
          <p className="text-text-muted">Start shopping to see your orders here!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="bg-bg-card border border-border rounded-xl overflow-hidden">
              {/* Order Header */}
              <button onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                className="w-full p-5 flex items-center justify-between hover:bg-bg-hover transition text-left">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {statusIcon(order.status)}
                    <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-text-primary font-medium text-sm">Order #{order._id?.slice(-8)}</p>
                    <p className="text-text-muted text-xs">{formatDate(order.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-gold font-bold">{formatCurrency(order.totalPrice)}</p>
                    <p className="text-text-muted text-xs">{order.items?.length} item(s)</p>
                  </div>
                  {expandedOrder === order._id ? <FiChevronUp className="text-text-muted" /> : <FiChevronDown className="text-text-muted" />}
                </div>
              </button>

              {/* Expanded Details */}
              {expandedOrder === order._id && (
                <div className="border-t border-border p-5 animate-fadeIn">
                  {/* Order Timeline */}
                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gold mb-3">{t('order.tracking')}</h4>
                    <OrderTimeline trackingHistory={order.trackingHistory} currentStatus={order.status} />
                  </div>

                  {/* Items */}
                  <div className="space-y-3 mb-4">
                    <h4 className="text-sm font-semibold text-text-secondary">Items</h4>
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-bg-primary p-3 rounded-lg">
                        <img src={item.image || ''} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-bg-hover" />
                        <div className="flex-1">
                          <p className="text-text-primary text-sm font-medium">{item.name}</p>
                          <p className="text-text-muted text-xs">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-gold font-medium text-sm">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>

                  {/* Shipping Address */}
                  <div className="bg-bg-primary p-3 rounded-lg text-sm">
                    <h4 className="text-text-secondary font-medium mb-1">Shipping Address</h4>
                    <p className="text-text-muted">
                      {order.shippingAddress?.fullName}, {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.zipCode}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="btn-outline px-4 py-2 disabled:opacity-30">← Prev</button>
              <span className="flex items-center text-text-muted text-sm">Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="btn-outline px-4 py-2 disabled:opacity-30">Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BuyerDashboard;
