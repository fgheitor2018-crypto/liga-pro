-- Helpers (security definer evita recursão de RLS)
create function org_active(org uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from organizations where id = org and not blocked) $$;
create function is_super_admin() returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select is_super_admin from profiles where id = auth.uid()), false) $$;
create function is_member(org uuid) returns boolean language sql stable security definer set search_path = public as
$$ select is_super_admin() or exists (select 1 from organization_members m join organizations o on o.id = m.organization_id
   where m.organization_id = org and m.user_id = auth.uid() and not o.blocked) $$;
create function can_write(org uuid, roles member_role[]) returns boolean language sql stable security definer set search_path = public as
$$ select is_super_admin() or exists (select 1 from organization_members m join organizations o on o.id = m.organization_id
   where m.organization_id = org and m.user_id = auth.uid() and m.role = any (roles) and not o.blocked) $$;
create function manages_team(t uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from teams where id = t and manager_id = auth.uid()) $$;

-- RLS: leitura por membros; escrita por papéis
do $$ declare r record; begin
  for r in select * from (values
    ('leagues','{league_admin}'),('championships','{league_admin}'),('seasons','{league_admin}'),
    ('teams','{league_admin,secretary}'),('players','{league_admin,secretary}'),('team_players','{league_admin,secretary}'),
    ('registrations','{league_admin,secretary}'),('groups','{league_admin}'),('matches','{league_admin,referee}'),
    ('match_events','{league_admin,referee}'),('match_lineups','{league_admin,referee}'),('suspensions','{league_admin,referee}'),
    ('sponsors','{league_admin}'),('payments','{league_admin,secretary}')) as v(tbl, roles)
  loop
    execute format('alter table %I enable row level security', r.tbl);
    execute format('create policy %I on %I for select using (is_member(organization_id))', r.tbl||'_read', r.tbl);
    execute format('create policy %I on %I for all using (can_write(organization_id, %L::member_role[])) with check (can_write(organization_id, %L::member_role[]))', r.tbl||'_write', r.tbl, r.roles, r.roles);
  end loop;
end $$;

-- standings e scorers: leitura apenas; escrita só pela função de recálculo
alter table standings enable row level security; alter table scorers enable row level security;
create policy standings_read on standings for select using (is_member(organization_id));
create policy scorers_read on scorers for select using (is_member(organization_id));

-- Leitura pública (portal) — apenas dados não sensíveis de organizações ativas
do $$ declare t text; begin
  foreach t in array array['leagues','seasons','groups','matches','match_events','standings','scorers','sponsors'] loop
    execute format('create policy %I on %I for select to anon, authenticated using (org_active(organization_id))', t||'_public', t);
  end loop; end $$;
create policy championships_public on championships for select to anon, authenticated using (status <> 'draft' and org_active(organization_id));
create view teams_public as select id, organization_id, name, crest_url, city from teams where org_active(organization_id);
create view players_public as select id, organization_id, full_name, photo_url, position from players where org_active(organization_id);
grant select on teams_public, players_public to anon, authenticated;

-- Dirigente de equipe: apenas o próprio clube
create policy teams_manager_update on teams for update using (manager_id = auth.uid()) with check (manager_id = auth.uid());
create policy team_players_manager on team_players for all using (manages_team(team_id)) with check (manages_team(team_id) and is_member(organization_id));
create policy registrations_manager_insert on registrations for insert with check (manages_team(team_id) and status = 'pending' and is_member(organization_id));
create policy players_manager_insert on players for insert with check (can_write(organization_id, '{team_manager}'));
create policy players_manager_update on players for update using (exists (select 1 from team_players tp where tp.player_id = players.id and manages_team(tp.team_id)));

-- Organizações, perfis, membros, notificações, auditoria
alter table organizations enable row level security; alter table profiles enable row level security;
alter table organization_members enable row level security; alter table notifications enable row level security; alter table audit_logs enable row level security;
create policy org_read on organizations for select using (not blocked or is_super_admin());
create policy org_update on organizations for update using (can_write(id, '{league_admin}')) with check (can_write(id, '{league_admin}'));
revoke update on organizations from authenticated; grant update (name, description, logo_url) on organizations to authenticated; -- "blocked" só via service role/super admin
create policy profiles_read on profiles for select using (id = auth.uid() or is_super_admin() or exists (select 1 from organization_members a join organization_members b on a.organization_id = b.organization_id where a.user_id = auth.uid() and b.user_id = profiles.id));
create policy profiles_update on profiles for update using (id = auth.uid());
revoke update on profiles from authenticated; grant update (full_name) on profiles to authenticated;
create policy members_read on organization_members for select using (is_member(organization_id) or user_id = auth.uid());
create policy members_write on organization_members for all using (can_write(organization_id, '{league_admin}')) with check (can_write(organization_id, '{league_admin}'));
create policy notif_read on notifications for select using (user_id = auth.uid());
create policy notif_update on notifications for update using (user_id = auth.uid());
create policy notif_insert on notifications for insert with check (can_write(organization_id, '{league_admin,secretary,referee}'));
create policy audit_read on audit_logs for select using (can_write(organization_id, '{league_admin}'));

-- Criar organização (usuário vira administrador da liga)
create function create_organization(p_name text, p_slug text) returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid; begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into organizations (name, slug) values (p_name, p_slug) returning id into v;
  insert into organization_members (organization_id, user_id, role) values (v, auth.uid(), 'league_admin');
  return v; end $$;
revoke execute on function create_organization from public, anon; grant execute on function create_organization to authenticated;

-- Histórico de alterações
create function audit() returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end); begin
  insert into audit_logs (organization_id, user_id, table_name, row_id, action, old_data, new_data)
  values ((r->>'organization_id')::uuid, auth.uid(), tg_table_name, (r->>'id')::uuid, tg_op,
          case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return case when tg_op = 'DELETE' then old else new end; end $$;
do $$ declare t text; begin
  foreach t in array array['championships','teams','players','registrations','matches','match_events','payments','organization_members'] loop
    execute format('create trigger %I after insert or update or delete on %I for each row execute function audit()', t||'_audit', t);
  end loop; end $$;

-- Resultado validado só pode ser alterado pelo administrador da liga
create function guard_validated_match() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.result_status = 'validated' and (new.home_score is distinct from old.home_score or new.away_score is distinct from old.away_score or new.result_status <> 'validated')
     and not can_write(old.organization_id, '{league_admin}') then raise exception 'Resultado validado: edição requer autorização do administrador'; end if;
  return new; end $$;
create trigger matches_guard before update on matches for each row execute function guard_validated_match();

-- Classificação e artilharia: recalculadas somente com resultados validados
create function recompute_championship(p_champ uuid) returns void language plpgsql security definer set search_path = public as $$
declare v_org uuid; begin
  select organization_id into v_org from championships where id = p_champ;
  delete from standings where championship_id = p_champ;
  with sides as (
    select home_team_id t, home_score gf, away_score ga from matches where championship_id = p_champ and result_status = 'validated' and status = 'finished'
    union all
    select away_team_id, away_score, home_score from matches where championship_id = p_champ and result_status = 'validated' and status = 'finished')
  insert into standings (organization_id, championship_id, group_id, team_id, played, wins, draws, losses, goals_for, goals_against, points)
  select v_org, p_champ, r.group_id, r.team_id, count(s.t), count(*) filter (where s.gf > s.ga), count(*) filter (where s.gf = s.ga),
         count(*) filter (where s.gf < s.ga), coalesce(sum(s.gf), 0), coalesce(sum(s.ga), 0),
         coalesce(sum(case when s.gf > s.ga then 3 when s.gf = s.ga then 1 else 0 end), 0)
  from registrations r left join sides s on s.t = r.team_id
  where r.championship_id = p_champ and r.status = 'approved' group by r.group_id, r.team_id;
  delete from scorers where championship_id = p_champ;
  insert into scorers (organization_id, championship_id, player_id, team_id, goals)
  select v_org, p_champ, e.player_id, e.team_id, count(*) from match_events e join matches m on m.id = e.match_id
  where m.championship_id = p_champ and m.result_status = 'validated' and e.type = 'goal' and e.player_id is not null group by e.player_id, e.team_id;
end $$;
revoke execute on function recompute_championship from public, anon, authenticated;
create function matches_recompute() returns trigger language plpgsql security definer set search_path = public as $$
begin perform recompute_championship(new.championship_id); return new; end $$;
create trigger matches_after_result after insert or update of result_status, home_score, away_score, status on matches for each row execute function matches_recompute();

-- Storage: logos/escudos/fotos (público p/ leitura) e documentos (privados). Caminho: <organization_id>/arquivo
insert into storage.buckets (id, name, public) values ('assets','assets',true), ('documents','documents',false) on conflict do nothing;
create policy assets_write on storage.objects for all to authenticated
  using (bucket_id = 'assets' and can_write(((storage.foldername(name))[1])::uuid, '{league_admin,secretary,team_manager}'))
  with check (bucket_id = 'assets' and can_write(((storage.foldername(name))[1])::uuid, '{league_admin,secretary,team_manager}'));
create policy documents_rw on storage.objects for all to authenticated
  using (bucket_id = 'documents' and can_write(((storage.foldername(name))[1])::uuid, '{league_admin,secretary}'))
  with check (bucket_id = 'documents' and can_write(((storage.foldername(name))[1])::uuid, '{league_admin,secretary}'));
