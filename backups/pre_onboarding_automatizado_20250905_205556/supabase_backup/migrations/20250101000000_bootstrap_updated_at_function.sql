-- Bootstrap: utility function for updated_at triggers (idempotente)
-- Created at: 2025-01-01 00:00:00

create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;
