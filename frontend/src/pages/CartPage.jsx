import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/helpers';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';

const CartPage = () => {
  const { t } = useTranslation();
  const { cart, totalItems, totalPrice, updateItem, removeItem, clearCart, fetchCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchCart(); }, []);

  const handleUpdate = async (productId, qty) => {
    setLoading(true);
    await updateItem(productId, qty);
    setLoading(false);
  };

  const handleRemove = async (productId) => {
    setLoading(true);
    await removeItem(productId);
    setLoading(false);
  };

  const shipping = totalPrice > 500 ? 0 : 50;
  const tax = Math.round(totalPrice * 0.18 * 100) / 100;
  const grandTotal = totalPrice + shipping + tax;

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <FiShoppingBag size={80} className="mx-auto text-text-muted mb-6" />
        <h2 className="text-3xl font-serif font-bold text-text-secondary mb-4">{t('cart.empty')}</h2>
        <p className="text-text-muted mb-8">Discover beautiful handcrafted heritage items</p>
        <Link to="/products" className="btn-gold inline-flex items-center gap-2 text-lg px-8 py-3">
          {t('cart.continue_shopping')} <FiArrowRight />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      <h1 className="text-3xl font-serif font-bold text-gradient mb-8">{t('cart.title')} ({totalItems} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map(item => {
            if (!item.product) return null;
            const p = item.product;
            return (
              <div key={p._id} className="bg-bg-card border border-border rounded-xl p-4 flex gap-4 card-hover">
                <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=200'}
                  alt={p.name} className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-lg flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${p._id}`} className="font-serif font-semibold text-lg text-text-primary hover:text-gold transition line-clamp-1">
                    {p.name}
                  </Link>
                  <p className="text-gold font-bold text-xl mt-1">{formatCurrency(p.price)}</p>
                  <p className={`text-xs mt-1 ${p.stock > 0 ? 'text-success' : 'text-danger'}`}>
                    {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center bg-bg-primary border border-border rounded-lg">
                      <button onClick={() => handleUpdate(p._id, Math.max(1, item.quantity - 1))} disabled={loading}
                        className="p-2 hover:text-gold transition disabled:opacity-50"><FiMinus size={14} /></button>
                      <span className="px-3 font-semibold text-sm">{item.quantity}</span>
                      <button onClick={() => handleUpdate(p._id, Math.min(p.stock, item.quantity + 1))} disabled={loading}
                        className="p-2 hover:text-gold transition disabled:opacity-50"><FiPlus size={14} /></button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-text-secondary font-medium">{formatCurrency(p.price * item.quantity)}</span>
                      <button onClick={() => handleRemove(p._id)} disabled={loading}
                        className="text-danger hover:text-red-400 transition p-1"><FiTrash2 size={18} /></button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex justify-between items-center pt-4">
            <Link to="/products" className="text-gold hover:underline flex items-center gap-1">← {t('cart.continue_shopping')}</Link>
            <button onClick={clearCart} className="text-text-muted hover:text-danger text-sm transition">Clear Cart</button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-bg-card border border-border rounded-xl p-6 sticky top-24">
            <h3 className="text-xl font-serif font-bold text-gold mb-6">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-text-muted">{t('cart.subtotal')}</span><span className="text-text-primary">{formatCurrency(totalPrice)}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">{t('cart.shipping')}</span><span className={shipping === 0 ? 'text-success' : 'text-text-primary'}>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">{t('cart.tax')}</span><span className="text-text-primary">{formatCurrency(tax)}</span></div>
              <div className="border-t border-border pt-3 flex justify-between text-lg font-bold">
                <span className="text-text-primary">{t('cart.total')}</span>
                <span className="text-gold">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
            {totalPrice < 500 && <p className="text-xs text-text-muted mt-3">Add {formatCurrency(500 - totalPrice)} more for free shipping!</p>}
            <button onClick={() => navigate('/checkout')} className="btn-gold w-full mt-6 py-3 text-center flex items-center justify-center gap-2">
              {t('cart.checkout')} <FiArrowRight />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
