import React from 'react';
import { Banknote, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DEFAULT_STOREFRONT_CONFIG } from '../../data/seedData';
import { formatMoney } from '../../utils/currency';

interface DeliveryInfoCardProps {
  contained?: boolean;
}

export const DeliveryInfoCard: React.FC<DeliveryInfoCardProps> = ({ contained = false }) => {
  const { settings } = useStore();
  const cfg = settings.storefrontConfig;
  const fallback = DEFAULT_STOREFRONT_CONFIG.deliveryInfoCard!;
  const enabled = cfg.deliveryInfoCard?.enabled !== false;

  if (!enabled) return null;

  const shippingFee = typeof cfg.shippingFee === 'number' ? cfg.shippingFee : 0;
  const line1 = cfg.deliveryInfoCard?.title?.trim() || fallback.title;
  const line2 =
    cfg.deliveryInfoCard?.body?.trim() ||
    `Taxa de entrega: ${
      shippingFee > 0 ? formatMoney(shippingFee, settings.currencySymbol) : 'Gratuita'
    }.`;

  const cardBody = (
    <div className="rounded-[20px] bg-[#F3F3F5] border border-black/[0.06] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#222222]">
      <p className="flex items-center gap-2.5 font-semibold text-[#18181B] leading-snug">
        <span className="w-7 h-7 rounded-full bg-[#2D2D2F] text-white flex items-center justify-center shrink-0">
          <Banknote className="w-3.5 h-3.5" />
        </span>
        <span>{line1}</span>
      </p>
      <p className="flex items-center gap-2 text-[#52525B] leading-snug tabular-nums">
        <Truck className="w-3.5 h-3.5 text-[#2D2D2F] shrink-0" />
        <span>
          {line2}
          {shippingFee > 0
            ? ` (${formatMoney(shippingFee, settings.currencySymbol)})`
            : ''}
        </span>
      </p>
    </div>
  );

  if (contained) {
    return (
      <div aria-label="Resumo de pagamento na entrega e taxa de entrega">
        {cardBody}
      </div>
    );
  }

  return (
    <section
      aria-label="Resumo de pagamento na entrega e taxa de entrega"
      className="bg-[#FAFAFA] pb-6 sm:pb-8"
    >
      <div className="max-w-[1366px] mx-auto px-4 sm:px-6 lg:px-8">{cardBody}</div>
    </section>
  );
};
