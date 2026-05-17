"use client";

import { useRef, useEffect, useState } from "react";
import { X } from "lucide-react";
import { FilterPanel } from "./FilterPanel";
import { FilterPanelProps } from "@/lib/utils/filter-utils";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";

type Props = FilterPanelProps & {
  open: boolean;
  onClose: () => void;
  filteredCount: number;
};

export function FilterDrawer({
  open,
  onClose,
  filteredCount,
  ...filterProps
}: Props) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  // Mount → next tick → set visible (triggers CSS transition)
  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    } else {
      setVisible(false);
      const t = setTimeout(() => setMounted(false), 400);
      return () => clearTimeout(t);
    }
  }, [open]);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose,
    direction: "right",
    drawerRef,
  });

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 40,
          backgroundColor: "rgba(0,0,0,0.3)",
          opacity: visible ? 1 : 0,
          transition: "opacity 350ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: 300,
          zIndex: 50,
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fff",
          borderLeft: "1px solid rgba(0,0,0,0.07)",
          transform: visible ? "translateX(0)" : "translateX(100%)",
          transition: "transform 400ms cubic-bezier(0.4, 0, 0.2, 1)",
          willChange: "transform",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
            height: 52,
            borderBottom: "1px solid rgba(0,0,0,0.07)",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 11,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              fontWeight: 500,
              color: "#1A1A18",
            }}
          >
            Filters
          </span>
          <button
            onClick={onClose}
            aria-label="Close filters"
            style={{
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#1A1A18",
              borderRadius: 4,
              transition: "background 150ms",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(0,0,0,0.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable content */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px",
            scrollbarWidth: "none",
          }}
        >
          <FilterPanel {...filterProps} />
        </div>

        {/* Footer */}
        <div
          style={{
            flexShrink: 0,
            padding: "16px 20px",
            borderTop: "1px solid rgba(0,0,0,0.07)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <button
            onClick={onClose}
            style={{
              width: "100%",
              background: "#1A1A18",
              color: "#fff",
              fontSize: 12,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontWeight: 500,
              padding: "14px 0",
              border: "none",
              cursor: "pointer",
              transition: "background 150ms, transform 100ms",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(26,26,24,0.85)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.background = "#1A1A18")}
            onMouseDown={(e) =>
              (e.currentTarget.style.transform = "scale(0.985)")
            }
            onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            Show {filteredCount} products
          </button>

          {filterProps.hasActiveFilters && (
            <button
              onClick={() => {
                filterProps.clearFilters();
                onClose();
              }}
              style={{
                width: "100%",
                background: "none",
                color: "#1A1A18",
                fontSize: 11,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                fontWeight: 400,
                padding: "10px 0",
                border: "1px solid rgba(0,0,0,0.15)",
                cursor: "pointer",
                transition: "background 150ms, color 150ms, transform 100ms",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#1A1A18";
                e.currentTarget.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "none";
                e.currentTarget.style.color = "#1A1A18";
              }}
              onMouseDown={(e) =>
                (e.currentTarget.style.transform = "scale(0.985)")
              }
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>
    </>
  );
}
