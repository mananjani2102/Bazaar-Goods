import {
  FREE_SHIPPING_THRESHOLD,
  RETURN_WINDOW_DAYS,
  formatCurrency,
} from '@/lib/config';

export function UtilityBar() {
  const freeShippingLabel = formatCurrency(FREE_SHIPPING_THRESHOLD);

  return (
    <div className="h-8 bg-[#161614] text-[#FAF9F6]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-center px-4 text-[12px] leading-5 sm:px-6 lg:px-8">
        <p className="hidden truncate py-0.5 tracking-[0.01em] tabular-nums sm:block">
          Free shipping on orders {freeShippingLabel}+
          <span className="mx-2.5 text-[#78756C]" aria-hidden="true">
            ·
          </span>
          Cash on Delivery across India
          <span className="mx-2.5 text-[#78756C]" aria-hidden="true">
            ·
          </span>
          {RETURN_WINDOW_DAYS}-day easy returns
        </p>
        <p className="truncate py-0.5 text-[11px] leading-4 tracking-[0.01em] tabular-nums sm:hidden">
          Free shipping {freeShippingLabel}+
          <span className="mx-1.5 text-[#78756C]" aria-hidden="true">
            ·
          </span>
          Cash on Delivery
          <span className="mx-1.5 text-[#78756C]" aria-hidden="true">
            ·
          </span>
          {RETURN_WINDOW_DAYS}-day returns
        </p>
      </div>
    </div>
  );
}
