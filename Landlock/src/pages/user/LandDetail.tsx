import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Users, DollarSign, Clock, FileText, MessageSquare } from 'lucide-react'
import Header from '../../components/common/Header'
import { mockLands } from '../../data/mockData'

/**
 * 토지 상세 정보 페이지
 * 
 * 현재: mockData에서 토지 정보 조회
 * 
 * 향후 추가 기능:
 * - 토지 이미지 갤러리
 * - 지도 위치 표시 (카카오맵, 네이버맵 등)
 * - 주변 시세 정보
 * - 관심 토지 등록/찜하기
 * - 공유하기 기능
 * - 문의하기 버튼
 * - 유사 토지 추천
 */
export default function LandDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const land = mockLands.find((l) => l.id === id)

  // 가격 포맷팅 함수 (억/만원 단위)
  const formatPrice = (price: number) => {
    const billion = Math.floor(price / 100000000)
    const million = Math.floor((price % 100000000) / 10000)

    if (billion > 0 && million > 0) {
      return `${billion}억 ${million}만원`
    } else if (billion > 0) {
      return `${billion}억원`
    } else {
      return `${million}만원`
    }
  }

  // 상태 라벨 및 색상
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return { label: '거래 가능', color: 'bg-green-100 text-green-800' }
      case 'in_transaction':
        return { label: '거래중', color: 'bg-yellow-100 text-yellow-800' }
      case 'sold':
        return { label: '거래 완료', color: 'bg-gray-100 text-gray-800' }
      default:
        return { label: '미확인', color: 'bg-gray-100 text-gray-800' }
    }
  }

  if (!land) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="토지 상세 정보" />
        <main className="max-w-4xl mx-auto px-4 py-6">
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-500">토지 정보를 찾을 수 없습니다.</p>
            <button
              onClick={() => navigate('/lands/search')}
              className="mt-4 text-[var(--navy-deep)] hover:text-[var(--navy-light)] font-semibold"
            >
              검색으로 돌아가기
            </button>
          </div>
        </main>
      </div>
    )
  }

  const statusInfo = getStatusLabel(land.status)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="토지 상세 정보" />

      <main className="max-w-4xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header Section */}
          <div className="p-6 border-b border-gray-200 bg-gray-50">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h2 className="text-xl font-bold text-[var(--navy-deep)] flex items-start gap-2">
                  <MapPin className="w-6 h-6 flex-shrink-0 mt-0.5" />
                  <span>
                    {land.province} {land.city} {land.district} {land.address}
                  </span>
                </h2>
                <p className="text-gray-600 mt-2 pl-8">등록일: 2026.01.08</p>
              </div>
              <span
                className={`${statusInfo.color} px-4 py-2 rounded-full font-bold text-sm whitespace-nowrap`}
              >
                {statusInfo.label}
              </span>
            </div>
          </div>

          <div className="p-6">
            {/* Key Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <Users className="w-5 h-5" />
                  <span className="font-semibold">공유자 수</span>
                </div>
                <p className="text-2xl font-bold text-[var(--navy-deep)]">
                  {land.sharedOwners}명
                </p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-2 text-gray-600 mb-2">
                  <FileText className="w-5 h-5" />
                  <span className="font-semibold">면적</span>
                </div>
                <p className="text-2xl font-bold text-[var(--navy-deep)]">
                  {land.area.toLocaleString()}㎡
                  <span className="text-base font-normal text-gray-500 ml-2">
                    ({(land.area / 3.3058).toFixed(1)}평)
                  </span>
                </p>
              </div>
            </div>

            {/* Price Info */}
            <div className="bg-blue-50 rounded-xl p-6 mb-8">
              <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                가격 정보
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-600 text-sm mb-1">매입 가격</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatPrice(land.purchasePrice)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">판매 가격</p>
                  <p className="text-xl font-bold text-[var(--navy-deep)]">
                    {formatPrice(land.salePrice)}
                  </p>
                </div>
              </div>
            </div>

            {/* Memo */}
            {land.memos && land.memos.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  메모 ({land.memos.length})
                </h3>
                <div className="space-y-3">
                  {land.memos.map((memo) => (
                    <div
                      key={memo.id}
                      className="bg-yellow-50 border border-yellow-200 rounded-xl p-4"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="font-semibold text-gray-900">
                            {memo.userName}
                          </span>
                          {memo.userCompany && (
                            <span className="text-sm text-gray-600 ml-2">
                              · {memo.userCompany}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">
                          {memo.createdAt}
                        </span>
                      </div>
                      <p className="text-gray-700">{memo.content}</p>
                    </div>
                  ))}
                </div>
                {/* TODO: 메모 작성 폼 추가 */}
                <div className="mt-3 p-4 bg-white border-2 border-dashed border-gray-300 rounded-xl text-center text-sm text-gray-500">
                  메모 작성 기능은 백엔드 연동 후 추가 예정입니다.
                </div>
              </div>
            )}

            {/* Transaction Info (거래중일 때만) */}
            {land.status === 'in_transaction' && land.transactionInfo && (
              <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-5 mb-8">
                <h3 className="text-base font-bold text-[var(--navy-deep)] mb-3">
                  거래 진행 정보
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">중개사무소:</span>
                    <span className="ml-2 font-semibold">
                      {land.transactionInfo.businessName}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">매수인:</span>
                    <span className="ml-2 font-semibold">
                      {land.transactionInfo.buyerName}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">연락처:</span>
                    <span className="ml-2 font-semibold">
                      {land.transactionInfo.buyerPhone}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">합의 가격:</span>
                    <span className="ml-2 font-bold text-[var(--navy-deep)]">
                      {formatPrice(land.transactionInfo.agreedPrice)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Transaction Records (공인중개사들이 작성한 거래 이력) */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4 flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                거래 이력 (공인중개사 제보)
              </h3>
              <div className="border-t border-gray-200">
                {land.transactionRecords && land.transactionRecords.length > 0 ? (
                  <div className="space-y-3 pt-4">
                    {land.transactionRecords.map((record) => (
                      <div
                        key={record.id}
                        className="bg-white border border-gray-200 rounded-xl p-4"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="font-semibold text-gray-900">
                              {record.userName}
                            </span>
                            {record.userCompany && (
                              <span className="text-sm text-gray-600 ml-2">
                                · {record.userCompany}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            {record.createdAt}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div>
                            <span className="text-sm text-gray-600">거래일:</span>
                            <span className="ml-2 font-semibold">
                              {record.transactionDate}
                            </span>
                          </div>
                          <div>
                            <span className="text-sm text-gray-600">금액:</span>
                            <span className="ml-2 font-bold text-[var(--navy-deep)]">
                              {formatPrice(record.price)}
                            </span>
                          </div>
                        </div>
                        {record.note && (
                          <p className="text-sm text-gray-600 mt-2">
                            {record.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-500">
                    등록된 거래 이력이 없습니다.
                  </div>
                )}
              </div>
              {/* TODO: 거래 이력 작성 폼 추가 */}
              <div className="mt-3 p-4 bg-white border-2 border-dashed border-gray-300 rounded-xl text-center text-sm text-gray-500">
                거래 이력 작성 기능은 백엔드 연동 후 추가 예정입니다.
              </div>
            </div>

            {/* Transaction History (시스템 거래 이력) */}
            <div>
              <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                시스템 거래 이력
              </h3>
              <div className="border-t border-gray-200">
                {land.history && land.history.length > 0 ? (
                  <ul className="divide-y divide-gray-200">
                    {land.history.map((history) => (
                      <li
                        key={history.id}
                        className="py-4 flex items-center justify-between"
                      >
                        <span className="text-gray-900 font-medium">
                          {history.date.split('-')[0]}년{' '}
                          {history.type === 'sold' ? '거래완료' : '거래취소'}
                        </span>
                        <span className="text-gray-600">
                          {formatPrice(history.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="py-8 text-center text-gray-500">
                    시스템 거래 이력이 없습니다.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
