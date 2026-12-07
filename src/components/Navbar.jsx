import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useUser } from "../context/UserContext";

const CATEGORY_OPTIONS = [
  "All Categories",
  "Tech",
  "Fashion",
  "Kids",
  "Beauty",
  "Books",
  "Gaming",
  "Home & Kitchen",
  "Automotive",
];

const MOCK_DATABASE = [
  "Sony Wireless Headphones",
  "Samsung Galaxy S24",
  "MacBook Pro 16-inch",
  "Ergonomic Backpack",
  "Premium Skincare Serum",
  "Classic Moto Leather Jacket",
];

export default function Navbar({ setLocOpen, setSignInOpen, setInfoOpen }) {
  // 1. Live Order Tracking & Location
  const [hasActiveOrder, setHasActiveOrder] = useState(
    () => !!localStorage.getItem("everbuy_active_order"),
  );
  const [location, setLocation] = useState(
    () => localStorage.getItem("everbuy_location") || "India",
  );

  useEffect(() => {
    const handleOrderChange = () => {
      setHasActiveOrder(!!localStorage.getItem("everbuy_active_order"));
    };
    const handleLocationChange = (e) => {
      setLocation(
        e.detail || localStorage.getItem("everbuy_location") || "India",
      );
    };

    window.addEventListener("orderTelemetryUpdate", handleOrderChange);
    window.addEventListener("everbuyLocationChange", handleLocationChange);
    return () => {
      window.removeEventListener("orderTelemetryUpdate", handleOrderChange);
      window.removeEventListener("everbuyLocationChange", handleLocationChange);
    };
  }, []);

  // 2. Global Contexts
  const { cartCount, cartTotal, setIsCartOpen, cartIconRef } = useCart();
  const { user, logout } = useUser();

  // 3. UI States
  const [showNav, setShowNav] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState("All Categories");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [results, setResults] = useState([]);
  const [showTooltip, setShowTooltip] = useState(false);
  const [comingSoon, setComingSoon] = useState(null);

  // Refs prevent rapid flicker and redundant React re-renders
  const showNavRef = useRef(true);
  const isScrolledRef = useRef(false);

  // 4. Jitter-Free Scroll Listener (Hysteresis + Direction Dead-Zone)
  useEffect(() => {
    let lastScroll = window.scrollY;
    let deltaAccum = 0;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const currentScroll = Math.max(0, window.scrollY);
        const diff = currentScroll - lastScroll;

        // Hysteresis for compact/expand (compacts at >75px, expands at <25px)
        if (!isScrolledRef.current && currentScroll > 75) {
          isScrolledRef.current = true;
          setIsScrolled(true);
        } else if (isScrolledRef.current && currentScroll < 25) {
          isScrolledRef.current = false;
          setIsScrolled(false);
        }

        // Accumulate scroll in same direction to ignore tiny trackpad bounces
        if ((diff > 0 && deltaAccum < 0) || (diff < 0 && deltaAccum > 0)) {
          deltaAccum = diff;
        } else {
          deltaAccum += diff;
        }

        if (currentScroll < 100) {
          if (!showNavRef.current) {
            showNavRef.current = true;
            setShowNav(true);
          }
          deltaAccum = 0;
        } else if (deltaAccum > 15 && showNavRef.current) {
          showNavRef.current = false;
          setShowNav(false);
          setIsCategoryOpen(false);
          deltaAccum = 0;
        } else if (deltaAccum < -15 && !showNavRef.current) {
          showNavRef.current = true;
          setShowNav(true);
          deltaAccum = 0;
        }

        if (currentScroll > 30) {
          setShowTooltip((prev) => (prev ? false : prev));
        }

        lastScroll = currentScroll;
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 5. Sign-in Tooltip Trigger
  useEffect(() => {
    if (!user) {
      const timer = setTimeout(() => setShowTooltip(true), 800);
      return () => clearTimeout(timer);
    }
    setShowTooltip(false);
  }, [user]);

  // 6. Profile Click Handler
  const handleProfileClick = () => {
    setShowTooltip(false);
    if (user) {
      if (window.confirm("Do you want to log out?")) logout();
    } else {
      setSignInOpen(true);
    }
  };

  // 7. Debounced Search Logic
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        setResults(
          MOCK_DATABASE.filter((item) =>
            item.toLowerCase().includes(query.toLowerCase()),
          ),
        );
      } else {
        setResults([]);
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  return (
    <>
      <header
        className={`font-sans fixed top-0 left-0 w-full z-[1000] will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          !showNav
            ? "-translate-y-[120%]"
            : isScrolled
              ? "translate-y-2 sm:translate-y-3"
              : "translate-y-0"
        }`}
      >
        <div
          className={`mx-auto w-full transition-[max-width,border-radius,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            isScrolled
              ? "max-w-[calc(100%-16px)] sm:max-w-[calc(100%-32px)] xl:max-w-[1200px] bg-[#131921]/95 backdrop-blur-sm rounded-[24px] border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.4)] ring-1 ring-white/5"
              : "max-w-[100%] bg-[#131921] border-b border-white/10 shadow-none rounded-none"
          }`}
        >
          {/* TOP BAR - ORIGINAL FLUID FLEX WRAP */}
          <nav
            className={`flex flex-wrap items-center justify-between px-3 sm:px-5 gap-x-2 gap-y-2 sm:gap-y-3 transition-[padding] duration-300 ${
              isScrolled
                ? "py-2 md:h-auto"
                : "py-3 md:h-auto max-w-[1800px] mx-auto"
            }`}
          >
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link
                to="/"
                className="flex items-center gap-1.5 sm:gap-2 no-underline transition-transform duration-300 hover:scale-105 group/logo"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-[#ff9900] to-[#ff3300] blur-[10px] opacity-30 group-hover/logo:opacity-60 transition-opacity duration-500 rounded-full"></div>
                  <svg
                    className="w-7 h-7 sm:w-8 sm:h-8 relative z-10"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 22.5L2 16.7V7.3L12 1.5L22 7.3V16.7L12 22.5Z"
                      stroke="url(#logo-grad)"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 22.5V12M12 12L2 7.3M12 12L22 7.3"
                      stroke="url(#logo-grad)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 1.5L22 7.3L12 12L2 7.3L12 1.5Z"
                      fill="url(#logo-grad)"
                      fillOpacity="0.2"
                    />
                    <defs>
                      <linearGradient
                        id="logo-grad"
                        x1="3"
                        y1="2"
                        x2="21"
                        y2="22"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop stopColor="#FF9900" />
                        <stop offset="1" stopColor="#FF3300" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <div className="flex items-baseline font-sans tracking-tight">
                  <span className="text-[1.4rem] sm:text-[1.6rem] font-black text-white drop-shadow-sm">
                    Ever
                  </span>
                  <span className="text-[1.4rem] sm:text-[1.6rem] font-black bg-clip-text text-transparent bg-gradient-to-br from-[#FF9900] to-[#FF3300] italic drop-shadow-sm">
                    Buy
                  </span>
                </div>
              </Link>
            </div>

            {/* Deliver To */}
            <div
              className="hidden xl:flex flex-col mr-6 ml-5 justify-center h-10 px-3 rounded-xl cursor-pointer transition-colors duration-300 hover:bg-white/10 group/loc relative"
              onClick={() => setLocOpen(true)}
            >
              <p className="text-slate-400 tracking-wide text-[0.75rem] pl-5 m-0 font-semibold group-hover/loc:text-white transition-colors">
                Deliver To
              </p>
              <div className="flex items-center gap-1.5">
                <i className="fa-solid fa-location-dot mb-1 text-green-500 text-[1.10rem] transition-transform duration-500 group-hover/loc:rotate-[360deg] group-hover/loc:scale-125"></i>
                <p className="text-[0.98rem] tracking-wide font-bold m-0 text-white">
                  {location}
                </p>
              </div>
            </div>

            {/* SEARCH BAR */}
            <div className="order-last mr-4 ml-4 w-full md:mt-0 md:order-none md:w-auto md:flex-grow relative flex items-center h-[44px] md:h-[50px] group z-20">
              <div className="relative tracking-wide flex w-full h-full bg-white rounded-full overflow-visible p-1 border border-transparent transition-colors duration-300 shadow-sm group-focus-within:border-[#ff9900] group-focus-within:ring-4 group-focus-within:ring-[#ff9900]/20">
                {/* Category Selector */}
                <div className="hidden lg:flex relative items-center h-full bg-slate-300 hover:bg-slate-200 rounded-full transition-colors duration-300 shrink-0 z-[60]">
                  <button
                    type="button"
                    onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                    onBlur={() =>
                      setTimeout(() => setIsCategoryOpen(false), 200)
                    }
                    className="flex tracking-widest items-center gap-2 px-4 h-full cursor-pointer outline-none focus:outline-none"
                  >
                    <span className="text-[0.85rem] font-medium tracking-wide text-slate-700 whitespace-nowrap">
                      {searchCategory}
                    </span>
                    <i
                      className={`fa-solid tracking-widest fa-chevron-down text-[0.65rem] mt-[1px] text-slate-800 pt-[1px] transition-transform duration-300 ${
                        isCategoryOpen ? "rotate-180" : ""
                      }`}
                    ></i>
                  </button>

                  {isCategoryOpen && (
                    <div className="absolute top-[calc(100%+12px)] left-0 min-w-[180px] bg-[#131921]/95 backdrop-blur-md rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] overflow-hidden border border-white/10 ring-1 ring-white/5 p-1.5 flex flex-col">
                      {CATEGORY_OPTIONS.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setSearchCategory(cat);
                            setIsCategoryOpen(false);
                          }}
                          className={`text-left px-4 py-2.5 rounded-xl transition-colors duration-200 font-medium text-[0.85rem] ${
                            searchCategory === cat
                              ? "bg-[#ff9900]/20 mt-1 mb-1 text-[#ff9900]"
                              : "text-slate-300 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex-grow relative flex items-center">
                  <input
                    type="text"
                    placeholder="Search the network..."
                    className="w-full h-full border-none outline-none px-4 text-[16px] md:text-[0.95rem] bg-transparent text-slate-900 font-normal placeholder:text-slate-400"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  aria-label="Search"
                  className="w-[36px] h-[36px] md:w-[42px] md:h-[42px] shrink-0 rounded-full border-none bg-[#ff9900] hover:bg-[#e38800] text-white text-[0.85rem] md:text-[0.9rem] cursor-pointer flex items-center justify-center transition-colors duration-300 shadow-sm"
                >
                  <i className="fa-solid transition-transform duration-500 hover:-scale-x-100 text-lg fa-magnifying-glass"></i>
                </button>
              </div>

              {/* Search Dropdown Results */}
              {query && (
                <div className="absolute top-[50px] md:top-[55px] left-0 w-full bg-[#131921]/95 backdrop-blur-md rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] z-[9999] overflow-hidden border border-white/10 ring-1 ring-white/5 p-2">
                  {results.length > 0 ? (
                    results.map((item) => (
                      <div
                        key={item}
                        onClick={() => {
                          setQuery(item);
                          setResults([]);
                        }}
                        className="px-4 py-2.5 text-slate-300 cursor-pointer rounded-xl hover:bg-white/10 hover:text-white transition-colors duration-200 flex items-center font-medium tracking-tight text-[0.95rem] group/item"
                      >
                        <i className="fa-solid fa-arrow-turn-up text-[#ff9900] rotate-90 text-[0.7rem] mr-3"></i>{" "}
                        {item}
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-slate-400 text-center">
                      <p className="font-medium tracking-tight text-sm">
                        No active signals found.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT ACTION ICONS */}
            <div className="flex items-center gap-1.5 sm:gap-6">
              {/* PROFILE */}
              <div className="relative flex items-center">
                <div
                  className={`flex items-center gap-1.5 ml-6 sm:gap-2 h-9 sm:h-10 px-1.5 sm:px-2 rounded-full cursor-pointer transition-colors duration-300 hover:bg-white/10 group/profile ${
                    user
                      ? "pr-2.5 sm:pr-3 bg-white/5 border border-white/10"
                      : ""
                  }`}
                  onClick={handleProfileClick}
                >
                  {user ? (
                    <>
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#ff9900] to-[#ff3300] flex items-center justify-center text-white font-bold text-[0.7rem] sm:text-xs shadow-md shrink-0">
                        {(user?.name || user?.displayName || user?.email || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                      <span className="text-white font-medium text-[0.75rem] sm:text-[0.85rem] max-w-[60px] sm:max-w-[100px] truncate block">
                        Hi,{" "}
                        {
                          (
                            user?.name ||
                            user?.displayName ||
                            (user?.email ? user.email.split("@")[0] : "User")
                          ).split(" ")[0]
                        }
                      </span>
                    </>
                  ) : (
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-white/10 bg-transparent flex items-center justify-center group-hover/profile:border-[#ff9900]/50 transition-colors">
                      <i className="fa-solid fa-user text-white group-hover/profile:text-[#ff9900] transition-colors text-[0.85rem] sm:text-[0.95rem]"></i>
                    </div>
                  )}
                </div>

                {/* Sign-In Tooltip */}
                {!user && showTooltip && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowTooltip(false);
                      setSignInOpen(true);
                    }}
                    className="absolute top-[50px] right-0 z-[1000] mt-[6px] w-max max-w-[90vw] bg-white hover:bg-slate-50 cursor-pointer flex items-center gap-2.5 rounded-full px-4 py-2 shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-slate-200 animate-subtle-float transition-colors group/tooltip"
                  >
                    <div className="absolute -top-[5px] right-[15px] sm:right-[20px] w-2.5 h-2.5 bg-white border-t border-l border-slate-200 rotate-45 transition-colors group-hover/tooltip:bg-slate-50"></div>
                    <div className="relative z-10 flex items-center gap-2.5 overflow-hidden">
                      <span className="text-slate-900 font-black text-[0.75rem] sm:text-[0.8rem] whitespace-nowrap truncate">
                        Sign in for the best experience
                      </span>
                      <i className="fa-solid fa-arrow-right pr-[3px] text-slate-400 group-hover/tooltip:text-[#ff9900] group-hover/tooltip:translate-x-0.5 transition-all text-[0.95rem] ml-1 shrink-0"></i>
                    </div>
                  </div>
                )}
              </div>

              {/* Returns & Orders */}
              <Link
                to="/orders"
                className="flex flex-col ml-3 mr-3 justify-center items-center md:items-start h-9 sm:h-10 w-9 sm:w-auto md:px-3 rounded-xl cursor-pointer transition-colors duration-300 hover:bg-white/10 relative group outline-none focus:outline-none"
              >
                {hasActiveOrder && (
                  <span className="absolute top-0 right-0 flex h-2.5 w-2.5 md:h-3 md:w-3 translate-x-0.5 md:translate-x-1 -translate-y-0.5 md:-translate-y-1">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-full w-full bg-emerald-500 border-2 border-[#131921]"></span>
                  </span>
                )}
                <div className="hidden md:flex flex-col">
                  <span className="text-[0.75rem] text-slate-400 font-medium leading-none group-hover:text-white transition-colors">
                    Returns
                  </span>
                  <span className="text-[0.95rem] text-white font-bold leading-tight tracking-wide">
                    &amp; Orders
                  </span>
                </div>
                <i className="fa-solid fa-box-archive flex md:hidden text-slate-200 text-[1rem] group-hover:text-white transition-colors"></i>
              </Link>

              {/* Cart Button */}
              <div
                className="flex items-center gap-2.5 h-9 sm:h-10 px-1.5 sm:px-3 rounded-xl cursor-pointer transition-colors duration-300 hover:bg-white/10 group/cart"
                ref={cartIconRef}
                onClick={() => setIsCartOpen(true)}
              >
                <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-transparent group-hover/cart:border-[#ff9900]/50 transition-colors duration-300">
                  <span className="absolute -top-1 -right-1 text-white bg-[#ff3300] px-1.5 py-[1px] rounded-full font-bold text-[0.65rem] shadow-sm border border-[#131921] z-10">
                    {cartCount}
                  </span>
                  <i className="fa-solid fa-cart-shopping text-slate-200 group-hover/cart:text-[#ff9900] transition-colors text-[1.1rem] sm:text-lg"></i>
                </div>
                <div className="hidden lg:flex flex-col justify-center">
                  <span className="text-[0.75rem] text-slate-400 font-medium group-hover/cart:text-white tracking-wide transition-colors">
                    Manifest
                  </span>
                  <span className="text-[0.95rem] font-bold text-[#ff9900] tracking-wide leading-none">
                    ${cartTotal ? cartTotal.toFixed(2) : "0.00"}
                  </span>
                </div>
              </div>
            </div>
          </nav>

          {/* SMOOTH GRID-COLLAPSE SUB-NAV BELT (No padding-vs-height snapping) */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              isScrolled
                ? "grid-rows-[0fr] opacity-0 pointer-events-none"
                : "grid-rows-[1fr] opacity-100"
            }`}
          >
            <div className="overflow-hidden">
              <div className="sm:overflow-x-hidden overflow-x-scroll overflow-y-hidden scrollbar-hide flex-nowrap whitespace-nowrap flex items-center px-4 sm:px-6 gap-6 text-[0.8rem] sm:text-[0.85rem] font-medium max-w-[1800px] mx-auto tracking-wide overscroll-x-contain touch-pan-x h-[42px] border-t border-white/10">
                <button
                  type="button"
                  className="group flex items-center gap-1.5 px-3 py-1 rounded-full shrink-0 text-white bg-white/10 hover:bg-gray-100 hover:text-black transition-colors outline-none focus:outline-none"
                  onClick={() => setInfoOpen("All Categories")}
                >
                  <i className="fa-solid fa-bars text-base transition-transform duration-300 group-hover:rotate-90"></i>
                  <span>All</span>
                </button>

                <button
                  type="button"
                  onClick={() => setComingSoon("Today's Deals")}
                  className="px-3 py-1 ml-6 mr-6 rounded-full text-slate-100 bg-white/10 hover:bg-gray-100 hover:text-black transition-colors outline-none focus:outline-none shrink-0"
                >
                  Today&apos;s Deals
                </button>
                <button
                  type="button"
                  onClick={() => setComingSoon("Customer Service")}
                  className="px-3 py-1 mr-7 rounded-full text-slate-100 bg-white/10 hover:bg-gray-100 hover:text-black transition-colors outline-none focus:outline-none shrink-0"
                >
                  Customer Service
                </button>
                <button
                  type="button"
                  onClick={() => setComingSoon("Registry")}
                  className="px-3 py-1 mr-7 rounded-full text-slate-100 bg-white/10 hover:bg-gray-100 hover:text-black transition-colors outline-none focus:outline-none shrink-0"
                >
                  Registry
                </button>
                <button
                  type="button"
                  onClick={() => setComingSoon("Gift Cards")}
                  className="px-3 py-1 mr-7 rounded-full text-slate-100 bg-white/10 hover:bg-gray-100 hover:text-black transition-colors outline-none focus:outline-none shrink-0"
                >
                  Gift Cards
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* COMING SOON MODAL */}
      {comingSoon && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 font-sans">
          <div
            className="absolute inset-0 bg-[#05080f]/70 backdrop-blur-sm transition-opacity"
            onClick={() => setComingSoon(null)}
          ></div>

          <div className="relative w-full max-w-[320px] bg-[#0a0f16] rounded-[24px] p-6 shadow-[0_20px_40px_rgba(0,0,0,0.5),0_0_30px_rgba(255,153,0,0.05)] border border-white/10 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[100px] bg-gradient-to-b from-[#ff9900]/15 to-transparent blur-xl rounded-full pointer-events-none"></div>

            <button
              type="button"
              onClick={() => setComingSoon(null)}
              className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors z-20 outline-none focus:outline-none"
            >
              <i className="fa-solid fa-xmark text-sm"></i>
            </button>

            <div className="flex flex-col items-center text-center relative z-10 mt-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#ff9900] to-[#ff3300] p-[1.5px] shadow-lg mb-4 shadow-[#ff9900]/20">
                <div className="w-full h-full bg-[#0a0f16] rounded-[10.5px] flex items-center justify-center">
                  <i className="fa-solid fa-rocket text-lg text-transparent bg-clip-text bg-gradient-to-tr from-[#ff9900] to-[#ff3300]"></i>
                </div>
              </div>

              <h3 className="text-4xl font-black text-white tracking-wide mb-4">
                Coming Soon
              </h3>
              <p className="text-slate-400 font-medium text-[0.85rem] leading-snug mb-5 px-2">
                <span className="text-[#ff9900] tracking-wide font-bold">
                  {comingSoon}
                </span>{" "}
                is currently undergoing polishing.
              </p>

              <button
                type="button"
                onClick={() => setComingSoon(null)}
                className="w-full bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl py-2.5 font-bold text-[0.85rem] transition-all hover:border-[#ff9900]/50 outline-none focus:outline-none active:scale-95"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
