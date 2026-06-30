-- ═══ Migration v4: AI Study MVP ═══
-- Run at https://supabase.com/dashboard/project/fprefgdbzcomjplslpyh/sql/new

CREATE TABLE IF NOT EXISTS ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text,
  mode text CHECK (mode IN ('chat', 'review', 'analysis')) DEFAULT 'chat',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES ai_conversations(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  role text CHECK (role IN ('user', 'assistant', 'system')),
  content text NOT NULL,
  retrieved_context jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS review_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  source_type text CHECK (source_type IN ('error_entry', 'expression', 'grammar_error', 'argument', 'essay')),
  source_id uuid,
  item_type text CHECK (item_type IN ('correction', 'fill_blank', 'translation')),
  prompt text NOT NULL,
  expected_answer text NOT NULL,
  explanation text,
  tags text[] DEFAULT '{}',
  mastery_score integer DEFAULT 0,
  due_at timestamptz DEFAULT now(),
  last_reviewed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS review_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_item_id uuid REFERENCES review_items(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  user_answer text NOT NULL,
  is_correct boolean NOT NULL,
  ai_feedback text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  feature text CHECK (feature IN ('correction', 'chat', 'review_generation', 'review_grading')),
  provider text DEFAULT 'deepseek',
  model text,
  input_tokens integer DEFAULT 0,
  output_tokens integer DEFAULT 0,
  status text CHECK (status IN ('success', 'error')) DEFAULT 'success',
  error_message text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own ai_conversations" ON ai_conversations;
CREATE POLICY "Users manage own ai_conversations" ON ai_conversations
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own ai_messages" ON ai_messages;
CREATE POLICY "Users manage own ai_messages" ON ai_messages
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own review_items" ON review_items;
CREATE POLICY "Users manage own review_items" ON review_items
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own review_attempts" ON review_attempts;
CREATE POLICY "Users manage own review_attempts" ON review_attempts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users read own ai_usage_logs" ON ai_usage_logs;
CREATE POLICY "Users read own ai_usage_logs" ON ai_usage_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation_created ON ai_messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_review_items_user_due ON review_items(user_id, due_at);
CREATE INDEX IF NOT EXISTS idx_review_attempts_user_created ON review_attempts(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_user_feature_created ON ai_usage_logs(user_id, feature, created_at);
