-- Enforces the two terms. Run once, when the pages that explain them are live.
-- MT001: too late (two hours before the start). MT002: the department is blocked.
create function private.enforce_terms() returns trigger
language plpgsql security definer set search_path to ''
as $$
declare
  d public.departments;
  starts timestamptz;
  others int;
begin
  select * into d from public.departments where id = new.department_id for update;

  if tg_op = 'INSERT' then
    if d.blocked_until > now() then raise exception 'Blocked' using errcode = 'MT002'; end if;
    return new;
  end if;

  -- The manager's refusals are not cancellations.
  if new.refused_at is distinct from old.refused_at then return new; end if;
  starts := (old.meeting_date + make_interval(hours => old.start_hour)) at time zone 'Asia/Kuwait';

  if old.cancelled_at is null and new.cancelled_at is not null then
    if now() > starts - interval '2 hours' then raise exception 'Too late' using errcode = 'MT001'; end if;
    new.cancelled_at := now();
    if old.is_urgent and old.booked_urgent then return new; end if;
    -- After a block, the count starts again.
    if d.blocked_at > d.count_from then d.count_from := d.blocked_at; end if;
    select count(*) into others from public.meetings m
    where m.department_id = d.id and m.refused_at is null and not (m.is_urgent and m.booked_urgent)
      and m.cancelled_at > greatest(d.count_from, now() - interval '30 days');
    if others >= 2 then
      d.blocked_at := now();
      d.blocked_until := now() + interval '14 days';
    end if;
    update public.departments
    set count_from = d.count_from, blocked_at = d.blocked_at, blocked_until = d.blocked_until where id = d.id;

  elsif old.cancelled_at is not null and new.cancelled_at is null then
    if now() > starts then raise exception 'Too late' using errcode = 'MT001'; end if;
    if old.cancelled_at = d.blocked_at then
      -- Undoing the cancellation that caused the block also ends the block.
      update public.departments set blocked_at = null, blocked_until = null where id = d.id;
    elsif d.blocked_until > now() then
      raise exception 'Blocked' using errcode = 'MT002';
    end if;

  elsif (old.venue, old.meeting_date, old.start_hour) is distinct from (new.venue, new.meeting_date, new.start_hour)
    and now() > starts - interval '2 hours' then
    -- Otherwise a late meeting could be moved first and cancelled after.
    raise exception 'Too late' using errcode = 'MT001';
  end if;
  return new;
end $$;
revoke execute on function private.enforce_terms() from public;
create trigger enforce_terms before insert or update on public.meetings
for each row execute function private.enforce_terms();

-- Cancellations from before today do not count.
update public.departments set count_from = now() where true;
