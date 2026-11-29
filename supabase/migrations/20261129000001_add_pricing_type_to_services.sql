-- Add pricing_type and price_unit to provider_services
-- pricing_type: flat | per_hour | per_location | per_km
-- price_unit: label satuan yang ditampilkan ke user (pesanan, jam, lokasi, km)

ALTER TABLE public.provider_services
ADD COLUMN IF NOT EXISTS pricing_type text DEFAULT 'flat',
ADD COLUMN IF NOT EXISTS price_unit text DEFAULT 'pesanan';

-- Update seed services with correct pricing types
UPDATE public.provider_services
SET pricing_type = 'flat', price_unit = 'pesanan'
WHERE title IN ('Dititipin Gacoan Makamhaji', 'Dititipin Roti Sajiyem');

UPDATE public.provider_services
SET pricing_type = 'flat', price_unit = 'antar'
WHERE title IN ('Dianterin Dokumen & Berkas', 'Dianterin ke Suatu Tempat');

UPDATE public.provider_services
SET pricing_type = 'per_hour', price_unit = 'jam'
WHERE title = 'Dibantuin Bersih-bersih';

UPDATE public.provider_services
SET pricing_type = 'per_location', price_unit = 'lokasi'
WHERE title = 'Dibantuin Survey Lokasi';
