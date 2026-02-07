-- ============================================
-- AI Pipeline & Autonomous Evaluation
-- ============================================

-- Store AI-generated estimates for quote requests
CREATE TABLE ai_estimates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_request_id UUID REFERENCES quote_requests(id) ON DELETE CASCADE,
  -- Estimate data
  complexity TEXT NOT NULL CHECK (complexity IN ('low', 'medium', 'high', 'very_high')),
  estimated_hours_min INTEGER NOT NULL,
  estimated_hours_max INTEGER NOT NULL,
  estimated_cost_min INTEGER NOT NULL, -- in cents
  estimated_cost_max INTEGER NOT NULL, -- in cents
  suggested_milestones JSONB NOT NULL DEFAULT '[]',
  technologies_recommended TEXT[] DEFAULT '{}',
  risks TEXT[] DEFAULT '{}',
  clarifying_questions TEXT[] DEFAULT '{}',
  summary TEXT NOT NULL,
  -- Metadata
  model_used TEXT NOT NULL DEFAULT 'claude-sonnet-4-5-20250929',
  prompt_tokens INTEGER,
  completion_tokens INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_estimates_quote ON ai_estimates(quote_request_id);

-- Store autonomous evaluations (can this project auto-start?)
CREATE TABLE ai_evaluations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_request_id UUID NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  ai_estimate_id UUID REFERENCES ai_estimates(id) ON DELETE SET NULL,
  -- Evaluation result
  feasibility TEXT NOT NULL CHECK (feasibility IN ('feasible', 'needs_discussion', 'infeasible')),
  confidence INTEGER NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  can_auto_start BOOLEAN NOT NULL DEFAULT false,
  reason TEXT NOT NULL,
  suggested_approach TEXT,
  required_clarifications TEXT[] DEFAULT '{}',
  -- Action taken
  auto_approved BOOLEAN NOT NULL DEFAULT false,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  -- Metadata
  model_used TEXT NOT NULL DEFAULT 'claude-sonnet-4-5-20250929',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_evaluations_quote ON ai_evaluations(quote_request_id);

-- Store AI assistant conversation sessions
CREATE TABLE ai_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- Can be linked to a user (if logged in) or anonymous (session-based)
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL, -- browser session identifier
  quote_request_id UUID REFERENCES quote_requests(id) ON DELETE SET NULL,
  -- Conversation data
  messages JSONB NOT NULL DEFAULT '[]', -- array of { role, content, timestamp }
  -- Requirements analysis (updated periodically during conversation)
  latest_analysis JSONB, -- RequirementsAnalysis object
  completeness_score INTEGER DEFAULT 0,
  detected_category TEXT,
  detected_features TEXT[] DEFAULT '{}',
  -- Metadata
  message_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_conversations_user ON ai_conversations(user_id);
CREATE INDEX idx_ai_conversations_session ON ai_conversations(session_id);

CREATE TRIGGER ai_conversations_updated_at
  BEFORE UPDATE ON ai_conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Add AI-related fields to quote_requests
ALTER TABLE quote_requests
  ADD COLUMN ai_estimate_id UUID REFERENCES ai_estimates(id) ON DELETE SET NULL,
  ADD COLUMN ai_evaluation_id UUID REFERENCES ai_evaluations(id) ON DELETE SET NULL,
  ADD COLUMN ai_conversation_id UUID REFERENCES ai_conversations(id) ON DELETE SET NULL,
  ADD COLUMN auto_approved BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN completeness_score INTEGER;

-- Pipeline status tracking for autonomous flow
-- pending -> ai_estimated -> ai_evaluated -> [auto_approved | needs_review] -> quoted -> accepted
ALTER TABLE quote_requests
  ADD COLUMN pipeline_status TEXT DEFAULT 'pending'
    CHECK (pipeline_status IN (
      'pending',
      'ai_estimated',
      'ai_evaluated',
      'auto_approved',
      'needs_review',
      'quoted',
      'accepted',
      'declined'
    ));

-- ============================================
-- RLS for AI tables
-- ============================================

ALTER TABLE ai_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

-- AI estimates: client sees their own, providers see all
CREATE POLICY "Client sees own estimates" ON ai_estimates FOR SELECT USING (
  quote_request_id IN (SELECT id FROM quote_requests WHERE client_id = auth.uid())
);
CREATE POLICY "Provider sees all estimates" ON ai_estimates FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM providers)
);

-- AI evaluations: providers/admins only
CREATE POLICY "Provider sees evaluations" ON ai_evaluations FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM providers)
);

-- AI conversations: user sees own, providers see all
CREATE POLICY "User sees own conversations" ON ai_conversations FOR SELECT USING (
  user_id = auth.uid()
);
CREATE POLICY "Provider sees all conversations" ON ai_conversations FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM providers)
);
CREATE POLICY "Anyone can create conversations" ON ai_conversations FOR INSERT WITH CHECK (true);
CREATE POLICY "User can update own conversations" ON ai_conversations FOR UPDATE USING (
  user_id = auth.uid() OR user_id IS NULL
);
