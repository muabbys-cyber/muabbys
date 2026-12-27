-- Optional SQL if you want to sync the Birk (Birkenstock-style / Beck) cork sandals & denim slides
-- directly in MUABBYS Supabase SQL Editor (also syncs automatically the first time you open /admin).

UPDATE public.products
SET
  name = 'Black Leather Birk (Birkenstock-Style) Cork Sandals',
  retail_price = 230,
  wholesale_price = 180,
  featured = true,
  badge = 'Birk · Studio Edit',
  description = 'Classic smooth black leather Birkenstock-style (Birk / Beck) double-buckle cork sandals with polished silver buckles and a contoured suede-lined footbed. Available for single-pair retail or wholesale packs from 6 pairs.',
  updated_at = NOW()
WHERE slug = 'sandal-01-black-double-buckle-cork';

UPDATE public.products
SET
  name = 'Espresso Suede Birk (Birkenstock-Style) Cork Sandals',
  retail_price = 230,
  wholesale_price = 180,
  featured = true,
  badge = 'Birk · Studio Edit',
  description = 'Dark espresso brown brushed suede Birkenstock-style (Birk / Beck) double-buckle cork sandals with brushed silver buckles and ergonomic contoured cork sole. Retail GH₵ 230 or wholesale GH₵ 180 from 6 pairs.',
  updated_at = NOW()
WHERE slug = 'sandal-02-brown-suede-double-buckle-cork';

UPDATE public.products
SET
  name = 'Navy Blue Birk (Birkenstock-Style) Cork Sandals',
  description = 'Navy blue textured Birkenstock-style (Birk / Beck) double-buckle sandals on an ergonomic suede-lined contoured cork footbed. Available for retail or mixed-size wholesale packs from 6 pairs.',
  updated_at = NOW()
WHERE slug = 'sandal-04-navy-blue-double-buckle-cork';

INSERT INTO public.products (
  slug, name, category, gender, material, color, description,
  retail_price, wholesale_price, wholesale_moq, sizes,
  image_url, onfoot_image_url, gallery_urls, badge, featured, in_stock, is_preorder, preorder_eta, sort_order
) VALUES
  (
    'sandal-09-teal-suede-velcro-cork',
    'Teal Suede Birk Velcro Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork (Birk Style)', 'Deep Teal',
    'Teal Suede Birkenstock-style (Birk / Beck) Velcro Cork Sandals crafted with soft petrol-blue brushed suede dual velcro straps, contrast tonal stitching, and an ergonomic suede-lined contoured cork footbed. Retail GH₵ 230 or mixed-size wholesale packs from 6 pairs at GH₵ 180.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-09-teal-suede-velcro-cork.webp', NULL, ARRAY[]::text[], 'Birk · New Arrival', true, true, false, 'Ready in 5–7 days', 10
  ),
  (
    'sandal-10-burnt-orange-suede-double-buckle-cork',
    'Burnt Orange Suede Birk (Birkenstock-Style) Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork (Birk Style)', 'Burnt Orange',
    'Burnt Orange Suede Birkenstock-style (Birk / Beck) Double Buckle Cork Sandals featuring plush rust-orange suede straps, antique bronze metal buckles, and a breathable contoured cork footbed for effortless all-day wear. Retail GH₵ 230 or wholesale GH₵ 180 from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-10-burnt-orange-suede-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'Birk · New Arrival', true, true, false, 'Ready in 5–7 days', 11
  ),
  (
    'sandal-11-chestnut-leather-double-buckle-cork',
    'Chestnut Leather Birk (Birkenstock-Style) Cork Sandals',
    'Sandals', 'Unisex', 'Smooth Leather & Contoured Cork (Birk Style)', 'Chestnut Brown',
    'Chestnut Leather Birkenstock-style (Birk / Beck) Double Buckle Cork Sandals finished in warm cognac smooth leather with adjustable brushed silver buckles and a cushioned contoured cork sole. Retail GH₵ 230 or wholesale GH₵ 180 from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-11-chestnut-leather-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'Birk · New Arrival', true, true, false, 'Ready in 5–7 days', 12
  ),
  (
    'sandal-12-jet-black-suede-double-buckle-cork',
    'Jet Black Suede Birk (Birkenstock-Style) Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork (Birk Style)', 'Jet Black',
    'Jet Black Suede Birkenstock-style (Birk / Beck) Double Buckle Cork Sandals crafted in rich matte-black brushed suede with polished silver buckles on a supportive suede-lined cork footbed. Retail GH₵ 230 or wholesale GH₵ 180 from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-12-jet-black-suede-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'Birk · New Arrival', true, true, false, 'Ready in 5–7 days', 13
  ),
  (
    'sandal-13-royal-blue-suede-double-buckle-cork',
    'Royal Blue Suede Birk (Birkenstock-Style) Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork (Birk Style)', 'Royal Blue',
    'Royal Blue Suede Birkenstock-style (Birk / Beck) Double Buckle Cork Sandals in standout cobalt brushed suede paired with silver metal buckles and a natural contoured cork sole. Retail GH₵ 230 or wholesale GH₵ 180 from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-13-royal-blue-suede-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'Birk · New Arrival', true, true, false, 'Ready in 5–7 days', 14
  ),
  (
    'slipper-49-distressed-denim-wide-band-slide',
    'Distressed Blue Denim Wide-Band Slides',
    'Slippers', 'Unisex', 'Washed Distressed Denim', 'Washed Indigo',
    'Distressed Blue Denim Wide-Band Slides crafted from authentic washed indigo denim with raw frayed trim, ripped thread detailing, tan leather side patch, and denim-wrapped comfort footbed. Retail GH₵ 230 or wholesale GH₵ 180 from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/slippers/slipper-49-distressed-denim-wide-band-slide.webp', NULL, ARRAY[]::text[], 'New Arrival', true, true, false, 'Ready in 5–7 days', 15
  ),
  (
    'sandal-14-wholesale-cork-sandals-trio-lineup',
    'Suede Birk (Birkenstock-Style) Cork Sandals Wholesale Lineup',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork (Birk Style)', 'Black · Orange · Royal Blue',
    'Assorted Suede Birkenstock-style (Birk / Beck) Double-Buckle Cork Sandals lineup featuring Jet Black, Burnt Orange, and Royal Blue colorways — ideal for boutique resellers ordering mixed colors and sizes 40–45 at GH₵ 180/pair wholesale (from 6 pairs).',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-14-wholesale-cork-sandals-trio-lineup.webp', NULL, ARRAY[]::text[], 'Birk · Wholesale Pack', true, true, false, 'Ready in 5–7 days', 16
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  material = EXCLUDED.material,
  description = EXCLUDED.description,
  badge = EXCLUDED.badge,
  retail_price = EXCLUDED.retail_price,
  wholesale_price = EXCLUDED.wholesale_price,
  image_url = EXCLUDED.image_url,
  updated_at = NOW();

UPDATE public.store_settings
SET site_content = COALESCE(site_content, '{}'::jsonb) || '{"cork_batch_dec27_v2_synced": true}'::jsonb
WHERE id = 1;
