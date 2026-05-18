"use client";

import { useRef, useEffect, useState } from "react";
import { FilterPanel } from "./FilterPanel";
import { FilterPanelProps } from "@/lib/utils/filter-utils";
import { useSwipeToClose } from "@/hooks/useSwipetoClose";
import DrawerTransition from "@/components/ui/reusableUI/DrawerTransition";

type Props = FilterPanelProps & {
  open: boolean;
  onClose: () => void;
  filteredCount: number;
  /** Pixel offset from top — pass navbar height so drawer starts below navbar */
  topOffset?: number;
};

/** Detect if we're on a desktop (md breakpoint = 768px) */
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDesktop;
}

export function FilterDrawer({
  open,
  onClose,
  filteredCount,
  topOffset = 0,
  ...filterProps
}: Props) {
  const isDesktop = useIsDesktop();

  return (
    <DrawerTransition
      open={open}
      onClose={onClose}
      side={isDesktop ? "right" : "left"}
      width={isDesktop ? 360 : 300}
      zIndex={50}
      animationDuration={400}
      drawerStyle={{
        top: topOffset,
        height: `calc(100% - ${topOffset}px)`,
      }}
    >
      {({ handleClose }) => (
        <SwipeWrapper
          onClose={handleClose}
          direction={isDesktop ? "right" : "left"}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 20px",
              height: 56,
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
              onClick={handleClose}
              aria-label="Close filters"
              style={{
                width: 40,
                height: 40,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#1A1A18",
                borderRadius: 6,
                transition: "background 150ms",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(0,0,0,0.05)")
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden
              >
                <path
                  d="M2 2L16 16M16 2L2 16"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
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
              onClick={handleClose}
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
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "#1A1A18")
              }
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
                  handleClose();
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
                onMouseUp={(e) =>
                  (e.currentTarget.style.transform = "scale(1)")
                }
              >
                Clear all filters
              </button>
            )}
          </div>
        </SwipeWrapper>
      )}
    </DrawerTransition>
  );
}

// ─── Swipe wrapper ────────────────────────────────────────────────────────────
function SwipeWrapper({
  children,
  onClose,
  direction,
}: {
  children: React.ReactNode;
  onClose: () => void;
  direction: "left" | "right";
}) {
  const drawerRef = useRef<HTMLDivElement>(null!);

  const { onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose({
    onClose,
    direction,
    drawerRef,
  });

  return (
    <div
      ref={drawerRef}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minHeight: 0,
      }}
    >
      {children}
    </div>
  );
}
