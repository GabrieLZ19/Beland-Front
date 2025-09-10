"use client"
import { useUserBalance } from './useUserBalance'

export function useDashboardData(){
  const { balance } = useUserBalance()

  const userStats = {
    userName: 'Usuario',
    coinsAmount: balance,
    bottlesRecycled: 0,
  }

  const activities: string[] = []

  return { userStats, activities }
}
