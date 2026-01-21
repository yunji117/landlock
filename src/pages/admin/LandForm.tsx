import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { db } from '../../config/firebase'
import Header from '../../components/common/Header'

/**
 * 관리자 토지 등록/수정 페이지
 * 
 * Firebase Firestore에 토지 데이터 저장/수정
 * - 신규 등록: /admin/lands/new
 * - 수정: /admin/lands/edit/:id
 */
export default function AdminLandForm() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = id !== 'new' && !!id

  const [loading, setLoading] = useState(false)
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

  // 수정 모드일 때 기존 데이터 가져오기
  useEffect(() => {
    if (isEdit) {
      const fetchLand = async () => {
        try {
          const landDoc = await getDoc(doc(db, 'lands', id))
          if (landDoc.exists()) {
            const data = landDoc.data()
            setFormData({
              province: data.province || '',
              city: data.city || '',
              district: data.district || '',
              address: data.address || '',
              sharedOwners: data.sharedOwners?.toString() || '',
              area: data.area?.toString() || '',
              purchasePrice: data.purchasePrice?.toString() || '',
              salePrice: data.salePrice?.toString() || '',
              status: data.status || 'available'
            })
          }
        } catch (error) {
          console.error('토지 조회 오류:', error)
          alert('토지 정보를 불러오는데 실패했습니다.')
        }
      }
      fetchLand()
    }
  }, [id, isEdit])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.province || !formData.city || !formData.district || !formData.address) {
      alert('지역 정보를 모두 입력해주세요.')
      return
    }
    
    if (!formData.sharedOwners || !formData.area || !formData.purchasePrice || !formData.salePrice) {
      alert('토지 정보를 모두 입력해주세요.')
      return
    }

    setLoading(true)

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
        memos: [],
        transactionRecords: [],
        history: [],
        updatedAt: new Date().toISOString()
      }

      if (isEdit) {
        // 수정
        await updateDoc(doc(db, 'lands', id), landData)
        alert('토지 정보가 수정되었습니다.')
      } else {
        // 신규 등록
        const newDocRef = doc(db, 'lands', `land_${Date.now()}`)
        await setDoc(newDocRef, {
          ...landData,
          createdAt: new Date().toISOString()
        })
        alert('새 토지가 등록되었습니다.')
      }
      
      navigate('/admin/lands')
    } catch (error) {
      console.error('저장 오류:', error)
      alert('저장에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title={isEdit ? '토지 정보 수정' : '토지 등록'} />
      
      <main className="max-w-4xl mx-auto px-4 md:px-6 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/admin/lands')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          목록으로
        </button>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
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
                    disabled={loading}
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
                    disabled={loading}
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
                  disabled={loading}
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
                    disabled={loading}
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
                    disabled={loading}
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
                    disabled={loading}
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
                    disabled={loading}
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
                  disabled={loading}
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
                onClick={() => navigate('/admin/lands')}
                className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                disabled={loading}
              >
                취소
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-[var(--navy-deep)] text-white py-4 rounded-lg font-semibold hover:bg-[var(--navy-light)] transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5" />
                {loading ? '처리 중...' : (isEdit ? '수정하기' : '등록하기')}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
