-- ════════════════════════════════════════════════════════════════════════════
-- Ribbly · Términos aceptados en cada orden
--
-- La cláusula 3.5 de los Términos (v2.0, 12/12/2026) promete conservar la
-- versión vigente al momento de cada compra. La orden guarda qué versión
-- aceptó quien compró (la casilla del checkout) y cuándo.
--
--   · Las dos columnas aceptan null: las órdenes anteriores no lo tienen.
--   · Las escribe el servidor (service role) al crear la orden. Las políticas
--     de orders no cambian: anon no la ve y el panel la lee como siempre.
--   · Hay que aplicarla ANTES de publicar el código que las usa: sin ellas,
--     el insert de la orden falla y el checkout deja de andar.
-- ════════════════════════════════════════════════════════════════════════════

alter table public.orders
  add column if not exists terms_version text
    check (terms_version is null or length(terms_version) between 1 and 20),
  add column if not exists terms_accepted_at timestamptz;

comment on column public.orders.terms_version is
  'Versión de los Términos y Condiciones que aceptó quien compró (cláusula 3.5).';
comment on column public.orders.terms_accepted_at is
  'Cuándo se aceptaron los Términos (al crear la orden en el checkout).';
