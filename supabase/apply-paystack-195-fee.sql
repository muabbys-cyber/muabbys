-- Optional SQL to apply the 1.95% Paystack charge (CEIL(price / (1 - 0.0195)))
-- to all existing products in MUABBYS Supabase once.
-- Note: This also runs automatically the first time you open https://muabbys.com/admin!

UPDATE public.products
SET
  retail_price = CEIL(retail_price / 0.9805),
  wholesale_price = CEIL(wholesale_price / 0.9805),
  updated_at = NOW()
WHERE NOT COALESCE((SELECT (site_content->>'paystack_195_existing_synced_v1')::boolean FROM public.store_settings WHERE id = 1), false);

UPDATE public.store_settings
SET site_content = COALESCE(site_content, '{}'::jsonb) || '{"paystack_195_existing_synced_v1": true}'::jsonb
WHERE id = 1;
