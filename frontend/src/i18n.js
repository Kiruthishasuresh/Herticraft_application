import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      nav: { home: 'Home', products: 'Products', cart: 'Cart', dashboard: 'Dashboard', login: 'Login', signup: 'Sign Up', logout: 'Logout' },
      home: { hero_title: 'Where Heritage Meets Creativity', hero_subtitle: 'Discover handcrafted treasures from artisans across India', shop_now: 'Shop Now', featured: 'Featured Products', categories: 'Browse Categories', trending: 'Trending Now' },
      product: { add_to_cart: 'Add to Cart', buy_now: 'Buy Now', in_stock: 'In Stock', out_of_stock: 'Out of Stock', reviews: 'Reviews', description: 'Description', seller_info: 'Seller Info', category: 'Category', price: 'Price', rating: 'Rating' },
      cart: { title: 'Shopping Cart', empty: 'Your cart is empty', subtotal: 'Subtotal', shipping: 'Shipping', tax: 'Tax (GST 18%)', total: 'Total', checkout: 'Proceed to Checkout', remove: 'Remove', continue_shopping: 'Continue Shopping' },
      checkout: { title: 'Checkout', shipping_address: 'Shipping Address', payment_method: 'Payment Method', place_order: 'Place Order', success_title: '🎉 Payment Successful!', success_msg: 'Your Heritage Treasure is on the way!' },
      order: { title: 'My Orders', tracking: 'Order Tracking', status: { placed: 'Placed', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered' } },
      dashboard: { overview: 'Overview', products: 'Products', orders: 'Orders', inventory: 'Inventory', reports: 'Reports', users: 'Users', sellers: 'Sellers', reviews: 'Reviews', logs: 'Activity Logs', add_product: 'Add Product', total_revenue: 'Total Revenue', total_orders: 'Total Orders', total_products: 'Total Products' },
      auth: { login: 'Login', signup: 'Sign Up', email: 'Email', password: 'Password', name: 'Full Name', phone: 'Phone', buyer: 'Buyer', seller: 'Seller', admin: 'Admin', shop_name: 'Shop Name', shop_desc: 'Shop Description' },
      report: { daily: 'Daily', monthly: 'Monthly', yearly: 'Yearly', download_pdf: 'Download PDF', download_excel: 'Download Excel', download_csv: 'Download CSV', sales: 'Sales Report', revenue: 'Revenue Report', product_perf: 'Product Performance', inventory: 'Inventory Report', seller_perf: 'Seller Performance', review_report: 'Review Report' },
      common: { search: 'Search...', loading: 'Loading...', no_results: 'No results found', save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', view: 'View', filter: 'Filter', sort: 'Sort', all: 'All' }
    }
  },
  ta: {
    translation: {
      nav: { home: 'முகப்பு', products: 'பொருட்கள்', cart: 'கூடை', dashboard: 'டாஷ்போர்டு', login: 'உள்நுழை', signup: 'பதிவு', logout: 'வெளியேறு' },
      home: { hero_title: 'பாரம்பரியம் படைப்பாற்றலைச் சந்திக்கும் இடம்', hero_subtitle: 'இந்தியா முழுவதும் கைவினைஞர்களின் கைவினைப் பொருட்களைக் கண்டறியுங்கள்', shop_now: 'இப்போது ஷாப்பிங்', featured: 'சிறப்பு பொருட்கள்', categories: 'வகைகள்', trending: 'டிரெண்டிங்' },
      product: { add_to_cart: 'கூடையில் சேர்', buy_now: 'இப்போது வாங்கு', in_stock: 'கையிருப்பு', out_of_stock: 'கையிருப்பில் இல்லை', reviews: 'மதிப்புரைகள்', description: 'விவரம்', seller_info: 'விற்பனையாளர்', category: 'வகை', price: 'விலை', rating: 'மதிப்பீடு' },
      cart: { title: 'கூடை', empty: 'உங்கள் கூடை காலியாக உள்ளது', subtotal: 'மொத்தம்', shipping: 'அனுப்புதல்', tax: 'வரி', total: 'மொத்த தொகை', checkout: 'செக்அவுட்', remove: 'நீக்கு', continue_shopping: 'தொடர்ந்து ஷாப்பிங்' },
      auth: { login: 'உள்நுழை', signup: 'பதிவு செய்', email: 'மின்னஞ்சல்', password: 'கடவுச்சொல்', name: 'பெயர்', buyer: 'வாங்குபவர்', seller: 'விற்பனையாளர்', admin: 'நிர்வாகி' },
      common: { search: 'தேடு...', loading: 'ஏற்றுகிறது...', save: 'சேமி', cancel: 'ரத்து', delete: 'நீக்கு', edit: 'திருத்து', all: 'அனைத்து' }
    }
  }
};

i18n.use(initReactI18next).init({ resources, lng: 'en', fallbackLng: 'en', interpolation: { escapeValue: false } });
export default i18n;
