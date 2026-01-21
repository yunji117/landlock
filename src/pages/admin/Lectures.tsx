import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Video, Trash2, Edit, X, Save } from 'lucide-react'
import { collection, getDocs, doc, deleteDoc, updateDoc, addDoc } from 'firebase/firestore'
import { db } from '../../config/firebase'
import Header from '../../components/common/Header'
import type { Lecture } from '../../types'

/**
 * 유튜브 URL을 임베드 형식으로 변환
 * 예: https://www.youtube.com/watch?v=VIDEO_ID -> https://www.youtube.com/embed/VIDEO_ID
 * 예: https://youtu.be/VIDEO_ID -> https://www.youtube.com/embed/VIDEO_ID
 */
const convertToEmbedUrl = (url: string): string => {
  if (!url) return ''
  
  // 이미 embed 형식이면 그대로 반환
  if (url.includes('youtube.com/embed/')) {
    return url
  }
  
  // 일반 유튜브 링크에서 비디오 ID 추출
  let videoId = ''
  
  // www.youtube.com/watch?v=VIDEO_ID 형식
  if (url.includes('youtube.com/watch?v=')) {
    const urlParams = new URLSearchParams(url.split('?')[1])
    videoId = urlParams.get('v') || ''
  }
  // youtu.be/VIDEO_ID 형식
  else if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0] || ''
  }
  
  return videoId ? `https://www.youtube.com/embed/${videoId}` : url
}

/**
 * 유튜브 비디오 ID로부터 썸네일 URL 생성
 */
const getYoutubeThumbnail = (url: string): string => {
  if (!url) return ''
  
  let videoId = ''
  
  // 비디오 ID 추출
  if (url.includes('youtube.com/watch?v=')) {
    const urlParams = new URLSearchParams(url.split('?')[1])
    videoId = urlParams.get('v') || ''
  } else if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0] || ''
  } else if (url.includes('youtube.com/embed/')) {
    videoId = url.split('embed/')[1]?.split('?')[0] || ''
  }
  
  // 고화질 썸네일 반환 (maxresdefault)
  return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : ''
}

/**
 * 관리자 강의 관리 페이지
 * 
 * Firebase Firestore에서 강의 데이터를 조회하여 표시
 * - 강의 목록 표시
 * - 강의 등록/수정/삭제
 */
export default function AdminLectures() {
  const navigate = useNavigate()
  const [lectures, setLectures] = useState<Lecture[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showPreviewModal, setShowPreviewModal] = useState(false)
  const [previewLecture, setPreviewLecture] = useState<Lecture | null>(null)
  const [editingLecture, setEditingLecture] = useState<Lecture | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    generation: '',
    duration: '',
    description: '',
    videoUrl: '',
    thumbnailUrl: ''
  })
  const [originalFormData, setOriginalFormData] = useState({
    title: '',
    generation: '',
    duration: '',
    description: '',
    videoUrl: '',
    thumbnailUrl: ''
  })

  // Firebase에서 강의 데이터 가져오기
  useEffect(() => {
    const fetchLectures = async () => {
      try {
        const lecturesSnapshot = await getDocs(collection(db, 'lectures'))
        const lecturesData: Lecture[] = lecturesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Lecture))
        // 기수 순으로 정렬
        lecturesData.sort((a, b) => a.generation - b.generation)
        setLectures(lecturesData)
      } catch (error) {
        console.error('강의 조회 오류:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLectures()
  }, [])

  // 강의 삭제
  const handleDelete = async (lectureId: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return

    try {
      await deleteDoc(doc(db, 'lectures', lectureId))
      setLectures(lectures.filter(lecture => lecture.id !== lectureId))
      alert('강의가 삭제되었습니다.')
    } catch (error) {
      console.error('삭제 오류:', error)
      alert('삭제에 실패했습니다.')
    }
  }

  // 모달 열기 (신규 등록)
  const openAddModal = () => {
    setEditingLecture(null)
    setFormData({
      title: '',
      generation: '',
      duration: '',
      description: '',
      videoUrl: '',
      thumbnailUrl: ''
    })
    setShowModal(true)
  }

  // 모달 열기 (수정)
  const openEditModal = (lecture: Lecture) => {
    setEditingLecture(lecture)
    const initialData = {
      title: lecture.title || '',
      generation: lecture.generation?.toString() || '',
      duration: lecture.duration || '',
      description: lecture.description || '',
      videoUrl: lecture.videoUrl || '',
      thumbnailUrl: lecture.thumbnailUrl || ''
    }
    setFormData(initialData)
    setOriginalFormData(initialData)
    setShowModal(true)
  }

  // 미리보기 모달 열기
  const openPreviewModal = (lecture: Lecture) => {
    setPreviewLecture(lecture)
    setShowPreviewModal(true)
  }

  // 변경 사항 확인
  const hasChanges = (): boolean => {
    if (!editingLecture) return false
    
    return (
      formData.title !== originalFormData.title ||
      formData.generation !== originalFormData.generation ||
      formData.duration !== originalFormData.duration ||
      formData.description !== originalFormData.description ||
      formData.videoUrl !== originalFormData.videoUrl ||
      formData.thumbnailUrl !== originalFormData.thumbnailUrl
    )
  }

  // 모달 닫기 (변경 사항 확인)
  const closeEditModal = () => {
    if (editingLecture && hasChanges()) {
      alert('수정 사항이 있습니다. 수정 완료 버튼을 눌러주세요!!')
      return
    }
    setShowModal(false)
  }

  // 저장 (등록 or 수정)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.generation || !formData.duration) {
      alert('필수 항목을 모두 입력해주세요.')
      return
    }

    try {
      // 유튜브 썸네일 자동 생성 (썸네일 URL이 없고 비디오 URL이 있을 때)
      const autoThumbnail = formData.videoUrl && !formData.thumbnailUrl 
        ? getYoutubeThumbnail(formData.videoUrl)
        : formData.thumbnailUrl

      const lectureData = {
        title: formData.title,
        generation: parseInt(formData.generation),
        duration: formData.duration,
        description: formData.description,
        videoUrl: formData.videoUrl,
        thumbnailUrl: autoThumbnail,
        updatedAt: new Date().toISOString()
      }

      if (editingLecture) {
        // 수정
        await updateDoc(doc(db, 'lectures', editingLecture.id), lectureData)
        setLectures(lectures.map(lecture => 
          lecture.id === editingLecture.id ? { ...lecture, ...lectureData } : lecture
        ))
        alert('강의가 수정되었습니다.')
      } else {
        // 신규 등록
        const docRef = await addDoc(collection(db, 'lectures'), {
          ...lectureData,
          createdAt: new Date().toISOString()
        })
        setLectures([...lectures, { id: docRef.id, ...lectureData } as Lecture].sort((a, b) => a.generation - b.generation))
        alert('강의가 등록되었습니다.')
      }

      setShowModal(false)
    } catch (error) {
      console.error('저장 오류:', error)
      alert('저장에 실패했습니다.')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="강의 관리" />
      
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        <div className="flex justify-end mb-6">
          <button 
            onClick={openAddModal}
            className="bg-[var(--navy-deep)] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[var(--navy-light)] transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            강의 등록
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">로딩 중...</p>
            </div>
          ) : (
            <>
              {/* 데스크톱 테이블 뷰 */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">기수</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">제목</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">재생시간</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {lectures.map((lecture) => (
                      <tr key={lecture.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-900 font-medium">{lecture.generation}기</td>
                        <td 
                          className="px-6 py-4 cursor-pointer"
                          onClick={() => openPreviewModal(lecture)}
                        >
                          <div className="flex items-center gap-3 hover:text-[var(--navy-deep)] transition-colors">
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                              <Video className="w-4 h-4 text-gray-500" />
                            </div>
                            <span className="text-gray-900 font-medium">{lecture.title}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{lecture.duration}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => openEditModal(lecture)}
                              className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(lecture.id)}
                              className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 모바일 카드 뷰 */}
              <div className="md:hidden divide-y divide-gray-200">
                {lectures.map((lecture) => (
                  <div key={lecture.id} className="p-4">
                    <div 
                      className="flex items-start gap-3 mb-3 cursor-pointer"
                      onClick={() => openPreviewModal(lecture)}
                    >
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Video className="w-5 h-5 text-gray-500" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-[var(--navy-deep)] mb-1">
                          {lecture.generation}기
                        </div>
                        <h3 className="font-medium text-gray-900 mb-1 hover:text-[var(--navy-deep)] transition-colors">
                          {lecture.title}
                        </h3>
                        <p className="text-sm text-gray-600">{lecture.duration}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(lecture)}
                        className="flex-1 py-2 px-4 bg-blue-50 text-blue-600 rounded-lg font-semibold hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        수정
                      </button>
                      <button
                        onClick={() => handleDelete(lecture.id)}
                        className="flex-1 py-2 px-4 bg-red-50 text-red-600 rounded-lg font-semibold hover:bg-red-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {lectures.length === 0 && (
                <div className="p-12 text-center text-gray-500">
                  등록된 강의가 없습니다
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* 등록/수정 모달 */}
      {showModal && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-[var(--navy-deep)]">
                  {editingLecture ? '강의 수정' : '강의 등록'}
                </h2>
                <button
                  onClick={closeEditModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      기수 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={formData.generation}
                      onChange={(e) => setFormData({ ...formData, generation: e.target.value })}
                      placeholder="예: 1"
                      min="1"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      재생시간 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="예: 45분"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    제목 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="강의 제목을 입력하세요"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    설명
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="강의 설명을 입력하세요"
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    영상 URL
                  </label>
                  <input
                    type="url"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    placeholder="유튜브 링크를 붙여넣으세요 (예: https://www.youtube.com/watch?v=...)"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    유튜브 링크를 입력하면 썸네일이 자동으로 생성됩니다
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    썸네일 URL (선택사항)
                  </label>
                  <input
                    type="url"
                    value={formData.thumbnailUrl}
                    onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                    placeholder="썸네일을 직접 지정하려면 입력하세요"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    비워두면 유튜브 썸네일이 자동으로 사용됩니다
                  </p>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeEditModal}
                    className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[var(--navy-deep)] text-white py-3 rounded-lg font-semibold hover:bg-[var(--navy-light)] transition-colors flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    {editingLecture ? '수정 완료' : '등록하기'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 강의 미리보기 모달 */}
      {showPreviewModal && previewLecture && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto"
          onClick={() => setShowPreviewModal(false)}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-4xl w-full my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="inline-block px-3 py-1 bg-[var(--navy-deep)] text-white rounded-full text-sm font-semibold mb-2">
                    {previewLecture.generation}기
                  </span>
                  <h2 className="text-2xl font-bold text-[var(--navy-deep)]">
                    {previewLecture.title}
                  </h2>
                </div>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* 영상 영역 */}
              {previewLecture.videoUrl ? (
                <div className="mb-6">
                  <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
                    <iframe
                      src={convertToEmbedUrl(previewLecture.videoUrl)}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                </div>
              ) : previewLecture.thumbnailUrl ? (
                <div className="mb-6">
                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                    <img 
                      src={previewLecture.thumbnailUrl} 
                      alt={previewLecture.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              ) : (
                <div className="mb-6">
                  <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">영상이 준비 중입니다</p>
                    </div>
                  </div>
                </div>
              )}

              {/* 강의 정보 */}
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-gray-600">
                  <div className="flex items-center gap-2">
                    <Video className="w-5 h-5" />
                    <span className="font-medium">{previewLecture.duration}</span>
                  </div>
                </div>

                {previewLecture.description && (
                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="font-bold text-gray-900 mb-3">강의 소개</h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {previewLecture.description}
                    </p>
                  </div>
                )}

                {/* 닫기 버튼 */}
                <div className="border-t border-gray-200 pt-4">
                  <button
                    onClick={() => setShowPreviewModal(false)}
                    className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                  >
                    닫기
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
