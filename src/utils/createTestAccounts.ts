/**
 * Firebase 테스트 계정 생성 스크립트
 * 
 * 사용 방법:
 * 1. 이 파일을 브라우저 콘솔에 복사해서 실행
 * 2. 또는 별도 HTML 파일로 만들어서 실행
 */

import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../config/firebase'

// 테스트 계정 생성 함수
export async function createTestAccounts() {
  const testAccounts = [
    {
      email: 'admin@test.com',
      password: 'admin123456',
      role: 'admin',
      name: '관리자',
      brokerNumber: '99999-2024-99999',
      status: 'approved'
    },
    {
      email: 'user@test.com',
      password: 'user123456',
      role: 'user',
      name: '테스트유저',
      brokerNumber: '12345-2024-00001',
      status: 'approved'
    },
    {
      email: 'user2@test.com',
      password: 'user123456',
      role: 'user',
      name: '김중개',
      brokerNumber: '12345-2024-00002',
      status: 'pending' // 승인 대기 상태
    }
  ]

  console.log('테스트 계정 생성 시작...')

  for (const account of testAccounts) {
    try {
      // Firebase Authentication에 사용자 생성
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        account.email,
        account.password
      )
      
      const user = userCredential.user
      console.log(`✅ Auth 사용자 생성 성공: ${account.email} (${user.uid})`)

      // Firestore에 사용자 정보 저장
      await setDoc(doc(db, 'users', user.uid), {
        email: account.email,
        role: account.role,
        name: account.name,
        brokerNumber: account.brokerNumber,
        status: account.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      console.log(`✅ Firestore 문서 생성 성공: ${account.email}`)
      console.log(`   - Role: ${account.role}`)
      console.log(`   - Status: ${account.status}`)
      console.log('')

      // 로그아웃 (다음 계정 생성을 위해)
      await auth.signOut()
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        console.log(`⚠️  이미 존재하는 계정: ${account.email}`)
      } else {
        console.error(`❌ 계정 생성 실패: ${account.email}`, error)
      }
    }
  }

  console.log('\n=== 테스트 계정 정보 ===')
  console.log('관리자 계정:')
  console.log('  Email: admin@test.com')
  console.log('  Password: admin123456')
  console.log('')
  console.log('일반 사용자 계정 (승인됨):')
  console.log('  Email: user@test.com')
  console.log('  Password: user123456')
  console.log('')
  console.log('일반 사용자 계정 (승인 대기):')
  console.log('  Email: user2@test.com')
  console.log('  Password: user123456')
}

// 사용 예시:
// import { createTestAccounts } from './createTestAccounts'
// createTestAccounts()
