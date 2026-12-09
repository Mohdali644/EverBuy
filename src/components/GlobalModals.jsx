import { useState, useEffect, useRef } from "react";

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "India",
  "Canada",
  "Australia",
  "Germany",
];
const DISCOUNT_POOL = [10, 12, 15, 18, 20, 25, 30];

const generateUniqueOffer = () => {
  const lastPercent = Number(localStorage.getItem("everbuy_last_discount"));
  const available = DISCOUNT_POOL.filter((p) => p !== lastPercent);
  const percent = available[Math.floor(Math.random() * available.length)];
  const offer = { code: `EVERBUY${percent}`, percent };

  localStorage.setItem("everbuy_last_discount", String(percent));
  localStorage.setItem("everbuy_active_promo", JSON.stringify(offer));
  return offer;
};

export default function GlobalModals({
  locOpen,
  setLocOpen,
  infoOpen,
  setInfoOpen,
}) {
  const progressBarRef = useRef(null);
  const hasShownExitRef = useRef(false);

  // GPU-composited scroll progress bar
  useEffect(() => {
    let ticking = false;
    const updateProgress = () => {
      const scrollTop = document.documentElement.scrollTop;
      const height =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const ratio =
        height > 0 ? Math.min(Math.max(scrollTop / height, 0), 1) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [activeCountry, setActiveCountry] = useState(
    () => localStorage.getItem("everbuy_location") || "India",
  );

  const handleCountrySelect = (country) => {
    setActiveCountry(country);
    localStorage.setItem("everbuy_location", country);
    window.dispatchEvent(
      new CustomEvent("everbuyLocationChange", { detail: country }),
    );
    setLocOpen(false);
  };

  // Dynamic Exit Intent Offer (different discount every visit)
  const [showExit, setShowExit] = useState(false);
  const [offer, setOffer] = useState({ code: "EVERBUY15", percent: 15 });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleMouseLeave = (e) => {
      if (e.clientY < 0 && !hasShownExitRef.current) {
        hasShownExitRef.current = true;
        setOffer(generateUniqueOffer());
        setCopied(false);
        setShowExit(true);
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(offer.code);
    setCopied(true);
  };

  return (
    <>
      {/* GPU-accelerated Scroll Progress Bar */}
      <div
        ref={progressBarRef}
        className="fixed top-0 left-0 w-full h-1 origin-left bg-gradient-to-r from-[#ff9900] to-[#f26a21] z-[999999] will-change-transform pointer-events-none"
        style={{ transform: "scaleX(0)" }}
      />

      {/* Dynamic Info Panel */}
      <div
        className={`fixed top-[100px] right-5 w-[350px] bg-white rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.2)] p-6 z-[9999] transition-transform duration-300 ease-in-out ${
          infoOpen ? "translate-x-0" : "translate-x-[120%] pointer-events-none"
        }`}
      >
        <button
          onClick={() => setInfoOpen(null)}
          className="absolute top-3 right-5 text-2xl font-bold hover:text-[#f26a21] transition-colors"
        >
          &times;
        </button>
        <h2 className="text-xl font-bold mb-2">{infoOpen || "EverBuy"}</h2>
        <p className="text-gray-600">
          Welcome to the {infoOpen} portal. Explore products.
        </p>
      </div>

      {/* Exit Intent Modal with Dynamic Random Discount */}
      {showExit && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[30000] flex justify-center items-center"
          onClick={() => setShowExit(false)}
        >
          <div
            className="bg-gradient-to-br from-[#131a22] to-[#232f3e] p-12 rounded-3xl w-[90%] max-w-[500px] text-center text-white border border-white/10 shadow-[0_25px_50px_rgba(242,106,33,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[2.2rem] text-[#f26a21] font-bold mb-2">
              Wait! Don&apos;t leave yet.
            </h2>
            <p className="text-[1.1rem] text-gray-300 mb-6">
              Complete your order today and take an extra{" "}
              <span className="text-[#ff9900] font-extrabold">
                {offer.percent}%
              </span>{" "}
              off on your entire manifest.
            </p>
            <button
              type="button"
              onClick={handleCopyCode}
              className={`w-full p-4 border-2 border-dashed text-2xl tracking-[2px] rounded-lg cursor-pointer transition-colors font-bold ${
                copied
                  ? "bg-[#4BB543] border-[#4BB543] text-white"
                  : "bg-white/10 border-[#f26a21] text-white hover:bg-white/15"
              }`}
            >
              {copied ? "COPIED!" : offer.code}
            </button>
            <button
              onClick={() => setShowExit(false)}
              className="w-full mt-6 bg-white hover:bg-gray-200 text-black font-bold py-4 rounded-xl transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* Location Modal */}
      {locOpen && (
        <div
          className="fixed inset-0 bg-[#131a22]/70 backdrop-blur-sm z-[30000] flex justify-center items-center"
          onClick={() => setLocOpen(false)}
        >
          <div
            className="bg-white w-[90%] max-w-[380px] rounded-2xl p-8 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLocOpen(false)}
              className="absolute top-4 right-5 text-2xl text-gray-400 hover:text-[#f26a21] transition-colors"
            >
              &times;
            </button>
            <h2 className="text-xl font-extrabold mb-2 text-slate-900">
              Choose your location
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Delivery options and speeds may vary based on your active
              location.
            </p>
            <div className="max-h-[320px] overflow-y-auto border border-gray-100 rounded-xl mt-4">
              {COUNTRIES.map((c) => (
                <div
                  key={c}
                  onClick={() => handleCountrySelect(c)}
                  className={`p-4 border-b flex justify-between cursor-pointer transition-colors ${
                    activeCountry === c
                      ? "bg-[#f26a21]/10 text-[#f26a21] font-bold"
                      : "hover:bg-gray-50 text-slate-700"
                  }`}
                >
                  <span>{c}</span>
                  {activeCountry === c && <i className="fa-solid fa-check" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
