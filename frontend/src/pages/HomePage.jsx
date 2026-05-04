import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const heroSlides = [
  { title: 'Discover Handcrafted Heritage', subtitle: 'Unique artisan treasures from across India', bg: 'from-amber-900/80 via-black/60 to-black', img: 'https://images.unsplash.com/photo-1567591370504-83a1b5b9e5e6?w=1200' },
  { title: 'New Arrivals This Season', subtitle: 'Explore fresh collections from master craftsmen', bg: 'from-emerald-900/80 via-black/60 to-black', img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200' },
  { title: 'Special Offers on Textiles', subtitle: 'Up to 30% off on handwoven fabrics & sarees', bg: 'from-purple-900/80 via-black/60 to-black', img: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1200' },
];

const categoryImages = {
  Pottery: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=400',
  Textiles: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400',
  Jewelry: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400',
  Woodwork: 'https://images.unsplash.com/photo-1602928309532-b7d1c1c3f4e0?w=400',
  Paintings: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=400',
  Sculptures: 'https://images.unsplash.com/photo-1567591370504-83a1b5b9e5e6?w=400',
  Metalwork: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400',
  Embroidery: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400',
};

const HomePage = () => {
  const { t } = useTranslation();
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [slide, setSlide] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, trendRes, catRes] = await Promise.all([
          productAPI.getFeatured(),
          productAPI.getAll({ sort: 'rating', limit: 4 }),
          productAPI.getCategories(),
        ]);
        setFeatured(featRes.data.products || []);
        setTrending(trendRes.data.products || []);
        setCategories(catRes.data.categories || []);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    load();
  }, []);

  // Auto-slide hero
  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % heroSlides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-muted">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      {/* Hero Slider */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        {heroSlides.map((s, i) => (
          <div key={i} className={`absolute inset-0 transition-opacity duration-1000 ${i === slide ? 'opacity-100' : 'opacity-0'}`}>
            <img src={s.img} alt="" className="w-full h-full object-cover" />
            <div className={`absolute inset-0 bg-gradient-to-r ${s.bg}`} />
          </div>
        ))}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 w-full">
            <div className="max-w-2xl">
              <h1 className="text-5xl md:text-7xl font-serif font-bold text-white mb-4 leading-tight">
                {heroSlides[slide].title}
              </h1>
              <p className="text-xl text-white/80 mb-8">{heroSlides[slide].subtitle}</p>
              <Link to="/products" className="btn-gold text-lg px-8 py-3 inline-flex items-center gap-2">
                {t('home.shop_now')} <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
        {/* Slide controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 z-10">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)}
              className={`w-3 h-3 rounded-full transition-all ${i === slide ? 'bg-gold w-8' : 'bg-white/40 hover:bg-white/60'}`} />
          ))}
        </div>
        <button onClick={() => setSlide(s => (s - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-white transition">
          <FiChevronLeft size={24} />
        </button>
        <button onClick={() => setSlide(s => (s + 1) % heroSlides.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-white transition">
          <FiChevronRight size={24} />
        </button>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-serif font-bold text-gradient mb-8">{t('home.categories')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.slice(0, 8).map(cat => (
            <Link key={cat._id} to={`/products?category=${cat._id}`}
              className="relative group rounded-xl overflow-hidden aspect-square card-hover">
              <img src={categoryImages[cat._id] || categoryImages.Pottery} alt={cat._id}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <h3 className="text-white font-serif font-bold text-lg">{cat._id}</h3>
                <p className="text-gold text-sm">{cat.count} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-serif font-bold text-gradient">{t('home.featured')}</h2>
          <Link to="/products?featured=true" className="text-gold hover:underline flex items-center gap-1">
            View All <FiArrowRight />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featured.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      {/* Trending */}
      {trending.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-16">
          <h2 className="text-3xl font-serif font-bold text-gradient mb-8">{t('home.trending')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {trending.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="bg-gradient-to-r from-gold-dark via-gold to-gold-light py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-serif font-bold text-black mb-4">Become a Seller</h2>
          <p className="text-black/70 text-lg mb-6 max-w-2xl mx-auto">
            Share your craft with the world. Join thousands of artisans on HERITCRAFT and reach customers who value heritage.
          </p>
          <Link to="/" className="bg-black text-gold font-bold px-8 py-3 rounded-lg hover:bg-gray-900 transition inline-block">
            Start Selling Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
