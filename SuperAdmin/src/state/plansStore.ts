import { useSyncExternalStore } from 'react'

export type DurationUnit = 'days' | 'weeks' | 'months' | 'years'

export interface StoredPlan {
  id: string
  name: string
  price: number
  tagline: string
  features: { label: string; included: boolean }[]
  subscribers: number
  popular?: boolean
  active?: boolean
  durationValue?: number
  durationUnit?: DurationUnit
}

const STORAGE_KEY = 'sa.plans.v1'

const DEFAULT_PLANS: StoredPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: 999,
    tagline: 'For new restaurants getting started',
    features: [
      { label: 'Up to 5 staff accounts', included: true },
      { label: 'Basic order management', included: true },
      { label: 'Email support', included: true },
      { label: 'Advanced analytics', included: false },
      { label: 'Multi-branch support', included: false },
    ],
    subscribers: 2,
    active: true,
    durationValue: 1,
    durationUnit: 'months',
  },
  {
    id: 'standard',
    name: 'Standard',
    price: 2999,
    tagline: 'Most popular for growing restaurants',
    popular: true,
    features: [
      { label: 'Up to 20 staff accounts', included: true },
      { label: 'Full order management', included: true },
      { label: 'Priority email & chat support', included: true },
      { label: 'Advanced analytics', included: true },
      { label: 'Multi-branch support', included: false },
    ],
    subscribers: 4,
    active: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 4999,
    tagline: 'For multi-branch restaurant groups',
    features: [
      { label: 'Unlimited staff accounts', included: true },
      { label: 'Full order management', included: true },
      { label: '24/7 priority support', included: true },
      { label: 'Advanced analytics', included: true },
      { label: 'Multi-branch support', included: true },
    ],
    subscribers: 4,
    active: true,
  },
]

function load(): StoredPlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PLANS
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length) return parsed
    return DEFAULT_PLANS
  } catch {
    return DEFAULT_PLANS
  }
}

let plans: StoredPlan[] = load()
const listeners = new Set<() => void>()

function emit() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(plans)) } catch { /* ignore */ }
  listeners.forEach((l) => l())
}

export const plansStore = {
  getSnapshot: () => plans,
  subscribe: (cb: () => void) => {
    listeners.add(cb)
    return () => { listeners.delete(cb) }
  },
  setPlans: (next: StoredPlan[]) => {
    plans = next
    emit()
  },
  upsert: (plan: StoredPlan) => {
    const idx = plans.findIndex((p) => p.id === plan.id)
    plans = idx >= 0
      ? plans.map((p) => (p.id === plan.id ? plan : p))
      : [...plans, plan]
    emit()
  },
  remove: (id: string) => {
    plans = plans.filter((p) => p.id !== id)
    emit()
  },
}

export function usePlans(): StoredPlan[] {
  return useSyncExternalStore(plansStore.subscribe, plansStore.getSnapshot, plansStore.getSnapshot)
}
