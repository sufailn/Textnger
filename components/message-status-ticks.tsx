/**
 * Message Status Ticks Component
 * 
 * Displays WhatsApp-style message delivery status:
 * - ✓ Single tick (gray): Message sent to server
 * - ✓✓ Double tick (gray): Message delivered to recipient
 * - ✓✓ Double tick (green): Message read by recipient
 */

import React from 'react'
import { IoCheckmark, IoCheckmarkDone } from 'react-icons/io5'

export type MessageStatus = 'sent' | 'delivered' | 'read'

interface MessageStatusTicksProps {
  status: MessageStatus
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function MessageStatusTicks({ 
  status, 
  className = '',
  size = 'sm' 
}: MessageStatusTicksProps) {
  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  }

  const iconSize = sizeClasses[size]

  // Single tick - Message sent to server (gray)
  if (status === 'sent') {
    return (
      <span className={`inline-flex items-center ${className}`} title="Sent">
        <IoCheckmark className={`${iconSize} text-gray-400`} />
      </span>
    )
  }

  // Double tick - Message delivered to recipient (gray)
  if (status === 'delivered') {
    return (
      <span className={`inline-flex items-center ${className}`} title="Delivered">
        <IoCheckmarkDone className={`${iconSize} text-gray-400`} />
      </span>
    )
  }

  // Double tick - Message read by recipient (green/blue)
  if (status === 'read') {
    return (
      <span className={`inline-flex items-center ${className}`} title="Read">
        <IoCheckmarkDone className={`${iconSize} text-green-400`} />
      </span>
    )
  }

  return null
}

/**
 * Hook to determine message status based on timestamps and online status
 */
export function useMessageStatus(
  createdAt: string,
  deliveredAt?: string | null,
  readAt?: string | null,
  isRecipientOnline?: boolean
): MessageStatus {
  if (readAt) {
    return 'read'
  }

  if (deliveredAt || isRecipientOnline) {
    return 'delivered'
  }

  return 'sent'
}

