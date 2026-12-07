-- Optional read-only verification. Run after 001-005 in Supabase SQL Editor.
-- No roles, passwords, rows, policies or schema objects are changed here.

-- Exactly three rows should show auth_exists=true, confirmed=true, profile_role=admin.
with approved(email) as (values
 ('kunalvishwakarmaa20@gmail.com'),
 ('shwetaansh@livance.co.in'),
 ('labs@seoinformatica.com')
)
select a.email, u.id is not null as auth_exists,
       u.email_confirmed_at is not null as confirmed,
       p.role as profile_role
from approved a
left join auth.users u on lower(u.email)=a.email
left join public.profiles p on p.id=u.id
order by a.email;

-- Expected: approved_admin_count=3, unauthorized_admin_count=0.
select count(*) filter (where lower(u.email) in
  ('kunalvishwakarmaa20@gmail.com','shwetaansh@livance.co.in','labs@seoinformatica.com')) as approved_admin_count,
 count(*) filter (where lower(u.email) not in
  ('kunalvishwakarmaa20@gmail.com','shwetaansh@livance.co.in','labs@seoinformatica.com')) as unauthorized_admin_count
from public.profiles p join auth.users u on u.id=p.id where p.role='admin';

-- Expected: old_admin_count=0, even if that Auth email is registered again.
select count(*) as old_admin_count
from public.profiles p join auth.users u on u.id=p.id
where p.role='admin' and lower(u.email)='kunalvishwakarma' || '2903@gmail.com';

-- Verify SECURITY DEFINER and a controlled search_path; inspect the allowlist definition.
select n.nspname as function_schema, p.proname as function_name,
       p.prosecdef as security_definer, p.proconfig as function_config,
       pg_catalog.pg_get_functiondef(p.oid) as definition
from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('is_admin','new_profile','livance_publish_state','livance_unsubscribe')
order by p.proname;

-- Required tables and RLS: every table should exist and have rls_enabled=true.
with required(name) as (values
 ('profiles'),('locations'),('rooms'),('bookings'),('leads'),('tickets'),('content'),('coupons'),
 ('livance_state'),('livance_public_state'),('livance_enquiries'),('livance_booking_requests'),
 ('livance_email_logs'),('livance_suppressions'),('livance_unsubscribe_tokens')
)
select r.name as table_name, c.oid is not null as exists,
       coalesce(c.relrowsecurity,false) as rls_enabled
from required r left join pg_catalog.pg_namespace n on n.nspname='public'
left join pg_catalog.pg_class c on c.relnamespace=n.oid and c.relname=r.name and c.relkind in ('r','p')
order by r.name;

-- Review application RLS policies and their expressions.
select tablename, policyname, roles, cmd, qual, with_check
from pg_catalog.pg_policies where schemaname='public'
  and tablename in ('profiles','locations','rooms','bookings','leads','tickets','content','coupons',
    'livance_state','livance_public_state','livance_enquiries','livance_booking_requests',
    'livance_email_logs','livance_suppressions','livance_unsubscribe_tokens')
order by tablename,policyname;

-- Required booking constraints; NOT VALID checks protect new writes while legacy data is reviewed.
select c.conrelid::regclass as table_name,c.conname as constraint_name,
       c.contype as constraint_type,c.convalidated as validated,
       pg_catalog.pg_get_constraintdef(c.oid) as definition
from pg_catalog.pg_constraint c
where c.conrelid in ('public.bookings'::regclass,'public.livance_booking_requests'::regclass)
  and c.conname in ('valid_meeting_times','bookings_meeting_times_present',
    'no_meeting_overlap','livance_meeting_times_present','livance_no_confirmed_overlap')
order by table_name,constraint_name;

-- Legacy meeting rows that should be reviewed before validating NOT VALID constraints.
select 'bookings' as table_name,count(*) as invalid_meeting_rows
from public.bookings where type='meeting' and
 (room_id is null or start_time is null or end_time is null or start_time>=end_time)
union all
select 'livance_booking_requests',count(*)
from public.livance_booking_requests where kind='meeting_room' and
 (room_id is null or booking_date is null or start_hour is null or end_hour is null or start_hour>=end_hour);
