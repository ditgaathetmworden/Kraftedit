'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { 
  ArrowLeft, 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Download, 
  Trash2, 
  LogOut,
  ChevronRight,
  Moon,
  Globe,
  Lock,
  Eye,
  Camera
} from 'lucide-react'
import { BottomNav } from '@/components/layout/bottom-nav'
import { cn } from '@/lib/utils'

// Mock user data - replace with real auth context
const MOCK_USER = {
  id: 'user-001',
  username: 'AETHER_BLADE',
  email: 'aether@example.com',
  avatar: 'https://mc-heads.net/avatar/Steve/128',
}

interface SettingItemProps {
  icon: React.ElementType
  label: string
  description?: string
  onClick?: () => void
  trailing?: React.ReactNode
  destructive?: boolean
}

function SettingItem({ icon: Icon, label, description, onClick, trailing, destructive }: SettingItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl bg-obsidian-card p-3 text-left transition-colors hover:bg-obsidian-elevated active:scale-[0.99]',
        destructive && 'hover:bg-destructive/10'
      )}
    >
      <div className={cn(
        'flex h-9 w-9 items-center justify-center rounded-lg',
        destructive ? 'bg-destructive/20 text-destructive' : 'bg-obsidian-elevated text-muted-foreground'
      )}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <p className={cn(
          'text-sm font-medium',
          destructive ? 'text-destructive' : 'text-foreground'
        )}>
          {label}
        </p>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {trailing || <ChevronRight className="h-4 w-4 text-muted-foreground" />}
    </button>
  )
}

interface ToggleItemProps {
  icon: React.ElementType
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function ToggleItem({ icon: Icon, label, description, checked, onChange }: ToggleItemProps) {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl bg-obsidian-card p-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-obsidian-elevated text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 rounded-full transition-colors',
          checked ? 'bg-neon' : 'bg-obsidian-elevated'
        )}
      >
        <div
          className={cn(
            'absolute top-1 h-4 w-4 rounded-full bg-white transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1'
          )}
        />
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const router = useRouter()
  const [darkMode, setDarkMode] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [publicProfile, setPublicProfile] = useState(true)

  const handleLogout = () => {
    // In real app: clear auth state, redirect to login
    router.push('/auth/login')
  }

  const handleDeleteAccount = () => {
    // In real app: show confirmation dialog, then delete
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      router.push('/auth/login')
    }
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background pb-16">
      {/* Header */}
      <header className="shrink-0 border-b border-border bg-obsidian-surface/95 backdrop-blur-lg">
        <div className="flex h-11 items-center justify-between px-3">
          <button
            onClick={() => router.back()}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-obsidian-elevated hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-xs font-bold uppercase tracking-widest">
            <span className="text-neon">Settings</span>
          </h1>
          <div className="w-8" />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-auto">
        {/* Profile Section */}
        <section className="border-b border-border bg-obsidian-surface px-4 py-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-neon bg-obsidian-elevated">
                <Image
                  src={MOCK_USER.avatar}
                  alt={MOCK_USER.username}
                  width={64}
                  height={64}
                  className="h-full w-full object-cover"
                />
              </div>
              <button className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-neon text-obsidian transition-colors hover:bg-neon-bright">
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-foreground">{MOCK_USER.username}</h2>
              <p className="text-xs text-muted-foreground">{MOCK_USER.email}</p>
            </div>
          </div>
        </section>

        {/* Account Settings */}
        <section className="p-4">
          <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Account
          </h3>
          <div className="space-y-2">
            <SettingItem
              icon={User}
              label="Edit Profile"
              description="Username, bio, and avatar"
              onClick={() => router.push('/settings/profile')}
            />
            <SettingItem
              icon={Lock}
              label="Change Password"
              description="Update your password"
              onClick={() => router.push('/settings/password')}
            />
            <SettingItem
              icon={Shield}
              label="Privacy & Security"
              description="Manage your data"
              onClick={() => router.push('/settings/privacy')}
            />
          </div>
        </section>

        {/* Preferences */}
        <section className="p-4 pt-0">
          <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Preferences
          </h3>
          <div className="space-y-2">
            <ToggleItem
              icon={Moon}
              label="Dark Mode"
              description="Use dark theme"
              checked={darkMode}
              onChange={setDarkMode}
            />
            <ToggleItem
              icon={Bell}
              label="Notifications"
              description="Receive push notifications"
              checked={notifications}
              onChange={setNotifications}
            />
            <ToggleItem
              icon={Globe}
              label="Public Profile"
              description="Allow others to see your profile"
              checked={publicProfile}
              onChange={setPublicProfile}
            />
            <SettingItem
              icon={Palette}
              label="Appearance"
              description="Theme and display options"
              onClick={() => router.push('/settings/appearance')}
            />
          </div>
        </section>

        {/* Data */}
        <section className="p-4 pt-0">
          <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Data
          </h3>
          <div className="space-y-2">
            <SettingItem
              icon={Download}
              label="Export My Data"
              description="Download all your skins and data"
              onClick={() => {}}
            />
            <SettingItem
              icon={Eye}
              label="Download History"
              description="View your download history"
              onClick={() => router.push('/settings/history')}
            />
          </div>
        </section>

        {/* Danger Zone */}
        <section className="p-4 pt-0">
          <h3 className="mb-2 px-1 text-xs font-bold uppercase tracking-widest text-destructive">
            Danger Zone
          </h3>
          <div className="space-y-2">
            <SettingItem
              icon={LogOut}
              label="Log Out"
              onClick={handleLogout}
              trailing={null}
            />
            <SettingItem
              icon={Trash2}
              label="Delete Account"
              description="Permanently delete your account"
              onClick={handleDeleteAccount}
              destructive
              trailing={null}
            />
          </div>
        </section>

        {/* App Info */}
        <section className="p-4 pt-0 pb-8">
          <div className="rounded-xl bg-obsidian-card p-4 text-center">
            <p className="text-xs font-bold text-neon">SKIN EDITOR</p>
            <p className="mt-1 text-[10px] text-muted-foreground">Version 1.0.0</p>
            <p className="mt-2 text-[10px] text-muted-foreground">
              Made with care for the Minecraft community
            </p>
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
