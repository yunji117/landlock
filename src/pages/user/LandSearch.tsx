import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ArrowLeft } from 'lucide-react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../config/firebase'
import Header from '../../components/common/Header'
import LandDetailModal from '../../components/LandDetailModal'
import type { Land } from '../../types'

/**
 * 토지 검색 필터 인터페이스
 */
export interface SearchFilters {
  province: string
  city: string
  district: string
  address: string
}

/**
 * 토지 검색 페이지
 * 
 * Firebase Firestore에서 실시간 토지 데이터 검색
 */
export default function LandSearch() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState<SearchFilters>({
    province: '',
    city: '',
    district: '',
    address: '',
  })
  const [searchResults, setSearchResults] = useState<Land[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedLandId, setSelectedLandId] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // 대한민국 행정구역 목록
  const provinces = [
    '서울특별시',
    '경기도',
    '인천광역시',
    '강원도',
    '충청남도',
    '충청북도',
    '대전광역시',
    '세종특별자치시',
    '경상남도',
    '경상북도',
    '부산광역시',
    '대구광역시',
    '울산광역시',
    '전라남도',
    '전라북도',
    '광주광역시',
    '제주특별자치도',
  ]

  // 모든 필수 필드가 입력되었는지 확인 (시/군은 선택사항)
  const isFormValid =
    filters.province && filters.district && filters.address

  // 검색 실행 핸들러 - Firebase Firestore 연동
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid) return

    setLoading(true)
    
    try {
      // Firebase에서 도/광역시로 먼저 필터링
      const landsQuery = query(
        collection(db, 'lands'),
        where('province', '==', filters.province)
      )
      
      const snapshot = await getDocs(landsQuery)
      const allLands: Land[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Land))

      console.log('Firebase에서 가져온 토지:', allLands)

      // 클라이언트에서 나머지 조건 필터링
      const results = allLands.filter((land) => {
        const cityMatch = !filters.city || land.city?.includes(filters.city)
        const districtMatch = land.district?.includes(filters.district)
        // 공백 제거하고 비교 (사용자가 "산123-4" 또는 "산 123-4" 모두 검색 가능)
        const addressMatch = land.address
          ?.replace(/\s/g, '')
          .includes(filters.address.replace(/\s/g, ''))

        return cityMatch && districtMatch && addressMatch
      })

      setSearchResults(results)
      setHasSearched(true)
      console.log('필터링된 검색 결과:', results)
      
      if (results.length === 0) {
        alert('검색 결과가 없습니다.')
      }
    } catch (error) {
      console.error('검색 오류:', error)
      alert('검색 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="토지 검색" />

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* 뒤로가기 버튼 */}
        <button
          onClick={() => navigate('/user')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        {/* 검색 폼 카드 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-5">
            <Search className="w-6 h-6 text-[var(--navy-deep)]" />
            <h2 className="text-lg font-bold text-[var(--navy-deep)]">주소 검색</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 지역 정보 */}
            <div className="pb-2">
              <h3 className="text-base font-semibold text-[var(--navy-deep)] mb-3">
                검색 조건
              </h3>
              <div className="space-y-3">
                {/* 도/광역시 */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    도/광역시 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={filters.province}
                    onChange={(e) =>
                      setFilters({ ...filters, province: e.target.value })
                    }
                    className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                    disabled={loading}
                  >
                    <option value="">선택하세요</option>
                    {provinces.map((province) => (
                      <option key={province} value={province}>
                        {province}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 시/군 */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    시/군
                  </label>
                  <input
                    type="text"
                    value={filters.city}
                    onChange={(e) =>
                      setFilters({ ...filters, city: e.target.value })
                    }
                    placeholder="예: 화성시"
                    className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                    disabled={loading}
                  />
                </div>

                {/* 구/읍/면 */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    구/읍/면 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={filters.district}
                    onChange={(e) =>
                      setFilters({ ...filters, district: e.target.value })
                    }
                    placeholder="예: 봉담읍"
                    className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                    disabled={loading}
                  />
                </div>

                {/* 상세 주소 */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    상세 주소 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={filters.address}
                    onChange={(e) =>
                      setFilters({ ...filters, address: e.target.value })
                    }
                    placeholder="예: 와우리 산 123-4"
                    className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* 검색 버튼 */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={!isFormValid || loading}
                className={`w-full text-white py-4 rounded-lg font-semibold text-base transition-colors flex items-center justify-center gap-2 ${
                  isFormValid && !loading
                    ? 'bg-[var(--navy-deep)] hover:bg-[var(--navy-light)]'
                    : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                <Search className="w-5 h-5" />
                {loading ? '검색 중...' : '검색하기'}
              </button>
            </div>
          </form>
        </div>

        {/* 검색 안내 */}
        <div className="mt-5 bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
          <h4 className="font-semibold text-[var(--navy-deep)] mb-2 text-base">
            검색 안내
          </h4>
          <ul className="text-gray-700 text-sm space-y-1 list-disc list-inside">
            <li>정확한 토지 검색을 위해 필수 정보를 입력해주세요.</li>
            <li>시/군은 선택사항입니다.</li>
            <li>관리자가 등록한 토지만 검색 가능합니다.</li>
          </ul>
        </div>

        {/* 검색 결과 */}
        {hasSearched && (
          <div className="mt-6">
            <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4">
              검색 결과 ({searchResults.length}건)
            </h3>

            {searchResults.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
                <p className="text-gray-500">검색 결과가 없습니다.</p>
                <p className="text-sm text-gray-400 mt-2">
                  다른 검색 조건으로 다시 시도해보세요.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {searchResults.map((land) => (
                  <div
                    key={land.id}
                    className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('토지 클릭됨:', land.id);
                      setSelectedLandId(land.id);
                      setIsModalOpen(true);
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-bold text-[var(--navy-deep)] text-base mb-1">
                          {land.province} {land.city} {land.district} {land.address}
                        </h4>
                      </div>
                      <span
                        className={`ml-3 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                          land.status === 'available'
                            ? 'bg-green-100 text-green-700'
                            : land.status === 'in_transaction'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {land.status === 'available'
                          ? '판매가능'
                          : land.status === 'in_transaction'
                          ? '거래중'
                          : '판매완료'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">판매가</p>
                        <p className="font-bold text-[var(--navy-deep)]">
                          {land.salePrice.toLocaleString()}원
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">면적</p>
                        <p className="font-bold text-[var(--navy-deep)]">
                          {land.area.toLocaleString()}㎡
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-xs text-gray-500 mb-1">공유자</p>
                        <p className="font-bold text-[var(--navy-deep)]">
                          {land.sharedOwners}명
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* 토지 상세 모달 */}
      {selectedLandId && (
        <LandDetailModal
          landId={selectedLandId}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedLandId(null);
          }}
        />
      )}
    </div>
  )
}
