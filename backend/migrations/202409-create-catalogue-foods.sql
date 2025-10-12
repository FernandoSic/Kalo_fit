create table if not exists catalogue_foods (
  id serial primary key,
  source varchar(16) not null default 'FDC',
  fdc_id int unique,
  name text not null,
  kcal_per_100g numeric,
  created_at timestamp default now()
);

create index if not exists idx_catalogue_foods_name
on catalogue_foods using gin (to_tsvector('spanish', name));
