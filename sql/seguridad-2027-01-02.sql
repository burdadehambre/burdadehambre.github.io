-- 2027-01-02 seguridad
alter table mt.rep_ses enable row level security; alter table mt.reps enable row level security; alter table mt.rep_codigos enable row level security; alter table mt.rep_entregas enable row level security;
update storage.buckets set file_size_limit=8388608, allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'] where id='fotos';
