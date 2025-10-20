-- Add message delivery and read status tracking
-- This enables WhatsApp-style tick marks: ✓ (sent), ✓✓ (delivered), ✓✓ green (read)

-- Add status columns to messages table
ALTER TABLE messages 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read'));

-- Add delivered_at timestamp
ALTER TABLE messages 
ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

-- Add read_at timestamp  
ALTER TABLE messages 
ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;

-- Create index for better query performance when checking message status
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_sender_status ON messages(sender_id, status);

-- Update existing messages to 'delivered' status (retroactive)
UPDATE messages 
SET status = 'delivered',
    delivered_at = created_at
WHERE status = 'sent';

-- Create function to mark messages as delivered
CREATE OR REPLACE FUNCTION mark_messages_delivered(p_chat_id UUID, p_user_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  -- Mark all messages in this chat (not sent by this user) as delivered
  UPDATE messages
  SET status = 'delivered',
      delivered_at = NOW()
  WHERE chat_id = p_chat_id
    AND sender_id != p_user_id
    AND status = 'sent';
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$;

-- Create function to mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_read(p_chat_id UUID, p_user_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  -- Mark all messages in this chat (not sent by this user) as read
  UPDATE messages
  SET status = 'read',
      read_at = NOW()
  WHERE chat_id = p_chat_id
    AND sender_id != p_user_id
    AND status IN ('sent', 'delivered');
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION mark_messages_delivered TO authenticated;
GRANT EXECUTE ON FUNCTION mark_messages_read TO authenticated;

-- Create RLS policy for updating message status
CREATE POLICY "Users can update message status in their chats" ON messages
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM chat_participants
      WHERE chat_participants.chat_id = messages.chat_id
      AND chat_participants.user_id::text = auth.uid()::text
    )
  );

-- Add comment for documentation
COMMENT ON COLUMN messages.status IS 'Message delivery status: sent (✓), delivered (✓✓), read (✓✓ green)';
COMMENT ON FUNCTION mark_messages_delivered IS 'Mark all unread messages in a chat as delivered when user comes online';
COMMENT ON FUNCTION mark_messages_read IS 'Mark all unread messages in a chat as read when user views the chat';

