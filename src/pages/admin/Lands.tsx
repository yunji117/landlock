import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Edit, Trash2, Search, ArrowLeft, X, Save } from 'lucide-react'
import { collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore'
import { db } from '../../config/firebase'
import Header from '../../components/common/Header'
import type { Land } from '../../types'

/**
 * 관리자 토지 데이터 관리 페이지
 * 
 * Firebase Firestore에서 토지 데이터를 조회하여 표시
 * - 토지 검색 (지역, 주소)
 * - 토지 목록 표시
 * - 토지 등록/수정/삭제
 * - 상태 변경 (거래가능/거래중/거래완료)
 */
export default function AdminLands() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [lands, setLands] = useState<Land[]>([])
  const [loading, setLoading] = useState(true)
  const [editingLand, setEditingLand] = useState<Land | null>(null)
  const [formData, setFormData] = useState({
    province: '',
    city: '',
    district: '',
    address: '',
    sharedOwners: '',
    area: '',
    purchasePrice: '',
    salePrice: '',
    status: 'available' as 'available' | 'in_transaction' | 'sold'
  })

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
    '제주특별자치도'
  ]

  // Firebase에서 토지 데이터 가져오기
  useEffect(() => {
    const fetchLands = async () => {
      try {
        const landsSnapshot = await getDocs(collection(db, 'lands'))
        const landsData: Land[] = landsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Land))
        setLands(landsData)
      } catch (error) {
        console.error('토지 조회 오류:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLands()
  }, [])

  // 검색 필터
  const filteredLands = lands.filter(land => 
    land.province?.includes(searchTerm) ||
    land.city?.includes(searchTerm) ||
    land.district?.includes(searchTerm) ||
    land.address?.includes(searchTerm)
  )

  // 가격 포맷팅
  const formatPrice = (price: number) => {
    const billion = Math.floor(price / 100000000)
    const million = Math.floor((price % 100000000) / 10000)
    
    if (billion > 0 && million > 0) {
      return `${billion}억 ${million}만`
    } else if (billion > 0) {
      return `${billion}억`
    } else {
      return `${million}만`
    }
  }

  // 상태 뱃지
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">거래가능</span>
      case 'in_transaction':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">거래중</span>
      case 'sold':
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-semibold">거래완료</span>
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">미확인</span>
    }
  }

  // 상태 변경
  const handleStatusChange = async (landId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'lands', landId), {
        status: newStatus
      })
      
      // 로컬 상태 업데이트
      setLands(lands.map(land => 
        land.id === landId ? { ...land, status: newStatus as Land['status'] } : land
      ))
      
      alert('상태가 변경되었습니다.')
    } catch (error) {
      console.error('상태 변경 오류:', error)
      alert('상태 변경에 실패했습니다.')
    }
  }

  // 토지 삭제
  const handleDelete = async (landId: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return

    try {
      await deleteDoc(doc(db, 'lands', landId))
      setLands(lands.filter(land => land.id !== landId))
      alert('토지 데이터가 삭제되었습니다.')
    } catch (error) {
      console.error('삭제 오류:', error)
      alert('삭제에 실패했습니다.')
    }
  }

  // 수정 모달 열기
  const openEditModal = (land: Land) => {
    setEditingLand(land)
    setFormData({
      province: land.province || '',
      city: land.city || '',
      district: land.district || '',
      address: land.address || '',
      sharedOwners: land.sharedOwners?.toString() || '',
      area: land.area?.toString() || '',
      purchasePrice: land.purchasePrice?.toString() || '',
      salePrice: land.salePrice?.toString() || '',
      status: land.status || 'available'
    })
  }

  // 변경사항 확인
  const hasChanges = () => {
    if (!editingLand) return false
    
    return (
      formData.province !== (editingLand.province || '') ||
      formData.city !== (editingLand.city || '') ||
      formData.district !== (editingLand.district || '') ||
      formData.address !== (editingLand.address || '') ||
      formData.sharedOwners !== (editingLand.sharedOwners?.toString() || '') ||
      formData.area !== (editingLand.area?.toString() || '') ||
      formData.purchasePrice !== (editingLand.purchasePrice?.toString() || '') ||
      formData.salePrice !== (editingLand.salePrice?.toString() || '') ||
      formData.status !== (editingLand.status || 'available')
    )
  }

  // 모달 닫기 (변경사항 체크)
  const closeEditModal = () => {
    if (hasChanges()) {
      alert('수정된 사항이 있습니다. 수정 완료 버튼을 눌러주세요.')
      return
    }
    setEditingLand(null)
  }

  // 수정 저장
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingLand) return

    // Validation
    if (!formData.province || !formData.city || !formData.district || !formData.address) {
      alert('지역 정보를 모두 입력해주세요.')
      return
    }
    
    if (!formData.sharedOwners || !formData.area || !formData.purchasePrice || !formData.salePrice) {
      alert('토지 정보를 모두 입력해주세요.')
      return
    }

    try {
      const landData = {
        province: formData.province,
        city: formData.city,
        district: formData.district,
        address: formData.address,
        sharedOwners: parseInt(formData.sharedOwners),
        area: parseFloat(formData.area),
        purchasePrice: parseInt(formData.purchasePrice),
        salePrice: parseInt(formData.salePrice),
        status: formData.status,
        updatedAt: new Date().toISOString()
      }

      await updateDoc(doc(db, 'lands', editingLand.id), landData)
      
      // 로컬 상태 업데이트
      setLands(lands.map(land => 
        land.id === editingLand.id ? { ...land, ...landData } : land
      ))
      
      alert('토지 정보가 수정되었습니다.')
      setEditingLand(null)
    } catch (error) {
      console.error('수정 오류:', error)
      alert('수정에 실패했습니다.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="토지 데이터 관리" />
      
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        {/* Header Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            {/* Search */}
            <div className="flex-1 w-full md:w-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="지역, 주소로 검색"
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                />
              </div>
            </div>

            {/* Add Button */}
            <button
              onClick={() => navigate('/admin/lands/new')}
              className="bg-[var(--navy-deep)] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[var(--navy-light)] transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              토지 등록
            </button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-gray-700 text-base">
            총 <span className="font-bold text-[var(--navy-deep)]">{filteredLands.length}</span>건
          </p>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">로딩 중...</p>
            </div>
          ) : (
            <>
              {/* 데스크톱 테이블 뷰 */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">지역</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">주소</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">공유자</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">면적</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">판매가격</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">상태</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredLands.map((land) => (
                      <tr key={land.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-[var(--navy-deep)]">
                            {land.province}
                          </div>
                          <div className="text-sm text-gray-600">
                            {land.city}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {land.district} {land.address}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {land.sharedOwners}명
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {land.area.toLocaleString()}m²
                            <span className="text-gray-500 ml-1 text-xs">
                              ({(land.area / 3.3058).toFixed(1)}평)
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-[var(--navy-deep)]">
                            {formatPrice(land.salePrice)}원
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={land.status}
                            onChange={(e) => handleStatusChange(land.id, e.target.value)}
                            className="text-xs border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:border-[var(--navy-deep)]"
                          >
                            <option value="available">거래가능</option>
                            <option value="in_transaction">거래중</option>
                            <option value="sold">거래완료</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(land)}
                              className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                              title="수정"
                            >
                              <Edit className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              onClick={() => handleDelete(land.id)}
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                              title="삭제"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 모바일 카드 뷰 */}
              <div className="lg:hidden divide-y divide-gray-200">
                {filteredLands.map((land) => (
                  <div key={land.id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="text-sm font-bold text-[var(--navy-deep)] mb-1">
                          {land.province} {land.city}
                        </div>
                        <div className="text-sm text-gray-900 mb-2">
                          {land.district} {land.address}
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-gray-600 mb-2">
                          <span>공유자: {land.sharedOwners}명</span>
                          <span>•</span>
                          <span>{land.area.toLocaleString()}m² ({(land.area / 3.3058).toFixed(1)}평)</span>
                        </div>
                        <div className="text-sm font-bold text-[var(--navy-deep)] mb-2">
                          {formatPrice(land.salePrice)}원
                        </div>
                        <div className="mb-3">
                          {getStatusBadge(land.status)}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(land)}
                        className="flex-1 py-2 px-4 bg-blue-50 text-blue-600 rounded-lg font-semibold hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        수정
                      </button>
                      <button
                        onClick={() => handleDelete(land.id)}
                        className="flex-1 py-2 px-4 bg-red-50 text-red-600 rounded-lg font-semibold hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {filteredLands.length === 0 && (
                <div className="p-12 text-center text-gray-500">
                  검색 결과가 없습니다
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* 수정 모달 */}
      {editingLand && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto"
          onClick={closeEditModal}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-4xl w-full my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-[var(--navy-deep)]">토지 정보 수정</h2>
                <button
                  onClick={closeEditModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleUpdate} className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
                {/* Location Info */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4">
                    지역 정보
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        도/광역시 <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.province}
                        onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                        required
                      >
                        <option value="">선택하세요</option>
                        {provinces.map((province) => (
                          <option key={province} value={province}>
                            {province}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        시/군 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="예: 화성시"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        구/읍/면 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        placeholder="예: 봉담읍"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                        required
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      상세 주소 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="예: 와우리 산 123-4"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                      required
                    />
                  </div>
                </div>

                {/* Land Info */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4">
                    토지 정보
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        공유자 수 <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.sharedOwners}
                        onChange={(e) => setFormData({ ...formData, sharedOwners: e.target.value })}
                        placeholder="예: 8"
                        min="1"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        면적 (m²) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.area}
                        onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                        placeholder="예: 3250"
                        min="1"
                        step="0.01"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                        required
                      />
                      {formData.area && (
                        <p className="text-sm text-gray-600 mt-2">
                          ≈ {(parseFloat(formData.area) / 3.3058).toFixed(2)}평
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Price Info */}
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4">
                    가격 정보
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        매입 가격 (원) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.purchasePrice}
                        onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                        placeholder="예: 450000000"
                        min="0"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        판매 가격 (원) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.salePrice}
                        onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                        placeholder="예: 580000000"
                        min="0"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div className="pb-2">
                  <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-4">
                    상태 설정
                  </h3>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      판매 상태
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                    >
                      <option value="available">거래가능</option>
                      <option value="in_transaction">거래중</option>
                      <option value="sold">거래완료</option>
                    </select>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[var(--navy-deep)] text-white py-4 rounded-lg font-semibold hover:bg-[var(--navy-light)] transition-colors flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    수정 완료
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
