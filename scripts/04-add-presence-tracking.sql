-- Add last_active_at column to users table for presence tracking
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ DEFAULT NOW();

-- Create index for better query performance when checking online status
CREATE INDEX IF NOT EXISTS idx_users_last_active_at ON users(last_active_at DESC);

-- Update existing users to have current timestamp
UPDATE users 
SET last_active_at = NOW() 
WHERE last_active_at IS NULL;

-- Add last_cleared_at column to chat_participants table for chat clearing functionality
ALTER TABLE chat_participants 
ADD COLUMN IF NOT EXISTS last_cleared_at TIMESTAMPTZ;

-- Add last_seen_at column to chat_participants table for tracking when user last viewed messages
ALTER TABLE chat_participants 
ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;

