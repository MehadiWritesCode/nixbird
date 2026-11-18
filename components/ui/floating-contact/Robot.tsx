/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { motion } from "framer-motion";
import { T, type Mood } from "./types";

// ─── Eyes ─────────────────────────────────────────────────────────────────────

function Eyes({ mood }: { mood: Mood }) {
  if (mood === "shy" || mood === "caring")
    return (
      <>
        <rect
          x="5"
          y="9"
          width="16"
          height="5"
          rx="2.5"
          fill={T.bodyDark}
          opacity="0.7"
        />
        <path
          d="M6 11.5 Q13 10.5 20 11.5"
          stroke={T.strokeLight}
          strokeWidth="0.5"
          strokeLinecap="round"
          fill="none"
        />
      </>
    );

  if (mood === "peek")
    return (
      <>
        <rect
          x="5"
          y="9"
          width="7"
          height="5"
          rx="2.5"
          fill={T.bodyDark}
          opacity="0.7"
        />
        <circle
          cx="17"
          cy="11"
          r="1.8"
          fill={T.eyeWhite}
          stroke={T.stroke}
          strokeWidth="0.5"
        />
        <circle cx="17.6" cy="10.4" r="0.75" fill={T.eye} />
        <circle cx="17.9" cy="10.1" r="0.3" fill={T.eyeWhite} />
      </>
    );

  if (mood === "sorry")
    return (
      <>
        <ellipse
          cx="9"
          cy="11.5"
          rx="2"
          ry="1.5"
          fill={T.eyeWhite}
          stroke={T.stroke}
          strokeWidth="0.5"
          transform="rotate(-12 9 11.5)"
        />
        <ellipse
          cx="17"
          cy="11.5"
          rx="2"
          ry="1.5"
          fill={T.eyeWhite}
          stroke={T.stroke}
          strokeWidth="0.5"
          transform="rotate(12 17 11.5)"
        />
        <circle cx="9.3" cy="11.2" r="0.7" fill={T.eye} />
        <circle cx="17.3" cy="11.2" r="0.7" fill={T.eye} />
      </>
    );

  if (mood === "jump")
    return (
      <>
        <circle
          cx="9"
          cy="11"
          r="2.5"
          fill={T.eyeWhite}
          stroke={T.stroke}
          strokeWidth="0.5"
        />
        <circle
          cx="17"
          cy="11"
          r="2.5"
          fill={T.eyeWhite}
          stroke={T.stroke}
          strokeWidth="0.5"
        />
        <circle cx="9.8" cy="10.2" r="1" fill={T.eye} />
        <circle cx="17.8" cy="10.2" r="1" fill={T.eye} />
        <circle cx="10.1" cy="9.9" r="0.4" fill={T.eyeWhite} />
        <circle cx="18.1" cy="9.9" r="0.4" fill={T.eyeWhite} />
      </>
    );

  if (mood === "happy" || mood === "wave")
    return (
      <>
        <path
          d="M7 11 Q9 9 11 11"
          stroke={T.stroke}
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M15 11 Q17 9 19 11"
          stroke={T.stroke}
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
      </>
    );

  if (mood === "excited")
    return (
      <>
        <path
          d="M9 9.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"
          fill={T.stroke}
        />
        <path
          d="M17 9.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z"
          fill={T.stroke}
        />
      </>
    );

  if (mood === "love")
    return (
      <>
        <path
          d="M9 10.5c0-1 1.5-2 2-1l-2 2.5-2-2.5c.5-1 2 0 2 1z"
          fill={T.stroke}
        />
        <path
          d="M17 10.5c0-1 1.5-2 2-1l-2 2.5-2-2.5c.5-1 2 0 2 1z"
          fill={T.stroke}
        />
      </>
    );

  if (mood === "cool")
    return (
      <>
        <rect
          x="6"
          y="9"
          width="5"
          height="3"
          rx="1.5"
          fill={T.stroke}
          opacity="0.85"
        />
        <rect
          x="15"
          y="9"
          width="5"
          height="3"
          rx="1.5"
          fill={T.stroke}
          opacity="0.85"
        />
        <line
          x1="11"
          y1="10.5"
          x2="15"
          y2="10.5"
          stroke={T.stroke}
          strokeWidth="1"
        />
        <line
          x1="6"
          y1="10.5"
          x2="4"
          y2="10"
          stroke={T.stroke}
          strokeWidth="1"
          strokeLinecap="round"
        />
        <line
          x1="20"
          y1="10.5"
          x2="22"
          y2="10"
          stroke={T.stroke}
          strokeWidth="1"
          strokeLinecap="round"
        />
      </>
    );

  // idle / default
  return (
    <>
      <circle
        cx="9"
        cy="11"
        r="1.8"
        fill={T.eyeWhite}
        stroke={T.stroke}
        strokeWidth="0.5"
      />
      <circle
        cx="17"
        cy="11"
        r="1.8"
        fill={T.eyeWhite}
        stroke={T.stroke}
        strokeWidth="0.5"
      />
      <circle cx="9.6" cy="10.4" r="0.75" fill={T.eye} />
      <circle cx="17.6" cy="10.4" r="0.75" fill={T.eye} />
      <circle cx="9.9" cy="10.1" r="0.3" fill={T.eyeWhite} />
      <circle cx="17.9" cy="10.1" r="0.3" fill={T.eyeWhite} />
    </>
  );
}

// ─── Mouth ────────────────────────────────────────────────────────────────────

function Mouth({ mood }: { mood: Mood }) {
  if (mood === "sorry")
    return (
      <path
        d="M10 16.5 Q13 14.5 16 16.5"
        stroke={T.stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
    );

  if (mood === "jump")
    return (
      <ellipse
        cx="13"
        cy="16.5"
        rx="2.5"
        ry="1.8"
        fill={T.stroke}
        opacity="0.85"
      />
    );

  if (mood === "shy" || mood === "caring" || mood === "peek")
    return (
      <path
        d="M10.5 15.5 Q13 17 15.5 15.5"
        stroke={T.stroke}
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
    );

  if (mood === "excited")
    return (
      <ellipse cx="13" cy="16" rx="3" ry="2" fill={T.stroke} opacity="0.85" />
    );

  if (mood === "love")
    return (
      <path
        d="M10 15.5 Q13 18 16 15.5"
        stroke={T.stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
    );

  if (mood === "cool")
    return (
      <path
        d="M10 15 Q13 16.5 16 15"
        stroke={T.stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
    );

  if (mood === "happy" || mood === "wave")
    return (
      <path
        d="M10 15 Q13 17.5 16 15"
        stroke={T.stroke}
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    );

  return (
    <path
      d="M10 15.5 Q13 17 16 15.5"
      stroke={T.stroke}
      strokeWidth="1.2"
      strokeLinecap="round"
      fill="none"
    />
  );
}

// ─── Left Arm ─────────────────────────────────────────────────────────────────

function LeftArm({ mood }: { mood: Mood }) {
  if (mood === "shy" || mood === "caring")
    return (
      <motion.g
        animate={{ rotate: [-70, -65, -70] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "4px", originY: "22px" }}
      >
        <rect
          x="0.5"
          y="13"
          width="3.5"
          height="8"
          rx="1.75"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1.1"
        />
        <circle
          cx="2.25"
          cy="12"
          r="1.5"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1"
        />
      </motion.g>
    );

  if (mood === "sorry")
    return (
      <motion.g
        animate={{ rotate: [-55, -50, -55] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "4px", originY: "22px" }}
      >
        <rect
          x="0.5"
          y="14"
          width="3.5"
          height="7"
          rx="1.75"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1.1"
        />
        <circle
          cx="2.25"
          cy="13.5"
          r="1.5"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1"
        />
      </motion.g>
    );

  return (
    <>
      <rect
        x="0.5"
        y="21"
        width="3.5"
        height="8"
        rx="1.75"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1.1"
      />
      <circle
        cx="2.25"
        cy="29.5"
        r="1.5"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1"
      />
    </>
  );
}

// ─── Right Arm ────────────────────────────────────────────────────────────────

function RightArm({ mood }: { mood: Mood }) {
  if (mood === "wave")
    return (
      <motion.g
        style={{ originX: "22px", originY: "22px" }}
        animate={{ rotate: [-15, 20, -15] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect
          x="21"
          y="19"
          width="3.5"
          height="8"
          rx="1.75"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1.1"
        />
        <circle
          cx="22.75"
          cy="27.5"
          r="1.5"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1"
        />
      </motion.g>
    );

  if (mood === "shy" || mood === "caring")
    return (
      <motion.g
        animate={{ rotate: [70, 65, 70] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "22px", originY: "22px" }}
      >
        <rect
          x="23"
          y="13"
          width="3.5"
          height="8"
          rx="1.75"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1.1"
        />
        <circle
          cx="24.75"
          cy="12"
          r="1.5"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1"
        />
      </motion.g>
    );

  if (mood === "sorry")
    return (
      <motion.g
        animate={{ rotate: [55, 50, 55] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "22px", originY: "22px" }}
      >
        <rect
          x="23"
          y="14"
          width="3.5"
          height="7"
          rx="1.75"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1.1"
        />
        <circle
          cx="24.75"
          cy="13.5"
          r="1.5"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1"
        />
      </motion.g>
    );

  if (mood === "peek")
    return (
      <motion.g
        animate={{ rotate: [30, 25, 30] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: "22px", originY: "22px" }}
      >
        <rect
          x="23"
          y="16"
          width="3.5"
          height="8"
          rx="1.75"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1.1"
        />
        <circle
          cx="24.75"
          cy="15"
          r="1.5"
          fill={T.body}
          stroke={T.stroke}
          strokeWidth="1"
        />
      </motion.g>
    );

  return (
    <>
      <rect
        x="23"
        y="21"
        width="3.5"
        height="8"
        rx="1.75"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1.1"
      />
      <circle
        cx="24.75"
        cy="29.5"
        r="1.5"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1"
      />
    </>
  );
}

// ─── Robot SVG ────────────────────────────────────────────────────────────────

export function Robot({ mood }: { mood: Mood }) {
  const blush = ["happy", "love", "wave", "shy", "caring", "peek"].includes(
    mood,
  );

  return (
    <svg
      width="42"
      height="50"
      viewBox="0 0 28 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.10))" }}
    >
      {/* Antenna */}
      <line
        x1="13"
        y1="1"
        x2="13"
        y2="4.5"
        stroke={T.stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <motion.circle
        cx="13"
        cy="1"
        r="1.4"
        fill={T.stroke}
        animate={
          mood === "excited" || mood === "jump"
            ? { scale: [1, 1.7, 1], opacity: [1, 0.4, 1] }
            : { scale: 1 }
        }
        transition={{ duration: 0.5, repeat: Infinity }}
      />

      {/* Head */}
      <rect
        x="3"
        y="4.5"
        width="20"
        height="15"
        rx="4.5"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1.2"
      />
      <rect
        x="4"
        y="5.5"
        width="18"
        height="6"
        rx="3"
        fill={T.bodyDark}
        opacity="0.4"
      />

      <Eyes mood={mood} />
      <Mouth mood={mood} />

      {/* Blush */}
      {blush && (
        <>
          <ellipse
            cx="6"
            cy="14"
            rx="1.8"
            ry="1"
            fill={T.stroke}
            opacity="0.05"
          />
          <ellipse
            cx="19.8"
            cy="14"
            rx="1.8"
            ry="1"
            fill={T.stroke}
            opacity="0.05"
          />
        </>
      )}

      {/* Neck */}
      <rect
        x="11"
        y="19.5"
        width="4"
        height="2.5"
        rx="1"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1"
      />

      {/* Arms */}
      <LeftArm mood={mood} />
      <RightArm mood={mood} />

      {/* Body */}
      <rect
        x="4"
        y="22"
        width="18.5"
        height="13"
        rx="3.5"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1.2"
      />
      <rect
        x="7.5"
        y="25"
        width="11"
        height="6.5"
        rx="2"
        fill={T.bodyDark}
        stroke={T.stroke}
        strokeWidth="0.5"
        opacity="0.6"
      />

      {/* Blinking dots */}
      <motion.circle
        cx="10"
        cy="28.25"
        r="1"
        fill={T.stroke}
        animate={{ opacity: [0.25, 0.9, 0.25] }}
        transition={{ duration: 1.6, repeat: Infinity, delay: 0 }}
      />
      <motion.circle
        cx="13"
        cy="28.25"
        r="1"
        fill={T.stroke}
        animate={{ opacity: [0.25, 0.9, 0.25] }}
        transition={{ duration: 1.6, repeat: Infinity, delay: 0.35 }}
      />
      <motion.circle
        cx="16"
        cy="28.25"
        r="1"
        fill={T.stroke}
        animate={{ opacity: [0.25, 0.9, 0.25] }}
        transition={{ duration: 1.6, repeat: Infinity, delay: 0.7 }}
      />

      {/* Legs */}
      <rect
        x="6.5"
        y="35"
        width="5"
        height="5.5"
        rx="2"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1.1"
      />
      <rect
        x="15.5"
        y="35"
        width="5"
        height="5.5"
        rx="2"
        fill={T.body}
        stroke={T.stroke}
        strokeWidth="1.1"
      />
      <rect
        x="5.5"
        y="39.5"
        width="7"
        height="2"
        rx="1"
        fill={T.stroke}
        opacity="0.15"
      />
      <rect
        x="14.5"
        y="39.5"
        width="7"
        height="2"
        rx="1"
        fill={T.stroke}
        opacity="0.15"
      />
    </svg>
  );
}
