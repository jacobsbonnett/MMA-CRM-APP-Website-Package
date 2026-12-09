begin;
create policy "Members read their assigned membership" on public.memberships for select to authenticated
using(public.owns_fighter_member(member_id));
commit;
