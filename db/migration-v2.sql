-- ═══ Migration v2: Essay Versions + Progress Tables ═══
-- Run at https://supabase.com/dashboard/project/fprefgdbzcomjplslpyh/sql/new

-- 1. Essay versions (tracks rewrites of same essay)
CREATE TABLE IF NOT EXISTS essay_versions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  essay_id    uuid REFERENCES essays(id) ON DELETE CASCADE,
  version     integer NOT NULL,
  content     text NOT NULL,
  created_at  timestamptz DEFAULT now()
);

-- 2. Expressions bank (manually curated, cross-essay)
CREATE TABLE IF NOT EXISTS expressions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid REFERENCES profiles(id),
  topic_tag   text,
  title       text NOT NULL,
  wrong_text  text NOT NULL,
  right_text  text NOT NULL,
  synonyms    text,
  example     text,
  context     text,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE expressions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own expressions" ON expressions FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Teacher reads all expressions" ON expressions FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher'));
CREATE POLICY "Teacher manages expressions" ON expressions FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher'));

-- 3. Grammar errors bank (manually curated, cross-essay)
CREATE TABLE IF NOT EXISTS grammar_errors (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid REFERENCES profiles(id),
  category    text NOT NULL CHECK (category IN ('wrong_word', 'wrong_form', 'structure', 'typo')),
  wrong_text  text NOT NULL,
  right_text  text NOT NULL,
  note        text,
  repeat_count integer DEFAULT 1,
  is_fixed    boolean DEFAULT false,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE grammar_errors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own grammar_errors" ON grammar_errors FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Teacher reads all grammar_errors" ON grammar_errors FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher'));
CREATE POLICY "Teacher manages grammar_errors" ON grammar_errors FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher'));

-- 4. Arguments bank (manually curated, cross-essay)
CREATE TABLE IF NOT EXISTS arguments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  uuid REFERENCES profiles(id),
  topic       text NOT NULL,
  stance      text CHECK (stance IN ('for', 'against', 'student_stance')),
  point_zh    text NOT NULL,
  point_en    text,
  created_at  timestamptz DEFAULT now()
);

ALTER TABLE arguments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own arguments" ON arguments FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Teacher reads all arguments" ON arguments FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher'));
CREATE POLICY "Teacher manages arguments" ON arguments FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher'));

-- 5. Track error recurrence
ALTER TABLE error_entries ADD COLUMN IF NOT EXISTS repeat_count integer DEFAULT 1;
ALTER TABLE error_entries ADD COLUMN IF NOT EXISTS is_fixed boolean DEFAULT false;
