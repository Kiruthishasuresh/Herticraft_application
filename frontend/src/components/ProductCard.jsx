import { Link } from 'react-router-dom';
import { FiStar } from 'react-icons/fi';
import { formatCurrency } from '../utils/helpers';

const ProductCard = ({ product }) => {
  const imgSrc = product.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400';

  return (
    <Link to={`/products/${product._id}`} className="block">
      <div className="bg-bg-card rounded-xl overflow-hidden card-hover border border-border group">
        {/* Image */}
        <div className="relative overflow-hidden aspect-square">
          <img src={imgSrc} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
          {product.isFeatured && (
            <span className="absolute top-3 left-3 bg-gold text-black text-xs font-bold px-2 py-1 rounded-full">Featured</span>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white font-semibold">Out of Stock</span>
            </div>
          )}
        </div>
        {/* Info */}
        <div className="p-4">
          <p className="text-text-muted text-xs uppercase tracking-wider mb-1">{product.category}</p>
          <h3 className="font-serif font-semibold text-lg text-text-primary group-hover:text-gold transition line-clamp-1">{product.name}</h3>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1">
              <FiStar className="text-gold fill-gold" size={14} />
              <span className="text-sm text-gold">{product.averageRating?.toFixed(1) || '0.0'}</span>
            </div>
            <span className="text-text-muted text-xs">({product.numReviews || 0})</span>
          </div>
          <p className="text-gold font-bold text-xl mt-2">{formatCurrency(product.price)}</p>
          {product.seller?.shopName && (
            <p className="text-text-muted text-xs mt-1">by {product.seller.shopName}</p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
