-- Fix for infinite recursion in policies
-- The issue arises because the policy "Admins/Managers can view all profiles" queries the `users` table itself
-- to check the role of the current user. When RLS is active, this query triggers the policy check recursively.

-- To fix this, we should avoid querying the `public.users` table inside the policy definition if possible, 
-- or use a secure definition that breaks the recursion. A common pattern is to use `auth.jwt()` metadata if roles are stored there,
-- BUT since our roles are in `public.users`, we need to be careful.

-- RECOMMENDED FIX: Drop the recursive policy and strict it down, or use a separate view/function with security definer 
-- to check roles, bu the simplest fix for this setup is to ensure we don't query the table we are protecting 
-- in a way that triggers valid RLS checks for the *checker* row again.

-- Actually, a better approach for the recursion is to split the policy.
-- However, for this specific error "infinite recursion detected in policy for relation users", it's definitely the self-referencing check.

-- Let's drop the problematic policies and recreate them with a fix.

DROP POLICY IF EXISTS "Admins/Managers can view all profiles" ON public.users;
DROP POLICY IF EXISTS "Admins/Managers can view all reports" ON public.eod_reports;

-- FIX: We can't easily query public.users.role inside a policy for public.users without recursion unless we bypass RLS.
-- One way is to create a helper function that is SECURITY DEFINER.

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text AS $$
DECLARE
  user_role text;
BEGIN
  SELECT role INTO user_role FROM public.users WHERE id = auth.uid();
  RETURN user_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Now use this function in the policies. The function runs with owner privileges (bypassing RLS),
-- so it won't trigger the recursion.

-- Re-create User Policy
CREATE POLICY "Admins/Managers can view all profiles" ON public.users
  FOR SELECT USING (
    (SELECT public.get_my_role()) IN ('admin', 'manager')
  );

-- Re-create Report Policy
CREATE POLICY "Admins/Managers can view all reports" ON public.eod_reports
  FOR SELECT USING (
    (SELECT public.get_my_role()) IN ('admin', 'manager')
  );

-- Also ensure the Update policy is correct.
-- "Users can update own profile" is fine as it uses auth.uid() = id.

-- One missing policy: Users need to be able to INSERT their own profile? 
-- No, the trigger handles insertion (SYSTEM level), but if we use UPSERT in frontend (like in Settings.tsx),
-- we need an INSERT policy if the row doesn't exist, OR strictly rely on UPDATE.
-- The Settings.tsx uses `upsert`. Upsert needs INSERT + UPDATE permissions.

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

