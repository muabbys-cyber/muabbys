-- Optional SQL if you want to sync the 7 new cork sandals & denim slides + update sandal-01 & sandal-02
-- directly in MUABBYS Supabase SQL Editor (also syncs automatically the first time you open /admin).

UPDATE public.products
SET retail_price = 230, wholesale_price = 180, featured = true, badge = 'New Studio Edit', updated_at = NOW()
WHERE slug IN ('sandal-01-black-double-buckle-cork', 'sandal-02-brown-suede-double-buckle-cork');

INSERT INTO public.products (
  slug, name, category, gender, material, color, description,
  retail_price, wholesale_price, wholesale_moq, sizes,
  image_url, onfoot_image_url, gallery_urls, badge, featured, in_stock, is_preorder, preorder_eta, sort_order
) VALUES
  (
    'sandal-09-teal-suede-velcro-cork',
    'Teal Suede Velcro Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork', 'Deep Teal',
    'Teal Suede Velcro Cork Sandals crafted with soft petrol-blue brushed suede dual velcro straps, contrast tonal stitching, and an ergonomic suede-lined contoured cork footbed. Available for single-pair retail or mixed-size wholesale packs from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-09-teal-suede-velcro-cork.webp', NULL, ARRAY[]::text[], 'New Arrival', true, true, false, 'Ready in 5–7 days', 10
  ),
  (
    'sandal-10-burnt-orange-suede-double-buckle-cork',
    'Burnt Orange Suede Double Buckle Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork', 'Burnt Orange',
    'Burnt Orange Suede Double Buckle Cork Sandals featuring plush rust-orange suede straps, antique bronze metal buckles, and a breathable contoured cork footbed for effortless all-day wear. Available for single-pair retail or mixed-size wholesale packs from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-10-burnt-orange-suede-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'New Arrival', true, true, false, 'Ready in 5–7 days', 11
  ),
  (
    'sandal-11-chestnut-leather-double-buckle-cork',
    'Chestnut Leather Double Buckle Cork Sandals',
    'Sandals', 'Unisex', 'Smooth Leather & Contoured Cork', 'Chestnut Brown',
    'Chestnut Leather Double Buckle Cork Sandals finished in warm cognac smooth leather with adjustable brushed silver buckles and a cushioned contoured cork sole. Available for single-pair retail or mixed-size wholesale packs from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-11-chestnut-leather-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'New Arrival', true, true, false, 'Ready in 5–7 days', 12
  ),
  (
    'sandal-12-jet-black-suede-double-buckle-cork',
    'Jet Black Suede Double Buckle Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork', 'Jet Black',
    'Jet Black Suede Double Buckle Cork Sandals crafted in rich matte-black brushed suede with polished silver buckles on a supportive suede-lined cork footbed. Available for single-pair retail or mixed-size wholesale packs from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-12-jet-black-suede-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'New Arrival', true, true, false, 'Ready in 5–7 days', 13
  ),
  (
    'sandal-13-royal-blue-suede-double-buckle-cork',
    'Royal Blue Suede Double Buckle Cork Sandals',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork', 'Royal Blue',
    'Royal Blue Suede Double Buckle Cork Sandals in standout cobalt brushed suede paired with silver metal buckles and a natural contoured cork sole. Available for single-pair retail or mixed-size wholesale packs from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-13-royal-blue-suede-double-buckle-cork.webp', NULL, ARRAY[]::text[], 'New Arrival', true, true, false, 'Ready in 5–7 days', 14
  ),
  (
    'slipper-49-distressed-denim-wide-band-slide',
    'Distressed Blue Denim Wide-Band Slides',
    'Slippers', 'Unisex', 'Washed Distressed Denim', 'Washed Indigo',
    'Distressed Blue Denim Wide-Band Slides crafted from authentic washed indigo denim with raw frayed trim, ripped thread detailing, tan leather side patch, and denim-wrapped comfort footbed. Available for single-pair retail or mixed-size wholesale packs from 6 pairs.',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/slippers/slipper-49-distressed-denim-wide-band-slide.webp', NULL, ARRAY[]::text[], 'New Arrival', true, true, false, 'Ready in 5–7 days', 15
  ),
  (
    'sandal-14-wholesale-cork-sandals-trio-lineup',
    'Suede Cork Sandals Assorted Wholesale Lineup',
    'Sandals', 'Unisex', 'Brushed Suede & Contoured Cork', 'Black · Orange · Royal Blue',
    'Assorted Suede Double-Buckle Cork Sandals lineup featuring Jet Black, Burnt Orange, and Royal Blue colorways — ideal for boutique resellers ordering mixed colors and sizes 40–45 at GH₵ 180/pair wholesale (from 6 pairs).',
    230, 180, 6, ARRAY['40','41','42','43','44','45'],
    '/products/sandals/sandal-14-wholesale-cork-sandals-trio-lineup.webp', NULL, ARRAY[]::text[], 'Wholesale Pack', true, true, false, 'Ready in 5–7 days', 16
  )
ON CONFLICT (slug) DO UPDATE SET
  retail_price = EXCLUDED.retail_price,
  wholesale_price = EXCLUDED.wholesale_price,
  image_url = EXCLUDED.image_url,
  updated_at = NOW();

UPDATE public.store_settings
SET site_content = COALESCE(site_content, '{}'::jsonb) || '{"cork_batch_dec27_synced": true}'::jsonb
WHERE id = 1;
