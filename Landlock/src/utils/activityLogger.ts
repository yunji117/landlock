/**
 * 활동 로그 유틸리티
 * 
 * 사용자 활동을 Firestore에 기록
 */

import { collection, addDoc } from 'firebase/firestore'
import { db } from '../config/firebase'
import type { ActivityType } from '../types'

interface LogActivityParams {
  type: ActivityType
  userId: string
  userName: string
  userEmail?: string
  description: string
  metadata?: Record<string, any>
}

/**
 * 활동 로그 생성
 */
export async function logActivity({
  type,
  userId,
  userName,
  userEmail,
  description,
  metadata
}: LogActivityParams): Promise<void> {
  try {
    await addDoc(collection(db, 'activities'), {
      type,
      userId,
      userName,
      userEmail,
      description,
      timestamp: new Date().toISOString(),
      metadata: metadata || {}
    })
  } catch (error) {
    console.error('활동 로그 생성 오류:', error)
  }
}

/**
 * 상대 시간 표시 (한글)
 * 예: "방금 전", "5분 전", "2시간 전", "어제", "3일 전"
 */
export function getRelativeTime(timestamp: string): string {
  const now = new Date()
  const past = new Date(timestamp)
  const diffMs = now.getTime() - past.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)

  if (diffSec < 60) {
    return '방금 전'
  } else if (diffMin < 60) {
    return `${diffMin}분 전`
  } else if (diffHour < 24) {
    return `${diffHour}시간 전`
  } else if (diffDay === 1) {
    return '어제'
  } else if (diffDay < 7) {
    return `${diffDay}일 전`
  } else if (diffDay < 30) {
    return `${Math.floor(diffDay / 7)}주 전`
  } else {
    return `${Math.floor(diffDay / 30)}개월 전`
  }
}
