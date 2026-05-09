"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { User, Shield, Eye, EyeOff, AlertCircle, Sun, Moon, Globe, ShieldCheck, ArrowRight } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/contexts/AuthContext"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import AuraLogo from "@/components/aura-logo"
import { motion, AnimatePresence } from "framer-motion"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { EmeraldLoader } from "@/components/EmeraldLoader"

export default function ManagerLoginPage() {
  const [selectedRole, setSelectedRole] = useState<"junior" | "senior" | null>(null)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({})
  const [isMounted, setIsMounted] = useState(false)

  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const { language, setLanguage, t } = useLanguage()
  const { login, isAuthenticated, isManager, isAdmin, loading } = useAuth()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!loading && isAuthenticated && (isManager || isAdmin)) {
      router.replace('/dashboard')
    }
  }, [loading, isAuthenticated, isManager, isAdmin, router])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setFieldErrors({})
    setIsLoading(true)

    const newFieldErrors: { username?: string; password?: string } = {}

    if (!username.trim()) {
      newFieldErrors.username = t("manager.login.emailRequired", "Email requis")
    }

    if (!password.trim()) {
      newFieldErrors.password = t("manager.login.passwordRequired", "Mot de passe requis")
    }

    if (!selectedRole) {
      setError(t("manager.login.selectRole", "Sélectionnez votre rôle"))
      setIsLoading(false)
      return
    }

    if (Object.keys(newFieldErrors).length > 0) {
      setFieldErrors(newFieldErrors)
      setIsLoading(false)
      return
    }

    try {
      const result = await login(username, password)

      if (result.success && result.user) {
        const userRole = result.user.role

        const roleMatches = (
          userRole === "ADMIN" ||
          (selectedRole === "junior" && userRole === "JUNIOR_MANAGER") ||
          (selectedRole === "senior" && userRole === "SENIOR_MANAGER")
        )

        if (roleMatches) {
          localStorage.setItem("managerRole", selectedRole)

          if (typeof window !== 'undefined') {
            const maxAge = 60 * 60 * 24 * 7;
            document.cookie = `auth=1; path=/; max-age=${maxAge}; SameSite=Lax`;
            document.cookie = `role=${userRole}; path=/; max-age=${maxAge}; SameSite=Lax`;
            document.cookie = `user_id=${result.user.id}; path=/; max-age=${maxAge}; SameSite=Lax`;
            await new Promise(resolve => setTimeout(resolve, 100));
          }

          const userName = result.user.firstName && result.user.lastName
            ? `${result.user.firstName} ${result.user.lastName}`
            : result.user.email

          setSuccess(`Connexion réussie! Bienvenue ${userName}`)

          router.replace("/dashboard")
        } else {
          setError(t("manager.login.roleNotMatching", "Votre rôle ne correspond pas à la sélection"))
        }
      } else {
        setError(result.error || t("manager.login.incorrectCredentials", "Email ou mot de passe incorrect"))
      }
    } catch (error) {
      setError(t("manager.login.connectionError", "Erreur de connexion. Veuillez réessayer."))
    } finally {
      setIsLoading(false)
    }
  }

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  if (!isMounted || loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
        <EmeraldLoader />
      </main>
    )
  }

  return (
    <main className="relative min-h-screen lg:grid lg:grid-cols-2">
      {/* ═══════════════════════════════════════════════════ */}
      {/* LEFT PANEL — Brand & Animation */}
      {/* ═══════════════════════════════════════════════════ */}
      <div className="relative hidden h-full flex-col overflow-hidden border-r border-slate-800 bg-slate-950 lg:flex">
        {/* Brand background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/managerlogin.png')" }}
        />
        {/* Overlay for text readability */}
        <div className="absolute inset-0 bg-slate-950/70" />

        {/* Center content removed as requested */}
        <div className="z-20 flex flex-1 flex-col items-center justify-center px-12">
        </div>

        {/* Floating elements animation */}
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden opacity-30">
          <motion.div
            animate={{ y: [0, -20, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
            className="absolute top-1/4 left-1/4"
          >
            <User className="w-24 h-24 text-green-500/20" />
          </motion.div>
          <motion.div
            animate={{ y: [0, 20, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 2 }}
            className="absolute bottom-1/4 right-1/4"
          >
            <Shield className="w-32 h-32 text-emerald-500/20" />
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════ */}
      {/* RIGHT PANEL — Login Form */}
      {/* ═══════════════════════════════════════════════════ */}
      <div className="relative flex min-h-screen flex-col justify-center bg-white dark:bg-slate-950 p-4 sm:p-8">
        {/* Subtle radial background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-40 dark:opacity-20"
          style={{ background: `radial-gradient(50% 50% at 50% 30%, rgba(16,185,129,0.08) 0%, transparent 100%)` }}
        />

        {/* Theme and Language Controls */}
        <div className="absolute top-6 right-6 flex items-center space-x-2 z-20">
          <Button variant="ghost" size="sm" onClick={toggleTheme} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
            {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                <Globe className="w-4 h-4 mr-1" />
                <span className="text-xs font-medium">{(language || "fr").toUpperCase()}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover border-slate-200 dark:border-slate-800">
              <DropdownMenuItem onClick={() => setLanguage("fr")} className="cursor-pointer">Français</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage("en")} className="cursor-pointer">English</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Form container */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-full max-w-sm space-y-6 z-20 pt-12 lg:pt-0"
        >
          {/* Main Logo */}
          <div className="mb-8 flex items-center justify-center">
            <AuraLogo className="h-40 w-auto" width={600} height={180} priority />
          </div>

          {/* Header */}
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {t("Bienvenue sur la section Manager", "Welcome to Manager Section")}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center mx-auto max-w-[280px]">
              {t("Veuillez sélectionner votre rôle pour continuer.", "Please select your role to continue.")}
            </p>
          </div>

          {/* Alerts */}
          {error && (
            <Alert variant="destructive" className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/50">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-200 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/50 dark:text-green-200">
              <ShieldCheck className="h-4 w-4" />
              <AlertDescription className="text-sm">{success}</AlertDescription>
            </Alert>
          )}

          {/* Login Form */}
          <form className="space-y-6" onSubmit={handleLogin} noValidate>

            <div className="space-y-3">
              <div className="flex justify-center w-full max-w-xs mx-auto mb-6 bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-full border border-slate-200 dark:border-slate-800 shadow-inner">
                <button
                  type="button"
                  onClick={() => setSelectedRole("junior")}
                  className={`flex-1 py-2.5 px-4 rounded-full text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${selectedRole === "junior"
                    ? "bg-white dark:bg-slate-700 shadow-sm text-green-600 dark:text-green-400 ring-1 ring-slate-200 dark:ring-slate-600"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transparent"
                    }`}
                >
                  <User className="w-4 h-4" />
                  {t("Junior", "Junior")}
                </button>
                <div className="w-[1px] bg-slate-200 dark:bg-slate-700 mx-1 my-2" />
                <button
                  type="button"
                  onClick={() => setSelectedRole("senior")}
                  className={`flex-1 py-2.5 px-4 rounded-full text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 ${selectedRole === "senior"
                    ? "bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400 ring-1 ring-slate-200 dark:ring-slate-600"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transparent"
                    }`}
                >
                  <Shield className="w-4 h-4" />
                  {t("Senior", "Senior")}
                </button>
              </div>
            </div>

            <div className="space-y-1.5 mt-2">
              <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("Adresse email", "Email Address")}
              </Label>
              <Input
                id="email"
                type="email"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value)
                  if (fieldErrors.username) setFieldErrors(p => ({ ...p, username: undefined }))
                }}
                placeholder="manager@aura.ca"
                className={`h-11 bg-white dark:bg-slate-900 border ${fieldErrors.username ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-green-500 focus:ring-green-500/20`}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("Mot de passe", "Password")}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) setFieldErrors(p => ({ ...p, password: undefined }))
                  }}
                  placeholder="••••••••"
                  className={`h-11 pr-11 bg-white dark:bg-slate-900 border ${fieldErrors.password ? 'border-red-500' : 'border-slate-200 dark:border-slate-800'} text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-green-500 focus:ring-green-500/20`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading || !selectedRole}
              className={`w-full h-11 transition-all shadow-sm hover:shadow-md disabled:opacity-50 mt-4 text-white font-semibold ${selectedRole === "senior" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-green-600 hover:bg-green-700"
                }`}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <EmeraldLoader size="sm" fullPage={false} className="mr-2" />
                  {t("Connexion...", "Signing in...")}
                </div>
              ) : (
                <div className="flex items-center">
                  {t("Se connecter", "Sign in")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              )}
            </Button>
          </form>

          {/* Footer Text */}
          <p className="text-center text-xs text-slate-400 mt-8">
            {t("Cette zone est strictement réservée au personnel manager autorisé.", "This area is strictly restricted to authorized manager personnel.")}
          </p>
        </motion.div>
      </div>
    </main>
  )
}
