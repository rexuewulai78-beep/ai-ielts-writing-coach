-- Fix infinite recursion in profiles RLS policies
-- Run at: https://supabase.com/dashboard/project/fprefgdbzcomjplslpyh/sql/new

-- Drop the recursive teacher policy
DROP POLICY IF EXISTS "Teacher reads all profiles" ON public.profiles;

-- Use a SECURITY DEFINER function to avoid recursion
CREATE OR REPLACE FUNCTION public.is_teacher()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'teacher'
  );
$$;

-- New non-recursive teacher policy
CREATE POLICY "Teacher reads all profiles"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id
    OR (SELECT public.is_teacher())
  );
