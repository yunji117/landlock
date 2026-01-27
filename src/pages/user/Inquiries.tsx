import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageSquare, Plus, ArrowLeft, Clock, CheckCircle, AlertCircle, Download } from 'lucide-react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../../config/firebase'
import { useAuth } from '../../context/AuthContext'
import Header from '../../components/common/Header'

interface Inquiry {
  id: string
  title: string
  content: string
  status: 'pending' | 'answered'
  answer?: string
  createdAt: string
  answeredAt?: string
  fileData?: string
  fileName?: string
  fileType?: string
  fileSize?: number
}

export default function Inquiries() {
  const navigate = useNavigate()
  const { auth } = useAuth()
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null)

  useEffect(() => {
    if (auth.user) {
      fetchInquiries()
    }
  }, [auth.user])

  const fetchInquiries = async () => {
    if (!auth.user) return

    try {
      setLoading(true)
      const inquiriesQuery = query(
        collection(db, 'inquiries'),
        where('userId', '==', auth.user.uid)
      )
      
      const snapshot = await getDocs(inquiriesQuery)
      const inquiriesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Inquiry[]

      // 클라이언트에서 정렬
      inquiriesData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )

      setInquiries(inquiriesData)
    } catch (error) {
      console.error('문의 목록 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    if (status === 'answered') {
      return (
        <span className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
          <CheckCircle className="w-4 h-4" />
          답변 완료
        </span>
      )
    }
    return (
      <span className="flex items-center gap-1 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
        <Clock className="w-4 h-4" />
        답변 대기
      </span>
    )
  }

  const handleFileDownload = (inquiry: Inquiry) => {
    if (!inquiry.fileData || !inquiry.fileName) return

    // Base64 데이터를 Blob으로 변환
    const byteString = atob(inquiry.fileData.split(',')[1])
    const mimeString = inquiry.fileData.split(',')[0].split(':')[1].split(';')[0]
    const ab = new ArrayBuffer(byteString.length)
    const ia = new Uint8Array(ab)
    
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i)
    }
    
    const blob = new Blob([ab], { type: mimeString })
    const url = URL.createObjectURL(blob)
    
    // 다운로드 링크 생성
    const link = document.createElement('a')
    link.href = url
    link.download = inquiry.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="문의하기" />
      
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate('/user')}
            className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] font-semibold"
          >
            <ArrowLeft className="w-5 h-5" />
            이전으로
          </button>
          
          <button
            onClick={() => navigate('/contact/new')}
            className="bg-[var(--navy-deep)] text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[var(--navy-light)] transition-colors flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            문의하기
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-[var(--navy-deep)] mb-2">
            나의 문의 내역
          </h2>
          <p className="text-gray-600 text-base">
            문의하신 내용과 관리자 답변을 확인할 수 있습니다
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mb-4"></div>
            <p className="text-gray-600">문의 내역을 불러오는 중...</p>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-base mb-4">아직 문의 내역이 없습니다.</p>
            <button
              onClick={() => navigate('/contact/new')}
              className="text-[var(--navy-deep)] hover:text-[var(--navy-light)] font-semibold"
            >
              첫 문의 작성하기
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {inquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="bg-white rounded-xl shadow-sm border-2 border-gray-200 hover:border-[var(--navy-deep)] transition-all cursor-pointer"
                onClick={() => setSelectedInquiry(selectedInquiry?.id === inquiry.id ? null : inquiry)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h3 className="font-bold text-[var(--navy-deep)] text-lg flex-1">
                      {inquiry.title}
                    </h3>
                    {getStatusBadge(inquiry.status)}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span>{new Date(inquiry.createdAt).toLocaleString()}</span>
                  </div>

                  {selectedInquiry?.id === inquiry.id && (
                    <div className="border-t border-gray-200 pt-4 mt-4 space-y-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-700 mb-2">문의 내용</p>
                        <p className="text-gray-600 text-base whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">
                          {inquiry.content}
                        </p>
                      </div>

                      {inquiry.fileName && inquiry.fileData && (
                        <div>
                          <p className="text-sm font-semibold text-gray-700 mb-2">첨부파일</p>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleFileDownload(inquiry)
                            }}
                            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg text-sm transition-colors"
                          >
                            <Download className="w-4 h-4" />
                            {inquiry.fileName}
                          </button>
                        </div>
                      )}

                      {inquiry.status === 'answered' && inquiry.answer && (
                        <div>
                          <p className="text-sm font-semibold text-[var(--navy-deep)] mb-2 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            관리자 답변
                          </p>
                          <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded-lg">
                            <p className="text-gray-700 text-base whitespace-pre-wrap">
                              {inquiry.answer}
                            </p>
                            {inquiry.answeredAt && (
                              <p className="text-sm text-gray-500 mt-2">
                                {new Date(inquiry.answeredAt).toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {inquiry.status === 'pending' && (
                        <div className="bg-orange-50 border-2 border-orange-200 p-4 rounded-lg flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-orange-800 font-semibold text-base">답변 대기 중</p>
                            <p className="text-orange-700 text-sm">
                              평일 기준 1~2일 이내에 답변 드리겠습니다.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-5">
          <h4 className="font-semibold text-[var(--navy-deep)] mb-2 text-base">
            문의 안내
          </h4>
          <ul className="text-gray-700 text-base space-y-1 list-disc list-inside">
            <li>문의 내용은 관리자에게 전달됩니다.</li>
            <li>평일 기준 1~2일 이내에 답변 드립니다.</li>
            <li>긴급한 사항은 전화로 문의해주세요.</li>
          </ul>
        </div>
      </main>
    </div>
  )
}
