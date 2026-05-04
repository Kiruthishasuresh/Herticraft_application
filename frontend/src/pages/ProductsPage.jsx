import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';

const CATEGORIES = ['Pottery','Textiles','Jewelry','Woodwork','Paintings','Sculptures','Metalwork','Leather','Embroidery','Basketry','Glasswork','Other'];

const ProductsPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    sort: searchParams.get('sort') || 'newest',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
  });

  const fetchProducts = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 12 };
      if (filters.search) params.search = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.sort) params.sort = filters.sort;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.minRating) params.minRating = filters.minRating;

      const res = await productAPI.getAll(params);
      setProducts(res.data.products || []);
      setTotalPages(res.data.pages || 1);
      setTotal(res.data.total || 0);
      setPage(p);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchProducts(1); }, [filters.category, filters.sort, filters.minRating]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', sort: 'newest', minPrice: '', maxPrice: '', minRating: '' });
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      <h1 className="text-4xl font-serif font-bold text-gradient mb-2">{t('nav.products')}</h1>
      <p className="text-text-muted mb-8">Explore {total} handcrafted heritage items</p>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
          <input value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})}
            className="input-gold pl-11 pr-4" placeholder={t('common.search')} />
        </form>
        <select value={filters.sort} onChange={e => setFilters({...filters, sort: e.target.value})}
          className="input-gold w-auto min-w-[180px]">
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
        <button onClick={() => setShowFilters(!showFilters)}
          className="btn-outline flex items-center gap-2 whitespace-nowrap">
          <FiFilter /> {t('common.filter')}
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-bg-card border border-border rounded-xl p-6 mb-8 animate-fadeIn">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gold">Filters</h3>
            <button onClick={clearFilters} className="text-text-muted hover:text-gold text-sm flex items-center gap-1">
              <FiX /> Clear All
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Category */}
            <div>
              <label className="text-text-secondary text-sm mb-2 block">Category</label>
              <select value={filters.category} onChange={e => setFilters({...filters, category: e.target.value})}
                className="input-gold">
                <option value="">{t('common.all')}</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            {/* Price Range */}
            <div>
              <label className="text-text-secondary text-sm mb-2 block">Min Price (₹)</label>
              <input type="number" value={filters.minPrice} onChange={e => setFilters({...filters, minPrice: e.target.value})}
                className="input-gold" placeholder="0" />
            </div>
            <div>
              <label className="text-text-secondary text-sm mb-2 block">Max Price (₹)</label>
              <input type="number" value={filters.maxPrice} onChange={e => setFilters({...filters, maxPrice: e.target.value})}
                className="input-gold" placeholder="50000" />
            </div>
            {/* Rating */}
            <div>
              <label className="text-text-secondary text-sm mb-2 block">Min Rating</label>
              <select value={filters.minRating} onChange={e => setFilters({...filters, minRating: e.target.value})}
                className="input-gold">
                <option value="">Any</option>
                <option value="4">4★ & above</option>
                <option value="3">3★ & above</option>
                <option value="2">2★ & above</option>
              </select>
            </div>
          </div>
          <button onClick={() => fetchProducts(1)} className="btn-gold mt-4">Apply Filters</button>
        </div>
      )}

      {/* Active Filters Tags */}
      {(filters.category || filters.minPrice || filters.maxPrice) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {filters.category && (
            <span className="bg-gold/10 text-gold text-sm px-3 py-1 rounded-full flex items-center gap-1">
              {filters.category}
              <button onClick={() => setFilters({...filters, category: ''})}><FiX size={14} /></button>
            </span>
          )}
          {filters.minPrice && (
            <span className="bg-gold/10 text-gold text-sm px-3 py-1 rounded-full flex items-center gap-1">
              Min: ₹{filters.minPrice}
              <button onClick={() => setFilters({...filters, minPrice: ''})}><FiX size={14} /></button>
            </span>
          )}
          {filters.maxPrice && (
            <span className="bg-gold/10 text-gold text-sm px-3 py-1 rounded-full flex items-center gap-1">
              Max: ₹{filters.maxPrice}
              <button onClick={() => setFilters({...filters, maxPrice: ''})}><FiX size={14} /></button>
            </span>
          )}
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-bg-card rounded-xl overflow-hidden animate-pulse-gold">
              <div className="aspect-square bg-bg-hover" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-bg-hover rounded w-3/4" />
                <div className="h-3 bg-bg-hover rounded w-1/2" />
                <div className="h-6 bg-bg-hover rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-6xl mb-4">🔍</p>
          <h3 className="text-xl font-serif text-text-secondary mb-2">{t('common.no_results')}</h3>
          <p className="text-text-muted">Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="btn-gold mt-4">Clear Filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-12">
          <button onClick={() => fetchProducts(page - 1)} disabled={page <= 1}
            className="btn-outline px-4 py-2 disabled:opacity-30">← Prev</button>
          {[...Array(totalPages)].map((_, i) => (
            <button key={i} onClick={() => fetchProducts(i + 1)}
              className={`w-10 h-10 rounded-lg font-medium transition ${
                page === i + 1 ? 'bg-gold text-black' : 'text-text-muted hover:text-gold hover:bg-bg-hover'
              }`}>{i + 1}</button>
          ))}
          <button onClick={() => fetchProducts(page + 1)} disabled={page >= totalPages}
            className="btn-outline px-4 py-2 disabled:opacity-30">Next →</button>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
