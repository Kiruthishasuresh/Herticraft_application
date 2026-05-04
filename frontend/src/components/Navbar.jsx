import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';
import { FiShoppingCart, FiUser, FiMenu, FiX, FiGlobe } from 'react-icons/fi';
import AuthModal from './AuthModal';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModal, setAuthModal] = useState(null); // 'buyer' | 'seller' | 'admin' | null
  const [showUserMenu, setShowUserMenu] = useState(false);

  const toggleLang = () => i18n.changeLanguage(i18n.language === 'en' ? 'ta' : 'en');

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'seller') return '/seller';
    return '/buyer';
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-bg-primary/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-2xl font-bold font-serif text-gradient">HERITCRAFT</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-text-secondary hover:text-gold transition">{t('nav.home')}</Link>
            <Link to="/products" className="text-text-secondary hover:text-gold transition">{t('nav.products')}</Link>
            
            {user && (
              <Link to={getDashboardPath()} className="text-text-secondary hover:text-gold transition">{t('nav.dashboard')}</Link>
            )}

            {/* Cart */}
            {user && user.role === 'buyer' && (
              <Link to="/cart" className="relative text-text-secondary hover:text-gold transition">
                <FiShoppingCart size={22} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gold text-black text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            {/* Language toggle */}
            <button onClick={toggleLang} className="text-text-secondary hover:text-gold transition flex items-center gap-1" title="Toggle Language">
              <FiGlobe size={18} />
              <span className="text-xs">{i18n.language.toUpperCase()}</span>
            </button>

            {/* User menu */}
            {user ? (
              <div className="relative">
                <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 text-text-secondary hover:text-gold transition">
                  <FiUser size={20} />
                  <span className="text-sm">{user.name}</span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-10 bg-bg-card border border-border rounded-lg shadow-lg py-2 min-w-[160px] animate-fadeIn">
                    <Link to={getDashboardPath()} onClick={() => setShowUserMenu(false)} className="block px-4 py-2 text-sm text-text-secondary hover:text-gold hover:bg-bg-hover transition">{t('nav.dashboard')}</Link>
                    <button onClick={() => { logout(); setShowUserMenu(false); navigate('/'); }} className="block w-full text-left px-4 py-2 text-sm text-danger hover:bg-bg-hover transition">{t('nav.logout')}</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={() => setAuthModal('buyer')} className="btn-outline text-sm py-1.5 px-4">{t('auth.buyer')} {t('nav.login')}</button>
                <button onClick={() => setAuthModal('seller')} className="btn-gold text-sm py-1.5 px-4">{t('auth.seller')} {t('nav.login')}</button>
                <button onClick={() => setAuthModal('admin')} className="text-text-muted hover:text-gold text-xs transition">Admin</button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-text-secondary">
            {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-bg-card border-t border-border animate-fadeIn">
            <div className="px-4 py-4 space-y-3">
              <Link to="/" onClick={() => setMenuOpen(false)} className="block text-text-secondary hover:text-gold">{t('nav.home')}</Link>
              <Link to="/products" onClick={() => setMenuOpen(false)} className="block text-text-secondary hover:text-gold">{t('nav.products')}</Link>
              {user && <Link to={getDashboardPath()} onClick={() => setMenuOpen(false)} className="block text-text-secondary hover:text-gold">{t('nav.dashboard')}</Link>}
              {user && user.role === 'buyer' && <Link to="/cart" onClick={() => setMenuOpen(false)} className="block text-text-secondary hover:text-gold">{t('nav.cart')} ({totalItems})</Link>}
              <button onClick={toggleLang} className="text-text-secondary hover:text-gold flex items-center gap-2"><FiGlobe /> {i18n.language === 'en' ? 'தமிழ்' : 'English'}</button>
              {user ? (
                <button onClick={() => { logout(); setMenuOpen(false); navigate('/'); }} className="text-danger">{t('nav.logout')}</button>
              ) : (
                <div className="space-y-2 pt-2 border-t border-border">
                  <button onClick={() => { setAuthModal('buyer'); setMenuOpen(false); }} className="btn-outline w-full text-sm">{t('auth.buyer')} {t('nav.login')}</button>
                  <button onClick={() => { setAuthModal('seller'); setMenuOpen(false); }} className="btn-gold w-full text-sm">{t('auth.seller')} {t('nav.login')}</button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Auth Modal */}
      {authModal && <AuthModal role={authModal} onClose={() => setAuthModal(null)} />}
    </>
  );
};

export default Navbar;
