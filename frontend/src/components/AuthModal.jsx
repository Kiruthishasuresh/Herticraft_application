import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { FiX, FiEye, FiEyeOff } from 'react-icons/fi';

const AuthModal = ({ role, onClose }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const { t } = useTranslation();

  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', shopName: '', shopDescription: '' });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password, role);
      } else {
        await register({ ...form, role });
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  };

  const roleLabels = { buyer: t('auth.buyer'), seller: t('auth.seller'), admin: t('auth.admin') };
  const roleColors = { buyer: 'from-green-600 to-emerald-700', seller: 'from-amber-600 to-yellow-700', admin: 'from-red-600 to-rose-700' };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="bg-bg-card rounded-2xl w-full max-w-md mx-4 animate-fadeIn overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className={`bg-gradient-to-r ${roleColors[role]} p-6 relative`}>
          <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white transition"><FiX size={20} /></button>
          <h2 className="text-2xl font-serif font-bold text-white">{roleLabels[role]} {isLogin ? t('auth.login') : t('auth.signup')}</h2>
          <p className="text-white/70 text-sm mt-1">HERITCRAFT</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-danger/10 text-danger text-sm p-3 rounded-lg">{error}</div>}

          {!isLogin && (
            <div>
              <label className="text-text-secondary text-sm mb-1 block">{t('auth.name')}</label>
              <input name="name" value={form.name} onChange={handleChange} className="input-gold" required placeholder="Enter your name" />
            </div>
          )}

          <div>
            <label className="text-text-secondary text-sm mb-1 block">{t('auth.email')}</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="input-gold" required placeholder="email@example.com" />
          </div>

          <div className="relative">
            <label className="text-text-secondary text-sm mb-1 block">{t('auth.password')}</label>
            <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} className="input-gold pr-10" required placeholder="••••••••" />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-8 text-text-muted hover:text-gold">
              {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>

          {!isLogin && role === 'seller' && (
            <>
              <div>
                <label className="text-text-secondary text-sm mb-1 block">{t('auth.shop_name')}</label>
                <input name="shopName" value={form.shopName} onChange={handleChange} className="input-gold" placeholder="Your shop name" />
              </div>
              <div>
                <label className="text-text-secondary text-sm mb-1 block">{t('auth.shop_desc')}</label>
                <textarea name="shopDescription" value={form.shopDescription} onChange={handleChange} className="input-gold" rows={2} placeholder="Describe your craft" />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-gold w-full py-3 text-center disabled:opacity-50">
            {loading ? t('common.loading') : (isLogin ? t('auth.login') : t('auth.signup'))}
          </button>

          {role !== 'admin' && (
            <p className="text-center text-text-muted text-sm">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button type="button" onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-gold hover:underline">
                {isLogin ? t('auth.signup') : t('auth.login')}
              </button>
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
