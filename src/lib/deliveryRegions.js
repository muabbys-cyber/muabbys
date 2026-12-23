export function getGhanaDeliveryRegions(settings) {
  const localFee = Number(settings?.delivery_fee_local ?? 35);
  const nationFee = Number(settings?.delivery_fee_nationwide ?? 60);

  return [
    {
      id: 'kumasi',
      label: 'Kumasi Metro',
      shortLabel: 'Kumasi',
      cityDefault: 'Kumasi',
      eta: 'Same-Day Rider · 2–4 hrs',
      fee: localFee,
    },
    {
      id: 'accra-tema',
      label: 'Accra & Tema',
      shortLabel: 'Accra / Tema',
      cityDefault: 'Accra',
      eta: 'Same-Day / Next-Day Rider',
      fee: Math.min(nationFee, localFee + 10),
    },
    {
      id: 'coastal',
      label: 'Takoradi / Cape Coast',
      shortLabel: 'Takoradi / Cape Coast',
      cityDefault: 'Takoradi',
      eta: 'Next-Day VIP / OA Parcel',
      fee: nationFee,
    },
    {
      id: 'nationwide',
      label: 'Tamale / Sunyani / Other',
      shortLabel: 'Nationwide VIP/STC',
      cityDefault: 'Tamale',
      eta: '24–48h VIP / STC Waybill',
      fee: nationFee,
    },
    {
      id: 'pickup',
      label: 'Shop Pickup',
      shortLabel: 'Shop Pickup',
      cityDefault: 'Shop Pickup',
      eta: 'Ready in 1 hr · Free',
      fee: 0,
    },
  ];
}
