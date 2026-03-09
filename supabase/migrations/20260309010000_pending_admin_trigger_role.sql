create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_email text := lower(trim(coalesce(new.email, '')));
  initial_role public.app_role := 'user';
begin
  if normalized_email <> '' and exists (
    select 1
    from public.pending_admin_emails
    where lower(email) = normalized_email
  ) then
    initial_role := 'admin';
  end if;

  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  insert into public.user_roles (user_id, role)
  values (new.id, initial_role)
  on conflict (user_id) do nothing;

  return new;
end;
$$;
