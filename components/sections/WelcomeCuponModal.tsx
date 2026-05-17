// components/WelcomeCouponModal.tsx
"use client";

import { useEffect, useState } from "react";

interface CouponData {
  code: string;
  discount_type: "fixed" | "percent";
  discount_value: number;
  min_order_amount: number;
  description: string;
  valid_until: string | null;
}

interface Props {
  coupon: CouponData;
  onClose: () => void;
}

export default function WelcomeCouponModal({ coupon, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Slight delay so animation triggers after mount
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 400);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(coupon.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const discountLabel =
    coupon.discount_type === "fixed"
      ? `৳${coupon.discount_value} ছাড়`
      : `${coupon.discount_value}% ছাড়`;

  const validUntilLabel = coupon.valid_until
    ? `${new Date(coupon.valid_until).toLocaleDateString("bn-BD")} পর্যন্ত`
    : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Playfair+Display:wght@700;800&display=swap');

        .wcm-backdrop {
          position: fixed; inset: 0; z-index: 9999;
          background: rgba(10, 5, 20, 0.75);
          backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center;
          padding: 16px;
          opacity: 0; transition: opacity 0.35s ease;
        }
        .wcm-backdrop.visible { opacity: 1; }

        .wcm-card {
          position: relative;
          background: #0e0a1a;
          border: 1px solid rgba(220,170,80,0.25);
          border-radius: 24px;
          width: 100%; max-width: 420px;
          overflow: hidden;
          transform: translateY(60px) scale(0.94);
          transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.35s ease;
          opacity: 0;
          box-shadow: 0 0 80px rgba(220,160,40,0.15), 0 30px 60px rgba(0,0,0,0.6);
        }
        .wcm-backdrop.visible .wcm-card {
          transform: translateY(0) scale(1);
          opacity: 1;
        }

        /* Glowing top strip */
        .wcm-glow-strip {
          height: 3px;
          background: linear-gradient(90deg, transparent, #d4a017, #f5c842, #d4a017, transparent);
          animation: shimmer 2.5s ease-in-out infinite;
        }
        @keyframes shimmer {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }

        /* Stars burst area */
        .wcm-hero {
          padding: 36px 32px 0;
          text-align: center;
          position: relative;
        }
        .wcm-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(212,160,23,0.12);
          border: 1px solid rgba(212,160,23,0.3);
          border-radius: 100px;
          padding: 5px 14px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 12px; font-weight: 600;
          color: #f5c842;
          letter-spacing: 0.5px;
          margin-bottom: 20px;
        }
        .wcm-amount {
          font-family: 'Playfair Display', serif;
          font-size: 72px;
          font-weight: 800;
          line-height: 1;
          background: linear-gradient(135deg, #f5c842 0%, #d4a017 50%, #f5c842 100%);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 0 20px rgba(245,200,66,0.4));
          margin-bottom: 4px;
        }
        .wcm-amount-label {
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 16px; color: #b08a2a; font-weight: 500;
          margin-bottom: 8px;
        }
        .wcm-title {
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 22px; font-weight: 700;
          color: #fff;
          margin-bottom: 6px;
          line-height: 1.3;
        }
        .wcm-desc {
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 13px; color: rgba(255,255,255,0.5);
          line-height: 1.6;
        }

        /* Dashed divider (coupon tear) */
        .wcm-divider {
          display: flex; align-items: center;
          gap: 0; margin: 28px 0 0;
          position: relative;
        }
        .wcm-divider::before, .wcm-divider::after {
          content: '';
          width: 22px; height: 22px;
          border-radius: 50%;
          background: #09050f;
          flex-shrink: 0;
          border: 1px solid rgba(220,170,80,0.2);
          position: relative; z-index: 1;
        }
        .wcm-dashes {
          flex: 1;
          border-top: 2px dashed rgba(212,160,23,0.25);
        }

        /* Code section */
        .wcm-bottom {
          padding: 20px 32px 28px;
        }
        .wcm-min-note {
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 12px; color: rgba(255,255,255,0.4);
          text-align: center; margin-bottom: 16px;
        }
        .wcm-min-note span { color: #f5c842; font-weight: 600; }

        .wcm-code-wrap {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(212,160,23,0.2);
          border-radius: 12px;
          padding: 12px 14px;
          margin-bottom: 16px;
        }
        .wcm-code-label {
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 11px; color: rgba(255,255,255,0.35);
          font-weight: 500; letter-spacing: 0.8px;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .wcm-code {
          flex: 1;
          font-family: 'Courier New', monospace;
          font-size: 20px; font-weight: 700;
          color: #f5c842;
          letter-spacing: 2px;
          text-align: center;
        }
        .wcm-copy-btn {
          background: rgba(212,160,23,0.15);
          border: 1px solid rgba(212,160,23,0.3);
          border-radius: 8px;
          padding: 6px 12px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 12px; font-weight: 600;
          color: #f5c842;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .wcm-copy-btn:hover {
          background: rgba(212,160,23,0.3);
        }
        .wcm-copy-btn.copied {
          background: rgba(50,200,100,0.15);
          border-color: rgba(50,200,100,0.4);
          color: #50c878;
        }

        .wcm-cta {
          width: 100%;
          background: linear-gradient(135deg, #d4a017, #f5c842);
          border: none; border-radius: 12px;
          padding: 14px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 16px; font-weight: 700;
          color: #0e0a1a;
          cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s;
          box-shadow: 0 4px 20px rgba(212,160,23,0.3);
        }
        .wcm-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(212,160,23,0.45);
        }
        .wcm-cta:active { transform: translateY(0); }

        .wcm-expiry {
          text-align: center; margin-top: 12px;
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 11px; color: rgba(255,255,255,0.25);
        }

        /* Close button */
        .wcm-close {
          position: absolute; top: 14px; right: 14px;
          width: 30px; height: 30px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; font-size: 14px; color: rgba(255,255,255,0.4);
          transition: all 0.2s; z-index: 10;
        }
        .wcm-close:hover {
          background: rgba(255,255,255,0.12); color: #fff;
        }

        /* Floating sparkles */
        .sparkle {
          position: absolute; pointer-events: none;
          animation: float-sparkle 3s ease-in-out infinite;
        }
        @keyframes float-sparkle {
          0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.6; }
          50% { transform: translateY(-12px) rotate(15deg); opacity: 1; }
        }
      `}</style>

      <div
        className={`wcm-backdrop ${visible ? "visible" : ""}`}
        onClick={(e) => e.target === e.currentTarget && handleClose()}
      >
        <div className="wcm-card">
          <div className="wcm-glow-strip" />

          <button className="wcm-close" onClick={handleClose}>
            ✕
          </button>

          {/* Floating sparkles */}
          <svg
            className="sparkle"
            style={{ top: 40, left: 28, animationDelay: "0s" }}
            width="16"
            height="16"
            viewBox="0 0 16 16"
          >
            <path
              d="M8 0l1.5 5.5L15 8l-5.5 1.5L8 16l-1.5-5.5L1 8l5.5-1.5z"
              fill="#f5c842"
              fillOpacity="0.5"
            />
          </svg>
          <svg
            className="sparkle"
            style={{ top: 60, right: 40, animationDelay: "1s" }}
            width="10"
            height="10"
            viewBox="0 0 16 16"
          >
            <path
              d="M8 0l1.5 5.5L15 8l-5.5 1.5L8 16l-1.5-5.5L1 8l5.5-1.5z"
              fill="#f5c842"
              fillOpacity="0.4"
            />
          </svg>
          <svg
            className="sparkle"
            style={{ top: 120, left: 60, animationDelay: "1.5s" }}
            width="8"
            height="8"
            viewBox="0 0 16 16"
          >
            <path
              d="M8 0l1.5 5.5L15 8l-5.5 1.5L8 16l-1.5-5.5L1 8l5.5-1.5z"
              fill="#d4a017"
              fillOpacity="0.6"
            />
          </svg>

          <div className="wcm-hero">
            <div className="wcm-badge">🎁 স্বাগত উপহার</div>
            <div className="wcm-amount">{coupon.discount_value}</div>
            <div className="wcm-amount-label">টাকা ছাড়</div>
            <div className="wcm-title">আপনার প্রথম অর্ডারে!</div>
            <div className="wcm-desc">{coupon.description}</div>
          </div>

          <div className="wcm-divider">
            <div className="wcm-divider-circle" />
            <div className="wcm-dashes" />
            <div className="wcm-divider-circle" />
          </div>

          <div className="wcm-bottom">
            <div className="wcm-min-note">
              সর্বনিম্ন অর্ডার মূল্য <span>৳{coupon.min_order_amount}</span> হতে
              হবে
            </div>

            <div className="wcm-code-wrap">
              <span className="wcm-code-label">কোড</span>
              <span className="wcm-code">{coupon.code}</span>
              <button
                className={`wcm-copy-btn ${copied ? "copied" : ""}`}
                onClick={handleCopy}
              >
                {copied ? "✓ কপি" : "কপি"}
              </button>
            </div>

            <button className="wcm-cta" onClick={handleClose}>
              কেনাকাটা শুরু করুন →
            </button>

            {validUntilLabel && (
              <div className="wcm-expiry">মেয়াদ: {validUntilLabel}</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// eta amar theme er sathe jai na amar light theme amar ei theme er sathe milaye unnecessary text soraye bangla text soraye full sharp edge border diye dau eta show hobe ekbar only regfistered user hole cross korle ar ditiyo bar show hobe na clear data na mara porjonoto like accept cookies modal omn ebar eta updated code dau ar eta kothay use korbo layout.tsx e ?
