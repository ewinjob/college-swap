import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  FaWhatsapp, 
  FaEnvelope, 
  FaMapMarkerAlt, 
  FaShieldAlt, 
  FaArrowLeft,
  FaShareAlt,
  FaExchangeAlt,
  FaTag,
  FaClock,
  FaBookmark,
  FaRegBookmark
} from 'react-icons/fa';
import { getProductByIdAPI, getAllProductsAPI } from '../services/apiService';
import { getWhatsAppLink, getMailtoLink } from '../utils/contactSeller';
import { formatCurrency } from '../utils/formatCurrency';
import { formatPostedDateTime } from '../utils/formatDate';
import { showToast, showLoginRequiredAlert } from '../utils/alerts';
import ProductCard from '../components/cards/ProductCard';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);

  // Fetch product & related items from backend API
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await getProductByIdAPI(id);
        if (response && response.status === 200 && response.data) {
          const item = response.data;
          setProduct(item);

          // Check bookmark status
          try {
            const savedIds = JSON.parse(localStorage.getItem('savedProductIds') || '[]');
            setIsSaved(savedIds.includes(String(item._id || item.id)));
          } catch {
            setIsSaved(false);
          }

          // Fetch related items from backend
          try {
            const allRes = await getAllProductsAPI();
            if (allRes && allRes.data) {
              const related = allRes.data.filter(
                (p) => String(p._id || p.id) !== String(item._id || item.id) &&
                (p.collegeId === item.collegeId || p.categoryId === item.categoryId)
              ).slice(0, 3);
              setRelatedProducts(related);
            }
          } catch {
            setRelatedProducts([]);
          }
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.error('Failed to fetch product by ID:', err);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleToggleSave = () => {
    if (!product) return;
    const itemId = String(product._id || product.id);
    let savedIds;
    try {
      savedIds = JSON.parse(localStorage.getItem('savedProductIds') || '[]');
    } catch {
      savedIds = [];
    }

    if (savedIds.includes(itemId)) {
      savedIds = savedIds.filter(x => x !== itemId);
      setIsSaved(false);
      showToast('Removed from saved items', 'info');
    } else {
      savedIds.push(itemId);
      setIsSaved(true);
      showToast('Saved to your bookmarks! 🔖');
    }
    localStorage.setItem('savedProductIds', JSON.stringify(savedIds));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    showToast('Listing link copied to clipboard! 📋');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center space-y-3">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
        <p className="text-xs text-slate-500 font-medium">Loading item details from server...</p>
      </div>
    );
  }

  // If product is not found
  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center space-y-4">
        <div className="text-5xl">🔍</div>
        <h1 className="text-2xl font-black text-slate-900">Item Not Found</h1>
        <p className="text-sm text-slate-500">
          The listing with ID #{id} doesn&apos;t exist or has already been swapped by another student.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-sky-500 to-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/20 hover:from-sky-600 hover:to-blue-700 transition"
        >
          <FaArrowLeft />
          <span>Browse All Available Campus Items</span>
        </Link>
      </div>
    );
  }

  // Fallbacks for richer display if optional keys are omitted
  const sellerEmail = product.sellerEmail || `${product.sellerName?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'student'}@gmail.com`;
  const meetupLocation = product.meetupLocation || `${product.college} - Main College Canteen or Central Library steps`;
  const description = product.description || `Original ${product.title} in ${product.condition} condition. Well-maintained and used for campus studies. Ideal for semester coursework, exams, and lab sessions at ${product.college}. Available for direct pickup on campus.`;
  const originalPrice = product.originalPrice || (product.price > 0 ? Math.round(product.price * 1.8) : null);

  const whatsappUrl = getWhatsAppLink(product.sellerPhone, product.title, product.college);
  const emailUrl = getMailtoLink(sellerEmail, product.title, product.college);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* 1. Breadcrumbs & Top Navigation */}
      <div className="flex flex-wrap items-center justify-between text-xs sm:text-sm text-slate-500 gap-3 border-b border-slate-200/60 pb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-sky-600 font-semibold transition">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-sky-600 font-semibold transition">Listings</Link>
          <span>/</span>
          <span className="text-slate-400 truncate max-w-[150px] sm:max-w-xs">{product.category}</span>
          <span>/</span>
          <span className="font-bold text-slate-900 truncate max-w-[200px]">{product.title}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleSave}
            className={`flex items-center gap-1.5 text-xs font-semibold border px-3.5 py-1.5 rounded-lg shadow-xs transition cursor-pointer ${
              isSaved
                ? 'bg-sky-50 border-sky-300 text-sky-700'
                : 'bg-white border-slate-200 text-slate-700 hover:text-sky-600 hover:border-sky-300'
            }`}
          >
            {isSaved ? <FaBookmark className="text-xs text-sky-600" /> : <FaRegBookmark className="text-xs" />}
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-sky-600 bg-white border border-slate-200 px-3.5 py-1.5 rounded-lg shadow-xs hover:border-sky-300 transition cursor-pointer"
          >
            <FaShareAlt className="text-xs" />
            <span>{copied ? 'Link Copied!' : 'Share Listing'}</span>
          </button>
        </div>
      </div>

      {/* 2. Main Product View Section (2-Column Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Image Showcase & Meetup Badge */}
        <div className="lg:col-span-7 space-y-5">
          
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md shadow-sky-500/5 relative">
            <div className="relative aspect-[4/3] w-full bg-slate-100">
              <img
                src={product.image}
                alt={product.title}
                className="h-full w-full object-cover"
              />

              {/* Price / Deal Overlay Badge */}
              <div className="absolute top-4 left-4">
                <span className={`rounded-full px-4 py-1.5 text-sm font-black shadow-lg backdrop-blur-md ${
                  product.isFree
                    ? 'bg-sky-500 text-white'
                    : product.isSwap
                    ? 'bg-amber-500 text-white'
                    : 'bg-slate-900/90 text-white'
                }`}>
                  {product.isSwap && <FaExchangeAlt className="inline mr-1.5 text-xs" />}
                  {formatCurrency(product.price, product.isFree, product.isSwap)}
                </span>
              </div>

              {/* Condition Badge */}
              <div className="absolute top-4 right-4">
                <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-md backdrop-blur-md border border-slate-200">
                  ✨ {product.condition}
                </span>
              </div>
            </div>
          </div>

          {/* Campus Meetup Note Card */}
          <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-5 space-y-1.5">
            <h4 className="font-bold text-sky-950 text-sm flex items-center gap-2">
              <span className="text-base">📍</span> Suggested Campus Meetup Spot:
            </h4>
            <p className="text-xs text-sky-900 leading-relaxed font-medium">
              {meetupLocation}
            </p>
            <p className="text-[11px] text-sky-700/80 pt-1">
              • Agree with the seller on a convenient time between classes or during lunch break.
            </p>
          </div>

          {/* Campus Safety Tips */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <FaShieldAlt className="text-sky-600 text-sm" />
              <span>Campus Safety Guidelines</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-500 text-[11px]">
              <li>Meet in daylight in busy campus zones (canteen, library porch, department lobby).</li>
              <li>Always inspect the item (screws on drafter, buttons on calculator) before paying.</li>
              <li>Pay using UPI (Google Pay, Paytm) or cash directly upon inspection.</li>
            </ul>
          </div>

        </div>

        {/* Right Column: Specs, Seller Info & Direct CTAs */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Card: Title, Price & Details */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-5">
            
            {/* Category & Posted Date */}
            <div className="flex items-center justify-between text-xs">
              <span className="rounded-full bg-sky-100 px-3 py-1 font-bold uppercase tracking-wider text-sky-800 border border-sky-200 text-[10px]">
                {product.category}
              </span>
              <span className="text-slate-400 flex items-center gap-1 text-[11px]">
                <FaClock className="text-[10px]" />
                <span>Posted {formatPostedDateTime(product.createdAt, product.postedTime || 'recently')}</span>
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug">
              {product.title}
            </h1>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 pt-1 border-b border-slate-100 pb-4">
              <span className="text-3xl sm:text-4xl font-black text-slate-900">
                {formatCurrency(product.price, product.isFree, product.isSwap)}
              </span>
              {originalPrice && !product.isFree && !product.isSwap && (
                <>
                  <span className="text-sm text-slate-400 line-through">
                    ₹{originalPrice}
                  </span>
                  <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full border border-sky-200">
                    Save {Math.round(((originalPrice - product.price) / originalPrice) * 100)}%
                  </span>
                </>
              )}
            </div>

            {/* Campus & Key Specs Grid */}
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <FaMapMarkerAlt className="text-sky-500 shrink-0 text-sm" />
                <span className="font-bold">{product.college}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <FaTag className="text-sky-500 shrink-0 text-sm" />
                <span>Condition: <strong className="text-slate-900">{product.condition}</strong></span>
              </div>
            </div>

            {/* Primary Action: Direct WhatsApp Connect */}
            <div className="pt-2 space-y-3">
              {(() => {
                const isLoggedIn = Boolean(sessionStorage.getItem('token') || localStorage.getItem('token'));
                const handleRequireLogin = (e) => {
                  if (!isLoggedIn) {
                    e.preventDefault();
                    showLoginRequiredAlert(navigate, `/products/${id}`, 'buy items or contact sellers');
                  }
                };
                return (
                  <>
                    <a
                      href={isLoggedIn ? whatsappUrl : '#'}
                      target={isLoggedIn ? '_blank' : undefined}
                      rel={isLoggedIn ? 'noopener noreferrer' : undefined}
                      onClick={handleRequireLogin}
                      className="flex items-center justify-center gap-2.5 w-full rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 px-4 text-sm shadow-md shadow-emerald-500/20 hover:shadow-lg transition duration-200 cursor-pointer"
                    >
                      <FaWhatsapp className="text-xl" />
                      <span>Chat with {product.sellerName} on WhatsApp</span>
                    </a>

                    <a
                      href={isLoggedIn ? emailUrl : '#'}
                      onClick={handleRequireLogin}
                      className="flex items-center justify-center gap-2 w-full rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-700 text-slate-700 font-bold py-3 px-4 text-xs transition cursor-pointer"
                    >
                      <FaEnvelope className="text-slate-500 text-sm" />
                      <span>Send Email Inquiry</span>
                    </a>
                  </>
                );
              })()}
            </div>

            <p className="text-[11px] text-center text-slate-400">
              No middleman fee • Direct student-to-student deal
            </p>

          </div>

          {/* Seller Profile Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Student Seller Information
            </h3>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-sky-500 to-blue-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-sky-500/20 shrink-0">
                {product.sellerName ? product.sellerName.charAt(0) : 'S'}
              </div>
              <div className="overflow-hidden">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 flex-wrap">
                  <span>{product.sellerName}</span>
                  <span className="text-[10px] font-bold text-sky-800 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                    Verified Student
                  </span>
                </h4>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {product.college}
                </p>
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                  {sessionStorage.getItem('token') || localStorage.getItem('token')
                    ? `📞 +91 ${product.sellerPhone}`
                    : '🔒 Sign in to view phone number'}
                </p>
              </div>
            </div>
          </div>

          {/* Item Description Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Item Description & Notes
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>

        </div>

      </div>

      {/* 3. Related / More Items Section */}
      {relatedProducts.length > 0 && (
        <div className="pt-8 border-t border-slate-200/80 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                More Items You Might Like
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Similar items and other listings from {product.college}.
              </p>
            </div>
            <Link
              to="/products"
              className="text-xs sm:text-sm font-bold text-sky-600 hover:text-sky-700"
            >
              View All &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id || item.id} product={item} />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
