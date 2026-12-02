-- SaasBridge Database Schema

CREATE TABLE IF NOT EXISTS analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Input
  query TEXT NOT NULL,
  query_type TEXT NOT NULL CHECK (query_type IN ('link', 'keyword')),

  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'scraping', 'analyzing', 'generating', 'completed', 'error')),
  error_message TEXT,

  -- Product data (from scraping)
  source_url TEXT,
  source_marketplace TEXT,
  product_name TEXT,
  product_image TEXT,
  current_price DECIMAL(10,2),
  original_price DECIMAL(10,2),
  discount_percent INTEGER,
  stock_status TEXT,
  rating DECIMAL(3,2),
  review_count INTEGER,
  sales_count TEXT,
  favorite_count TEXT,

  -- Competitor data
  competitor_data JSONB DEFAULT '[]',

  -- Customer signals (from reviews analysis)
  customer_signals JSONB DEFAULT '{}',

  -- AI Analysis (from Wiro)
  ai_analysis JSONB DEFAULT '{}',
  sell_score INTEGER,
  sell_recommendation TEXT,
  score_breakdown JSONB DEFAULT '{}',

  -- Generated content (from Wiro + fal)
  generated_content JSONB DEFAULT '{}',
  generated_image_url TEXT,
  generated_video_url TEXT,
  fal_video_request_id TEXT
);

-- Index for polling
CREATE INDEX IF NOT EXISTS idx_analyses_status ON analyses(status);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER analyses_updated_at
  BEFORE UPDATE ON analyses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
