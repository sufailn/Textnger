-- Add push notifications support
-- Run this in Supabase SQL Editor

-- Create push_subscriptions table
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id 
ON push_subscriptions(user_id);

-- Enable RLS
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage their own push subscriptions" ON push_subscriptions
  FOR ALL USING (auth.uid() = user_id);

-- Create function to send push notifications
CREATE OR REPLACE FUNCTION send_push_notification(
  user_id_param UUID,
  title TEXT,
  body TEXT,
  data JSONB DEFAULT '{}'::JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  subscription_record RECORD;
  result BOOLEAN := FALSE;
BEGIN
  -- Get user's push subscription
  SELECT subscription INTO subscription_record
  FROM push_subscriptions
  WHERE user_id = user_id_param
  ORDER BY updated_at DESC
  LIMIT 1;

  IF FOUND THEN
    -- Here you would typically send the notification via a webhook or service
    -- For now, we'll just log it
    RAISE NOTICE 'Sending push notification to user %: % - %', user_id_param, title, body;
    result := TRUE;
  END IF;

  RETURN result;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION send_push_notification TO authenticated;
