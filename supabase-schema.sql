-- CV Personalizer - Supabase Schema
-- Ejecuta este SQL en el SQL Editor de tu proyecto Supabase

-- Tabla principal: aplicaciones/postulaciones
create table applications (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),

  empresa text not null default '',
  portal text default '—',
  url_oferta text default '',
  fecha timestamptz default now(),
  enviado boolean default false,

  oferta_texto text,
  idioma_detectado text default 'Español',
  descripcion_oferta text,

  -- Datos crudos de Gemini
  gemini_response jsonb,

  -- Carta de motivación
  carta_motivacion text,

  -- HTML generado (el CV completo)
  generated_cv_html text
);

-- Habilitar Row Level Security
alter table applications enable row level security;

-- Política: cualquiera puede hacer todo (la app es personal, sin auth)
create policy "Allow all" on applications for all using (true) with check (true);

-- Índice para ordenar por fecha
create index idx_applications_fecha on applications (fecha desc);
