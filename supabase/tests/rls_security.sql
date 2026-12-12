-- Run only in Supabase local/test infrastructure after both migrations are applied.
-- Never run this fixture against production: it writes deterministic test Auth users.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path = extensions, public, auth;
select plan(8);

insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', 'authenticated', 'authenticated', 'unit-a@example.test', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000102', 'authenticated', 'authenticated', 'unit-b@example.test', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000103', 'authenticated', 'authenticated', 'central@example.test', '', now(), '{}'::jsonb, '{}'::jsonb, now(), now());
insert into public.profiles (id, display_name) values
  ('00000000-0000-0000-0000-000000000101', 'Unit A admin'),
  ('00000000-0000-0000-0000-000000000102', 'Unit B admin'),
  ('00000000-0000-0000-0000-000000000103', 'Central admin');
insert into public.organizational_units (id, unit_type, name, slug) values
  ('00000000-0000-0000-0000-000000000201', 'district', 'Unit A', 'unit-a'),
  ('00000000-0000-0000-0000-000000000202', 'district', 'Unit B', 'unit-b');
insert into public.user_roles (user_id, role, unit_id) values
  ('00000000-0000-0000-0000-000000000101', 'unit_admin', '00000000-0000-0000-0000-000000000201'),
  ('00000000-0000-0000-0000-000000000102', 'unit_admin', '00000000-0000-0000-0000-000000000202'),
  ('00000000-0000-0000-0000-000000000103', 'central_admin', null);
insert into public.membership_applications (id, full_name, phone, unit_id) values
  ('00000000-0000-0000-0000-000000000301', 'Applicant A', '01700000001', '00000000-0000-0000-0000-000000000201'),
  ('00000000-0000-0000-0000-000000000302', 'Applicant B', '01700000002', '00000000-0000-0000-0000-000000000202');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-000000000101', true);
select is((select count(*) from public.membership_applications where id = '00000000-0000-0000-0000-000000000301'), 1::bigint, 'Unit A admin can read Unit A application');
select is((select count(*) from public.membership_applications where id = '00000000-0000-0000-0000-000000000302'), 0::bigint, 'Unit A admin cannot read Unit B application');
select lives_ok($$update public.membership_applications set status = 'accepted', reviewed_by = '00000000-0000-0000-0000-000000000101', reviewed_at = now() where id = '00000000-0000-0000-0000-000000000301'$$, 'Unit A admin can review pending Unit A application');
select is((select status::text from public.membership_applications where id = '00000000-0000-0000-0000-000000000301'), 'accepted', 'same-unit approval persisted');
select lives_ok($$update public.membership_applications set status = 'accepted', reviewed_by = '00000000-0000-0000-0000-000000000101', reviewed_at = now() where id = '00000000-0000-0000-0000-000000000302'$$, 'cross-unit update affects no visible row');
select is((select status::text from public.membership_applications where id = '00000000-0000-0000-0000-000000000302'), null, 'Unit B row remains inaccessible after cross-unit attempt');
select throws_ok($$update public.membership_applications set unit_id = '00000000-0000-0000-0000-000000000202' where id = '00000000-0000-0000-0000-000000000301'$$, '42501', 'Only central administration may reassign an application unit.', 'unit admin cannot reassign unit ownership');
select throws_ok($$update public.user_roles set role = 'central_admin' where user_id = '00000000-0000-0000-0000-000000000101'$$, '42501', '%row-level security%', 'unit admin cannot elevate own role');

select * from finish();
rollback;
