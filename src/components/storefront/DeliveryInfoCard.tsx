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
    <div className="rounded-2xl bg-[#F6F6F4] border border-black/[0.06] px-4 py-3 sm:px-5 sm:py-3.5 space-y-1 text-xs text-[#222222]">
      <p className="flex items-center gap-2 font-medium leading-snug">
        <Banknote className="w-3.5 h-3.5 text-[#111111] shrink-0" />
        <span>{line1}</span>
      </p>
      <p className="flex items-center gap-2 text-[#555555] leading-snug tabular-nums">
        <Truck className="w-3.5 h-3.5 text-[#111111] shrink-0" />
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
      className="bg-white pb-6 sm:pb-8"
    >
      <div className="max-w-[1366px] mx-auto px-4 sm:px-6 lg:px-8">{cardBody}</div>
    </section>
  );
};
