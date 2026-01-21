import { useState } from 'react'
import { X, CreditCard } from 'lucide-react'

interface PaymentModalProps {
  onClose: () => void
  onComplete: () => void
}

/**
 * 멤버십 결제 모달 컴포넌트
 * 
 * 현재 상태: Mock 결제 시스템 (setTimeout으로 결제 완료 시뮬레이션)
 * 
 * 향후 통합 가능한 결제 시스템:
 * 1. 토스페이먼츠 (Toss Payments) - 국내 간편결제
 * 2. 아임포트 (iamport) - 다양한 PG사 통합
 * 3. 나이스페이 (NICEPAY) - 정기결제 지원
 * 4. 페이팔 (PayPal) - 해외 결제 대응
 * 
 * 구현 시 필요한 추가 기능:
 * - 결제 수단 선택 (신용카드, 계좌이체, 간편결제 등)
 * - 결제 실패 처리 및 재시도
 * - 영수증/세금계산서 발급
 * - 결제 내역 조회
 * - 환불 처리
 * - 정기결제 관리 (자동결제, 해지)
 * - 쿠폰/할인 코드 적용
 */
export default function PaymentModal({ onClose, onComplete }: PaymentModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly')
  const [isProcessing, setIsProcessing] = useState(false)

  // 결제 처리 함수
  // TODO: 실제 결제 API 연동 시 여기에 구현
  // 예시: await fetch('/api/payment', { method: 'POST', body: { plan: selectedPlan } })
  const handlePayment = async () => {
    setIsProcessing(true)

    // Mock: 결제 처리 시뮬레이션 (1초 대기)
    setTimeout(() => {
      setIsProcessing(false)
      
      // 결제 성공 시 실행할 작업:
      // 1. 서버에 결제 정보 저장
      // 2. 사용자의 멤버십 상태 업데이트
      // 3. 결제 완료 이메일 발송
      // 4. 영수증 생성
      onComplete()
    }, 1000)
  }

  // 결제 취소 처리
  // 현재: 경고 메시지만 표시
  // TODO: 실제로는 모달을 닫지 않고 확인 메시지만 표시
  const handleCancel = () => {
    alert('결제해주세요.')
  }

  // 요금제 정보 (DB나 환경변수로 관리 권장)
  const plans = {
    monthly: {
      name: '월 결제',
      price: 10000,
      description: '',
    },
    yearly: {
      name: '연 결제',
      price: 100000,
      description: '1년 결제 시 2개월 무료',
      // 실제 가격: 10,000 * 10 = 100,000원 (2개월 할인)
    },
  }

  return (
    // 모달 오버레이: 뒷배경 어둡게 처리 및 블러 효과
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      {/* 모달 본체 */}
      <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
        {/* 헤더 영역 */}
        <div className="bg-[var(--navy-deep)] px-6 py-4 flex items-center justify-between">
          <h2 className="text-white font-bold text-lg flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            멤버십 결제
          </h2>
          <button 
            onClick={handleCancel} 
            className="text-white/80 hover:text-white transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 본문 영역 */}
        <div className="p-6">
          {/* 안내 문구 */}
          <div className="text-center mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              서비스 이용을 위해<br />결제가 필요합니다
            </h3>
            <p className="text-gray-500 text-sm">
              공유지분토지 중개 시스템의 모든 기능을<br />
              자유롭게 이용해보세요.
            </p>
          </div>

          {/* 요금제 선택 영역 */}
          <div className="space-y-3 mb-8">
            {/* 월 결제 옵션 */}
            <label 
              className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                selectedPlan === 'monthly' 
                  ? 'border-[var(--navy-deep)] bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <input 
                  type="radio" 
                  name="plan" 
                  checked={selectedPlan === 'monthly'}
                  onChange={() => setSelectedPlan('monthly')}
                  className="w-5 h-5 text-[var(--navy-deep)] cursor-pointer"
                />
                <span className="font-semibold text-gray-900">{plans.monthly.name}</span>
              </div>
              <span className="font-bold text-[var(--navy-deep)]">
                {plans.monthly.price.toLocaleString()}원
              </span>
            </label>

            {/* 연 결제 옵션 */}
            <label 
              className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${
                selectedPlan === 'yearly' 
                  ? 'border-[var(--navy-deep)] bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <input 
                  type="radio" 
                  name="plan" 
                  checked={selectedPlan === 'yearly'}
                  onChange={() => setSelectedPlan('yearly')}
                  className="w-5 h-5 text-[var(--navy-deep)] cursor-pointer"
                />
                <div className="flex flex-col text-left">
                  <span className="font-semibold text-gray-900">{plans.yearly.name}</span>
                  {plans.yearly.description && (
                    <span className="text-xs text-[var(--navy-light)] font-medium">
                      {plans.yearly.description}
                    </span>
                  )}
                </div>
              </div>
              <span className="font-bold text-[var(--navy-deep)]">
                {plans.yearly.price.toLocaleString()}원
              </span>
            </label>
          </div>

          {/* 액션 버튼 영역 */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCancel}
              disabled={isProcessing}
              className="px-4 py-3.5 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              취소
            </button>
            <button
              onClick={handlePayment}
              disabled={isProcessing}
              className="px-4 py-3.5 rounded-xl bg-[var(--navy-deep)] text-white font-semibold hover:bg-[var(--navy-light)] transition-colors shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? '처리중...' : '결제하기'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
