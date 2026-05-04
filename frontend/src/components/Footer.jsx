import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

const Footer = () => (
  <footer className="bg-bg-card border-t border-border mt-16">
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="md:col-span-1">
          <h3 className="text-2xl font-serif font-bold text-gradient mb-3">HERITCRAFT</h3>
          <p className="text-text-muted text-sm leading-relaxed">Where Heritage Meets Creativity. A premium artisan marketplace celebrating India's rich craft heritage.</p>
        </div>
        {/* Quick Links */}
        <div>
          <h4 className="text-gold font-semibold mb-4">Quick Links</h4>
          <div className="space-y-2">
            <Link to="/" className="block text-text-muted hover:text-gold text-sm transition">Home</Link>
            <Link to="/products" className="block text-text-muted hover:text-gold text-sm transition">Products</Link>
            <Link to="/products?category=Pottery" className="block text-text-muted hover:text-gold text-sm transition">Pottery</Link>
            <Link to="/products?category=Textiles" className="block text-text-muted hover:text-gold text-sm transition">Textiles</Link>
          </div>
        </div>
        {/* Categories */}
        <div>
          <h4 className="text-gold font-semibold mb-4">Categories</h4>
          <div className="space-y-2">
            {['Jewelry', 'Woodwork', 'Paintings', 'Sculptures'].map(c => (
              <Link key={c} to={`/products?category=${c}`} className="block text-text-muted hover:text-gold text-sm transition">{c}</Link>
            ))}
          </div>
        </div>
        {/* Contact */}
        <div>
          <h4 className="text-gold font-semibold mb-4">Contact</h4>
          <div className="space-y-3 text-text-muted text-sm">
            <p className="flex items-center gap-2"><FiMail className="text-gold" /> support@heritcraft.com</p>
            <p className="flex items-center gap-2"><FiPhone className="text-gold" /> +91 98765 43210</p>
            <p className="flex items-center gap-2"><FiMapPin className="text-gold" /> Chennai, Tamil Nadu, India</p>
          </div>
        </div>
      </div>
      <div className="border-t border-border mt-8 pt-6 text-center text-text-muted text-sm">
        <p>&copy; {new Date().getFullYear()} HERITCRAFT. All rights reserved. Crafted with ♥ for Indian artisans.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
