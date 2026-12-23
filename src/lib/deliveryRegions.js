export function getGhanaDeliveryRegions() {
  return [
    {
      id: 'kumasi',
      label: 'Kumasi Metro',
      shortLabel: 'Kumasi',
      cityDefault: 'Kumasi',
      eta: 'Same-Day Rider · 2–4 hrs',
      fee: 0,
      feeLabel: 'Pay rider on delivery',
    },
    {
      id: 'accra-tema',
      label: 'Accra & Tema',
      shortLabel: 'Accra / Tema',
      cityDefault: 'Accra',
      eta: 'Same-Day / Next-Day Rider',
      fee: 0,
      feeLabel: 'Pay rider on delivery',
    },
    {
      id: 'coastal',
      label: 'Takoradi / Cape Coast',
      shortLabel: 'Takoradi / Cape Coast',
      cityDefault: 'Takoradi',
      eta: 'Next-Day VIP / OA Parcel',
      fee: 0,
      feeLabel: 'Pay VIP / OA on pickup',
    },
    {
      id: 'nationwide',
      label: 'Tamale / Sunyani / Other',
      shortLabel: 'Nationwide VIP/STC',
      cityDefault: 'Tamale',
      eta: '24–48h VIP / STC Parcel',
      fee: 0,
      feeLabel: 'Pay VIP / STC on pickup',
    },
    {
      id: 'pickup',
      label: 'Shop Pickup',
      shortLabel: 'Shop Pickup',
      cityDefault: 'Shop Pickup',
      eta: 'Ready in 1 hr · Free',
      fee: 0,
      feeLabel: 'Free pickup',
    },
  ];
}
