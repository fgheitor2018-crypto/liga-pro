-- Bucket de imagens: só PNG/JPG/WebP (sem SVG, evita XSS) e até 2 MB, validado no servidor do Supabase
update storage.buckets set file_size_limit = 2097152, allowed_mime_types = array['image/png','image/jpeg','image/webp'] where id = 'assets';
