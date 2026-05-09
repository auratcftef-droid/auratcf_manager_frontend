"use client"

import { useLanguage } from "@/components/language-provider"

interface EmeraldLoaderProps {
  message?: string
  fullPage?: boolean
  className?: string
  size?: "sm" | "md" | "lg"
}

export function EmeraldLoader({ message, fullPage = true, className = "", size = "md" }: EmeraldLoaderProps) {
  const { t } = useLanguage()
  
  const sizeClasses = {
    sm: "w-6 h-6 border-2",
    md: "w-12 h-12 border-4",
    lg: "w-16 h-16 border-4"
  }
  
  const content = (
    <div className={`text-center ${className}`}>
      <div className={`${sizeClasses[size]} border-emerald-600/20 border-t-emerald-600 rounded-full animate-spin mx-auto ${message || !fullPage ? 'mb-4' : ''}`}></div>
      {message && (
        <p className={`${size === 'sm' ? 'text-xs' : 'text-gray-400'} font-medium`}>
          {message}
        </p>
      )}
      {!message && fullPage && (
        <p className="text-gray-400 font-medium">
          {t("Chargement en cours...", "Loading...")}
        </p>
      )}
    </div>
  )

  if (fullPage) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        {content}
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-center ${message ? 'p-12' : 'p-2'}`}>
      {content}
    </div>
  )
}
