-- Optimize database indexes for faster chat loading
-- Run this in Supabase SQL Editor

-- Index for faster chat participant lookups
CREATE INDEX IF NOT EXISTS idx_chat_participants_user_chat 
ON chat_participants(user_id, chat_id);

-- Index for faster message queries by chat
CREATE INDEX IF NOT EXISTS idx_messages_chat_created 
ON messages(chat_id, created_at DESC);

-- Index for faster user lookups
CREATE INDEX IF NOT EXISTS idx_users_email 
ON users(email);

-- Index for faster username searches
CREATE INDEX IF NOT EXISTS idx_users_username 
ON users(username);

-- Index for chat updates
CREATE INDEX IF NOT EXISTS idx_chats_updated 
ON chats(updated_at DESC);

-- Composite index for chat participants with hidden status
CREATE INDEX IF NOT EXISTS idx_chat_participants_user_hidden 
ON chat_participants(user_id, is_hidden, chat_id);

-- Index for last seen tracking
CREATE INDEX IF NOT EXISTS idx_chat_participants_last_seen 
ON chat_participants(user_id, last_seen_at DESC);

-- Analyze tables for better query planning
ANALYZE chat_participants;
ANALYZE messages;
ANALYZE users;
ANALYZE chats;
