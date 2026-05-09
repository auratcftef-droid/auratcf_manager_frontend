"use client"

import { ManagerGroupSession } from "@/components/video/ManagerGroupSession"
import { Suspense, useEffect, useState } from "react"
import { SessionSkeleton } from "@/components/session-skeleton"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

export default function ManagerLiveSessionPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [isCheckingAccess, setIsCheckingAccess] = useState(true)

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.push('/manager')
      return
    }

    // Only managers allowed in manager app
    if (!['JUNIOR_MANAGER', 'SENIOR_MANAGER', 'ADMIN'].includes(user.role)) {
      router.push('/welcome')
      return
    }

    setIsCheckingAccess(false)
  }, [user, loading, router])

  if (loading || isCheckingAccess) {
    return <SessionSkeleton />
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      <Suspense fallback={<SessionSkeleton />}>
        <ManagerGroupSession />
      </Suspense>
    </div>
  )
}
