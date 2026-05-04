import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { productAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import StarRating from '../components/StarRating';
import { formatCurrency, formatDate } from '../utils/helpers';
import { FiShoppingCart, FiUser, FiMapPin, FiStar, FiMinus, FiPlus } from 'react-icons/fi';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewLoading, setReviewLoading] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMsg, setCartMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [pRes, rRes] = await Promise.all([
          productAPI.getOne(id),
          reviewAPI.getForProduct(id),
        ]);
        setProduct(pRes.data.product);
        setReviews(rRes.data.reviews || []);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    load();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) return;
    setAddingToCart(true);
    try {
      await addToCart(product._id, quantity);
      setCartMsg('Added to cart!');
      setTimeout(() => setCartMsg(''), 2000);
    } catch (err) { setCartMsg(err.response?.data?.message || 'Error'); }
    setAddingToCart(false);
  };

  const handleBuyNow = async () => {
    if (!user) return;
    await addToCart(product._id, quantity);
    navigate('/checkout');
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    try {
      await reviewAPI.create(id, reviewForm);
      const rRes = await reviewAPI.getForProduct(id);
      setReviews(rRes.data.reviews || []);
      setReviewForm({ rating: 5, title: '', comment: '' });
      const pRes = await productAPI.getOne(id);
      setProduct(pRes.data.product);
    } catch (err) { alert(err.response?.data?.message || 'Error'); }
    setReviewLoading(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-gold border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-6xl mb-4">😕</p>
        <h2 className="text-2xl font-serif text-text-secondary">Product not found</h2>
      </div>
    </div>
  );

  const imgSrc = product.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Product Main Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="bg-bg-card rounded-2xl overflow-hidden border border-border">
          <img src={imgSrc} alt={product.name} className="w-full aspect-square object-cover" />
          {product.videoUrl && (
            <div className="p-4 border-t border-border">
              <a href={product.videoUrl} target="_blank" rel="noopener noreferrer"
                className="text-gold hover:underline text-sm">🎬 Watch Product Video</a>
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-gold text-sm uppercase tracking-widest mb-2">{product.category}</p>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-text-primary mb-3">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              <FiStar className="text-gold fill-gold" />
              <span className="text-gold font-semibold">{product.averageRating?.toFixed(1)}</span>
            </div>
            <span className="text-text-muted">({product.numReviews} {t('product.reviews')})</span>
          </div>

          <p className="text-4xl font-bold text-gold mb-6">{formatCurrency(product.price)}</p>

          <p className="text-text-secondary leading-relaxed mb-6">{product.description}</p>

          {/* Details Table */}
          <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
            {product.material && <div className="bg-bg-card p-3 rounded-lg"><span className="text-text-muted">Material</span><p className="text-text-primary font-medium">{product.material}</p></div>}
            {product.origin && <div className="bg-bg-card p-3 rounded-lg"><span className="text-text-muted">Origin</span><p className="text-text-primary font-medium">{product.origin}</p></div>}
            <div className="bg-bg-card p-3 rounded-lg"><span className="text-text-muted">Stock</span><p className={`font-medium ${product.stock > 0 ? 'text-success' : 'text-danger'}`}>{product.stock > 0 ? `${product.stock} ${t('product.in_stock')}` : t('product.out_of_stock')}</p></div>
            {product.weight && <div className="bg-bg-card p-3 rounded-lg"><span className="text-text-muted">Weight</span><p className="text-text-primary font-medium">{product.weight}</p></div>}
          </div>

          {/* Quantity & Actions */}
          {product.stock > 0 && user?.role === 'buyer' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-text-secondary">Quantity:</span>
                <div className="flex items-center bg-bg-card border border-border rounded-lg">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:text-gold transition"><FiMinus /></button>
                  <span className="px-4 font-semibold">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="p-2 hover:text-gold transition"><FiPlus /></button>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={handleAddToCart} disabled={addingToCart}
                  className="btn-outline flex-1 flex items-center justify-center gap-2 py-3">
                  <FiShoppingCart /> {cartMsg || t('product.add_to_cart')}
                </button>
                <button onClick={handleBuyNow} className="btn-gold flex-1 py-3">{t('product.buy_now')}</button>
              </div>
            </div>
          )}

          {/* Seller Info */}
          {product.seller && (
            <div className="mt-8 bg-bg-card border border-border rounded-xl p-4">
              <h3 className="text-gold font-semibold mb-2 flex items-center gap-2"><FiUser /> {t('product.seller_info')}</h3>
              <p className="text-text-primary font-medium">{product.seller.shopName || product.seller.name}</p>
              {product.seller.shopDescription && <p className="text-text-muted text-sm mt-1">{product.seller.shopDescription}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border mb-8">
        <div className="flex gap-8">
          {['description', 'reviews'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`pb-3 font-medium transition border-b-2 ${activeTab === tab ? 'text-gold border-gold' : 'text-text-muted border-transparent hover:text-text-secondary'}`}>
              {tab === 'description' ? t('product.description') : `${t('product.reviews')} (${product.numReviews})`}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'description' ? (
        <div className="prose prose-invert max-w-none">
          <p className="text-text-secondary leading-relaxed whitespace-pre-line">{product.description}</p>
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-6">
              {product.tags.map(tag => <span key={tag} className="bg-bg-card text-text-muted text-sm px-3 py-1 rounded-full border border-border">#{tag}</span>)}
            </div>
          )}
        </div>
      ) : (
        <div>
          {/* Review Form */}
          {user?.role === 'buyer' && (
            <form onSubmit={submitReview} className="bg-bg-card border border-border rounded-xl p-6 mb-8">
              <h3 className="text-lg font-serif font-semibold text-gold mb-4">Write a Review</h3>
              <div className="mb-4">
                <label className="text-text-secondary text-sm block mb-2">{t('product.rating')}</label>
                <StarRating rating={reviewForm.rating} onRate={r => setReviewForm({...reviewForm, rating: r})} size={28} />
              </div>
              <div className="mb-4">
                <input value={reviewForm.title} onChange={e => setReviewForm({...reviewForm, title: e.target.value})}
                  className="input-gold" placeholder="Review title (optional)" />
              </div>
              <div className="mb-4">
                <textarea value={reviewForm.comment} onChange={e => setReviewForm({...reviewForm, comment: e.target.value})}
                  className="input-gold" rows={3} placeholder="Share your experience..." required />
              </div>
              <button type="submit" disabled={reviewLoading} className="btn-gold disabled:opacity-50">
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <p className="text-text-muted text-center py-8">No reviews yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map(r => (
                <div key={r._id} className="bg-bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gold/20 rounded-full flex items-center justify-center text-gold font-bold">
                        {r.user?.name?.[0] || '?'}
                      </div>
                      <div>
                        <p className="text-text-primary font-medium">{r.user?.name}</p>
                        <p className="text-text-muted text-xs">{formatDate(r.createdAt)}</p>
                      </div>
                    </div>
                    <StarRating rating={r.rating} readonly size={16} />
                  </div>
                  {r.title && <p className="font-semibold text-text-primary mb-1">{r.title}</p>}
                  <p className="text-text-secondary text-sm">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
