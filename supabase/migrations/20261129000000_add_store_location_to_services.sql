-- Add optional store_location (alamat toko / titik awal spesifik) to provider_services
ALTER TABLE public.provider_services
ADD COLUMN IF NOT EXISTS store_location text;
