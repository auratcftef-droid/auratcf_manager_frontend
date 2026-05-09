"use client"

import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import UnifiedMessagingPage from '@/components/UnifiedMessagingPage'
import { messageService, Contact } from '@/lib/services/messageService'
import { EmeraldLoader } from '@/components/EmeraldLoader'
import { useLanguage } from '@/components/language-provider'

export default function ManagerMessagesPage() {
  const { t } = useLanguage()
  const searchParams = useSearchParams()
  const [preSelectedContact, setPreSelectedContact] = useState<Contact | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const contactId = searchParams?.get('contactId')
    if (contactId) {
      // Fetch the specific contact details
      const fetchContact = async () => {
        try {
          const response = await messageService.getContacts()
          if (response.success && response.data) {
            const contact = response.data.find(c => c.id === contactId)
            if (contact) {
              setPreSelectedContact(contact)
            }
          }
        } catch (error) {
          console.error('Failed to fetch contact:', error)
        } finally {
          setIsLoading(false)
        }
      }
      fetchContact()
    } else {
      setIsLoading(false)
    }
  }, [searchParams])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <EmeraldLoader message={t("Chargement des messages...", "Loading messages...")} />
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-4rem)] w-full overflow-hidden">
    <UnifiedMessagingPage 
      preSelectedContact={preSelectedContact}
      userRole="SENIOR_MANAGER" // This will be dynamic based on actual user role
    />
    </div>
  )
}