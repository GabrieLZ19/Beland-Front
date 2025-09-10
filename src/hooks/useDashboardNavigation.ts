"use client"
import { useRouter } from 'next/navigation'

export function useDashboardNavigation(){
  const router = useRouter()

  const handleMenuPress = ()=>{
    // abrir modal configuración o navegar
    console.log('Menu pressed')
  }

  const handleViewHistory = ()=>{
    router.push('/history')
  }

  const handleCoinsPress = ()=>{
    router.push('/wallet')
  }

  const handleRecyclingMapPress = ()=>{
    router.push('/community')
  }

  return { handleMenuPress, handleViewHistory, handleCoinsPress, handleRecyclingMapPress }
}
