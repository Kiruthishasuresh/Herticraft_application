import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../services/api';
import { formatCurrency } from '../utils/helpers';
import { FiCreditCard, FiSmartphone, FiGlobe, FiTruck, FiCheck } from 'react-icons/fi';

const CheckoutPage = () => {
  const { t } = useTranslation();
  const { cart, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=address, 2=payment, 3=success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderResult, setOrderResult] = useState(null);

  const [address, setAddress] = useState({ fullName: '', phone: '', street: '', city: '', state: '', zipCode: '', country: 'India' });
  const [paymentMethod, setPaymentMethod] = useState('upi');

  const shipping = totalPrice > 500 ? 0 : 50;
  const tax = Math.round(totalPrice * 0.18 * 100) / 100;
  const grandTotal = totalPrice + shipping + tax;

  const paymentMethods = [
    { id: 'upi', label: 'UPI', icon: <FiSmartphone />, desc: 'Pay with Google Pay, PhonePe, etc.' },
    { id: 'card', label: 'Credit/Debit Card', icon: <FiCreditCard />, desc: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', label: 'Net Banking', icon: <FiGlobe />, desc: 'All major banks' },
    { id: 'cod', label: 'Cash on Delivery', icon: <FiTruck />, desc: 'Pay when you receive' },
  ];

  const handlePlaceOrder = async () => {
    setError('');
    setLoading(true);
    try {
      const items = cart.items.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
      }));
      const res = await orderAPI.create({ items, shippingAddress: address, paymentMethod });
      setOrderResult(res.data);
      setStep(3);
      await clearCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Order failed. Please try again.');
    }
    setLoading(false);
  };

  const isAddressValid = address.fullName && address.phone && address.street && address.city && address.state && address.zipCode;

  // Step 3: Success
  if (step === 3) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <div className="w-24 h-24 bg-gold rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
          <FiCheck size={48} className="text-black" />
        </div>
        <h1 className="text-4xl font-serif font-bold text-gold mb-4">{t('checkout.success_title')}</h1>
        <p className="text-xl text-text-secondary mb-2">{t('checkout.success_msg')}</p>
        <p className="text-text-muted mb-8">Order ID: {orderResult?.order?._id}</p>
        <div className="bg-bg-card border border-border rounded-xl p-6 mb-8 text-left">
          <h3 className="text-gold font-semibold mb-3">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-text-muted">Total</span><span className="text-gold font-bold">{formatCurrency(orderResult?.order?.totalPrice)}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Payment</span><span className="text-text-primary capitalize">{orderResult?.order?.paymentMethod}</span></div>
            <div className="flex justify-between"><span className="text-text-muted">Status</span><span className="text-success">✓ Paid</span></div>
          </div>
        </div>
        <div className="flex gap-4 justify-center">
          <button onClick={() => navigate('/buyer')} className="btn-gold px-8 py-3">View Orders</button>
          <button onClick={() => navigate('/products')} className="btn-outline px-8 py-3">Continue Shopping</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fadeIn">
      <h1 className="text-3xl font-serif font-bold text-gradient mb-8">{t('checkout.title')}</h1>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-10 gap-4">
        {[{ n: 1, label: 'Address' }, { n: 2, label: 'Payment' }].map(s => (
          <div key={s.n} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s.n ? 'bg-gold text-black' : 'bg-bg-card text-text-muted border border-border'}`}>
              {step > s.n ? <FiCheck /> : s.n}
            </div>
            <span className={`text-sm font-medium ${step >= s.n ? 'text-gold' : 'text-text-muted'}`}>{s.label}</span>
            {s.n < 2 && <div className={`w-20 h-0.5 ${step > s.n ? 'bg-gold' : 'bg-border'}`} />}
          </div>
        ))}
      </div>

      {error && <div className="bg-danger/10 text-danger p-4 rounded-lg mb-6">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="bg-bg-card border border-border rounded-xl p-6 animate-fadeIn">
              <h2 className="text-xl font-serif font-semibold text-gold mb-6">{t('checkout.shipping_address')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-text-secondary text-sm mb-1 block">Full Name *</label>
                  <input value={address.fullName} onChange={e => setAddress({...address, fullName: e.target.value})} className="input-gold" required />
                </div>
                <div>
                  <label className="text-text-secondary text-sm mb-1 block">Phone *</label>
                  <input value={address.phone} onChange={e => setAddress({...address, phone: e.target.value})} className="input-gold" required />
                </div>
                <div>
                  <label className="text-text-secondary text-sm mb-1 block">Zip Code *</label>
                  <input value={address.zipCode} onChange={e => setAddress({...address, zipCode: e.target.value})} className="input-gold" required />
                </div>
                <div className="md:col-span-2">
                  <label className="text-text-secondary text-sm mb-1 block">Street Address *</label>
                  <input value={address.street} onChange={e => setAddress({...address, street: e.target.value})} className="input-gold" required />
                </div>
                <div>
                  <label className="text-text-secondary text-sm mb-1 block">City *</label>
                  <input value={address.city} onChange={e => setAddress({...address, city: e.target.value})} className="input-gold" required />
                </div>
                <div>
                  <label className="text-text-secondary text-sm mb-1 block">State *</label>
                  <input value={address.state} onChange={e => setAddress({...address, state: e.target.value})} className="input-gold" required />
                </div>
              </div>
              <button onClick={() => setStep(2)} disabled={!isAddressValid} className="btn-gold mt-6 px-8 py-3 disabled:opacity-50">
                Continue to Payment →
              </button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="bg-bg-card border border-border rounded-xl p-6 animate-fadeIn">
              <h2 className="text-xl font-serif font-semibold text-gold mb-6">{t('checkout.payment_method')}</h2>
              <div className="space-y-3">
                {paymentMethods.map(pm => (
                  <label key={pm.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition ${paymentMethod === pm.id ? 'border-gold bg-gold/5' : 'border-border hover:border-text-muted'}`}>
                    <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id} onChange={() => setPaymentMethod(pm.id)} className="accent-[#D4AF37]" />
                    <span className="text-gold text-xl">{pm.icon}</span>
                    <div>
                      <p className="text-text-primary font-medium">{pm.label}</p>
                      <p className="text-text-muted text-xs">{pm.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="btn-outline px-6 py-3">← Back</button>
                <button onClick={handlePlaceOrder} disabled={loading} className="btn-gold flex-1 py-3 disabled:opacity-50">
                  {loading ? 'Processing...' : `${t('checkout.place_order')} • ${formatCurrency(grandTotal)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-bg-card border border-border rounded-xl p-6 sticky top-24">
            <h3 className="text-lg font-serif font-bold text-gold mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {cart.items?.map(item => item.product && (
                <div key={item.product._id} className="flex gap-3 text-sm">
                  <img src={item.product.images?.[0] || ''} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary text-sm line-clamp-1">{item.product.name}</p>
                    <p className="text-text-muted text-xs">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-gold text-sm font-medium">{formatCurrency(item.product.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-text-muted">Subtotal</span><span>{formatCurrency(totalPrice)}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Shipping</span><span className={shipping === 0 ? 'text-success' : ''}>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</span></div>
              <div className="flex justify-between"><span className="text-text-muted">Tax (GST)</span><span>{formatCurrency(tax)}</span></div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-lg">
                <span>Total</span><span className="text-gold">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
