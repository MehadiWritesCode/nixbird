'use client'

import { SIZES } from '@/constants/sizes'

type SizeStocks = Record<string, number>

type Props = {
  selectedSizes: string[]
  sizeStocks: SizeStocks
  onSizesChange: (sizes: string[]) => void
  onStocksChange: (stocks: SizeStocks) => void
}

export default function SizeStockInput({
  selectedSizes,
  sizeStocks,
  onSizesChange,
  onStocksChange,
}: Props) {

  const toggleSize = (size: string) => {
    if (selectedSizes.includes(size)) {
      // Remove size
      onSizesChange(selectedSizes.filter((s) => s !== size))
      const updated = { ...sizeStocks }
      delete updated[size]
      onStocksChange(updated)
    } else {
      // Add size
      onSizesChange([...selectedSizes, size])
      onStocksChange({ ...sizeStocks, [size]: 0 })
    }
  }

  const handleStockChange = (size: string, value: string) => {
    const num = Math.max(0, parseInt(value) || 0)
    onStocksChange({ ...sizeStocks, [size]: num })
  }

  const totalStock = Object.values(sizeStocks).reduce((a, b) => a + b, 0)

  return (
    <div className="flex flex-col gap-4">

      {/* Size Toggle */}
      <div>
        <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400 mb-2">
          Select Sizes
        </p>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => toggleSize(size)}
              className={`w-11 h-11 text-[12px] border transition-all duration-150 ${
                selectedSizes.includes(size)
                  ? 'bg-stone-800 text-white border-stone-800'
                  : 'border-stone-200 text-stone-400 hover:border-stone-500 hover:text-stone-700 bg-white'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Stock per Size */}
      {selectedSizes.length > 0 && (
        <div>
          <p className="text-[10px] tracking-[0.14em] uppercase text-stone-400 mb-2">
            Stock per Size
          </p>
          <div className="flex flex-col gap-2">
            {selectedSizes.map((size) => (
              <div
                key={size}
                className="flex items-center gap-3 bg-stone-50 border border-stone-100 px-3 py-2"
              >
                <span className="text-[12px] font-medium text-stone-700 w-10 shrink-0">
                  {size}
                </span>
                <div className="flex items-center border border-stone-200 bg-white">
                  <button
                    type="button"
                    onClick={() =>
                      handleStockChange(
                        size,
                        String(Math.max(0, (sizeStocks[size] ?? 0) - 1))
                      )
                    }
                    className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition-colors text-lg leading-none"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={sizeStocks[size] ?? 0}
                    onChange={(e) => handleStockChange(size, e.target.value)}
                    min={0}
                    className="w-14 text-center text-[13px] text-stone-700 font-medium outline-none border-x border-stone-200 h-8 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      handleStockChange(
                        size,
                        String((sizeStocks[size] ?? 0) + 1)
                      )
                    }
                    className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 hover:bg-stone-50 transition-colors text-lg leading-none"
                  >
                    +
                  </button>
                </div>
                <span className="text-[11px] text-stone-400 tracking-wide">
                  {(sizeStocks[size] ?? 0) === 0 ? 'Out of stock' : 'in stock'}
                </span>
              </div>
            ))}

            {/* Total */}
            <div className="flex items-center justify-between px-3 py-2 border-t border-stone-200 mt-1">
              <span className="text-[11px] tracking-[0.1em] uppercase text-stone-400">
                Total Stock
              </span>
              <span className="text-[13px] font-medium text-stone-700">
                {totalStock} units
              </span>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
