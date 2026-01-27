import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Send } from 'lucide-react'
import { collection, getDocs, updateDoc, doc, orderBy, query } from 'firebase/firestore'
import { db } from '../../config/firebase'
import Header from '../../components/common/Header'
import type { Inquiry } from '../../types'

/**
 * 관리자 문의 관리 페이지
 * 
 * Firebase Firestore 연동:
 * - 문의 목록 조회
 * - 문의 답변 등록
 * - 상태 업데이트 (pending -> answered)
 */
export default function AdminInquiries() {
  const navigate = useNavigate()
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [answeringId, setAnsweringId] = useState<string | null>(null)
  const [answerText, setAnswerText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Firebase에서 문의 목록 가져오기
  useEffect(() => {
    fetchInquiries()
  }, [])

  const fetchInquiries = async () => {
    try {
      const inquiriesQuery = query(
        collection(db, 'inquiries'),
        orderBy('createdAt', 'desc')
      )
      const snapshot = await getDocs(inquiriesQuery)
      const inquiriesData: Inquiry[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Inquiry))
      setInquiries(inquiriesData)
    } catch (error) {
      console.error('문의 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  // 답변 제출
  const handleSubmitAnswer = async (inquiryId: string) => {
    if (!answerText.trim()) {
      alert('답변 내용을 입력해주세요.')
      return
    }

    setSubmitting(true)
    try {
      const inquiryRef = doc(db, 'inquiries', inquiryId)
      const now = new Date()
      const answeredAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

      await updateDoc(inquiryRef, {
        status: 'answered',
        answer: answerText.trim(),
        answeredAt: answeredAt
      })

      // 로컬 상태 업데이트
      setInquiries(prev => prev.map(inquiry => 
        inquiry.id === inquiryId 
          ? { ...inquiry, status: 'answered', answer: answerText.trim(), answeredAt }
          : inquiry
      ))

      // 초기화
      setAnsweringId(null)
      setAnswerText('')
      alert('답변이 등록되었습니다.')
    } catch (error) {
      console.error('답변 등록 오류:', error)
      alert('답변 등록에 실패했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-gray-600">로딩 중...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="문의 관리" />
      
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          대시보드로
        </button>

        {inquiries.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">등록된 문의가 없습니다.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inquiry) => (
              <div key={inquiry.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                {/* 헤더 */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      inquiry.status === 'answered' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {inquiry.status === 'answered' ? '답변완료' : '대기중'}
                    </span>
                    <span className="text-sm text-gray-500">{inquiry.createdAt}</span>
                  </div>
                  <div className="text-sm text-gray-900 font-medium">
                    {inquiry.userName}
                  </div>
                </div>
                
                {/* 문의 내용 */}
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {inquiry.title}
                </h3>
                <p className="text-gray-600 mb-4 whitespace-pre-wrap">
                  {inquiry.content}
                </p>
                
                {/* 답변 영역 */}
                {inquiry.status === 'answered' && inquiry.answer ? (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-semibold text-blue-900">관리자 답변</span>
                      <span className="text-xs text-blue-600 ml-auto">{inquiry.answeredAt}</span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{inquiry.answer}</p>
                  </div>
                ) : (
                  <div className="mt-4">
                    {answeringId === inquiry.id ? (
                      <div className="space-y-3">
                        <textarea
                          value={answerText}
                          onChange={(e) => setAnswerText(e.target.value)}
                          placeholder="답변을 입력해주세요..."
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--navy-deep)] resize-none"
                          rows={4}
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSubmitAnswer(inquiry.id)}
                            disabled={submitting || !answerText.trim()}
                            className="flex items-center gap-2 px-4 py-2 bg-[var(--navy-deep)] text-white rounded-lg hover:bg-[var(--navy-light)] disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                          >
                            <Send className="w-4 h-4" />
                            {submitting ? '등록 중...' : '답변 등록'}
                          </button>
                          <button
                            onClick={() => {
                              setAnsweringId(null)
                              setAnswerText('')
                            }}
                            disabled={submitting}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                          >
                            취소
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAnsweringId(inquiry.id)}
                        className="flex items-center gap-2 text-[var(--navy-deep)] font-semibold hover:underline"
                      >
                        <MessageSquare className="w-4 h-4" />
                        답변하기
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
