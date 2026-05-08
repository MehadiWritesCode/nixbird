// export default function Loading() {
//   return (
//     <div className="h-screen w-full flex items-center justify-center bg-white">

//       <div className="flex flex-col items-center gap-4">

//         {/* Brand mark */}
//         <div className="relative w-10 h-10">
//           <div className="absolute inset-0 border border-black/10 animate-pulse" />
//           <div className="absolute inset-2 border border-black/30 animate-spin-slow" />
//         </div>

//         {/* Text */}
//         <div className="text-[10px] tracking-[0.35em] text-black/40 uppercase">
//           NIXBIRD
//         </div>

//         {/* subtle line animation */}
//         <div className="w-24 h-[1px] bg-black/10 overflow-hidden relative">
//           <div className="absolute inset-0 bg-black/40 animate-loading-bar" />
//         </div>

//       </div>

//     </div>
//   );
// }


// export default function Loading() {
//   return (
//     <div className="min-h-screen bg-white flex items-center justify-center">
//       <div className="w-8 h-8 border border-stone-200 border-t-stone-800 rounded-full animate-spin" />
//     </div>
//   )
// }


// export default function Loading() {
//   return (
//     <div className="min-h-screen bg-white flex items-center justify-center">
//       <span
//         className="text-[11px] tracking-[0.3em] uppercase text-stone-300 animate-pulse"
//         style={{ fontFamily: 'var(--font-cormorant)' }}
//       >
//         Nixbird
//       </span>
//     </div>
//   )
// }

export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-stone-100 z-50">
        <div className="h-full bg-stone-800 animate-[loading_1s_ease-in-out_infinite]" />
      </div>
    </div>
  )
}

