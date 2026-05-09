"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAgora } from '@/hooks/useAgora'
import { useMediaDevices } from '@/hooks/useMediaDevices'
import { useAuth } from '@/hooks/useAuth'
import { VideoGrid } from '@/components/video-grid'
import { ChatPanel } from '@/components/chat-panel'
import { apiClient } from '@/lib/api-client'

interface OneOnOneSessionProps {
  contactId?: string
  contactName?: string
  sessionId?: string
  onEndCall: () => void
}

interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  message: string
  timestamp: Date
}

export function ManagerOneOnOneSession({
  contactId,
  contactName,
  sessionId,
  onEndCall
}: OneOnOneSessionProps) {
  const { user } = useAuth()
  const router = useRouter()
  const channelName = sessionId || contactId || 'default'

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { hasMicrophone, hasCamera, isMicOn, isVideoOn, toggleMic, toggleVideo } = useMediaDevices()

  const {
    client,
    remoteVideoTrack,
    isConnected,
    isConnecting,
    join,
    leave,
    toggleMic: agoraToggleMic,
    toggleVideo: agoraToggleVideo,
    startScreenShare,
    stopScreenShare
  } = useAgora({
    channelName,
    userId: user?.id || '',
    userRole: 'tutor',
    onError: (err) => setError(err.message),
    onRemoteUserLeft: () => {
      onEndCall()
    }
  })

  // Join session automatically
  useEffect(() => {
    if (!isConnected && !isConnecting && channelName) {
      join().catch(console.error)
    }
  }, [channelName, isConnected, isConnecting, join])

  // Handle leave session
  const handleLeave = async () => {
    await leave()
    onEndCall()
  }

  // Handle send message
  const handleSendMessage = async (message: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: user?.id || '',
      senderName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'You',
      message,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, newMessage])
  }

  // Handle screen share
  const handleToggleScreenShare = async () => {
    if (isScreenSharing) {
      await stopScreenShare()
      setIsScreenSharing(false)
    } else {
      await startScreenShare()
      setIsScreenSharing(true)
    }
  }

  if (error) return <div className="text-red-500 p-4">{error}</div>

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-sm font-medium">{(contactName || 'U')[0]}</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold">1-on-1 with {contactName || 'Student'}</h2>
            <p className="text-sm text-gray-300">
              {isConnected ? "Connected" : isConnecting ? "Connecting..." : "Disconnected"}
            </p>
          </div>
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          <VideoGrid
            role="tutor"
            participants={[]}
            screenShareStream={null}
            isScreenSharing={isScreenSharing}
            localVideoStream={null}
          />

          {/* Controls */}
          <div className="flex items-center justify-center gap-3 p-4 bg-gray-900">
            <button
              onClick={() => {
                toggleMic()
                agoraToggleMic(!isMicOn)
              }}
              className={`w-12 h-12 rounded-full ${isMicOn ? 'bg-gray-700' : 'bg-red-600'}`}
            >
              {isMicOn ? 'Mic' : 'Mic Off'}
            </button>

            <button
              onClick={() => {
                toggleVideo()
                agoraToggleVideo(!isVideoOn)
              }}
              className={`w-12 h-12 rounded-full ${isVideoOn ? 'bg-gray-700' : 'bg-red-600'}`}
            >
              {isVideoOn ? 'Video' : 'Video Off'}
            </button>

            <button
              onClick={handleToggleScreenShare}
              className={`w-12 h-12 rounded-full ${isScreenSharing ? 'bg-blue-600' : 'bg-gray-700'}`}
            >
              Share
            </button>

            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="w-12 h-12 rounded-full bg-gray-700"
            >
              Chat
            </button>

            <button
              onClick={handleLeave}
              className="w-12 h-12 rounded-full bg-red-600"
            >
              End
            </button>
          </div>
        </div>

        {isChatOpen && (
          <div className="w-80 bg-white dark:bg-gray-800 border-l">
            <ChatPanel
              messages={messages}
              currentUserId={user?.id}
              onSendMessage={handleSendMessage}
              onClose={() => setIsChatOpen(false)}
              isConnected={isConnected}
            />
          </div>
        )}
      </div>
    </div>
  )
}
