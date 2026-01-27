import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, Paperclip, ArrowLeft, X } from 'lucide-react'
import { collection, addDoc } from 'firebase/firestore'
import { db } from '../../config/firebase'
import { useAuth } from '../../context/AuthContext'
import Header from '../../components/common/Header'

// 파일을 Base64로 변환하는 함수
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = error => reject(error)
  })
}

export default function Contact() {
  const navigate = useNavigate()
  const { auth } = useAuth()
  const user = auth.user
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title || !content) {
      alert('제목과 내용을 모두 입력해주세요.')
      return
    }

    if (!user) {
      alert('로그인이 필요합니다.')
      return
    }

    setSubmitting(true)

    try {
      let fileData = ''
      let fileName = ''
      let fileType = ''
      let fileSize = 0

      // 파일이 있으면 Base64로 변환
      if (file) {
        try {
          fileData = await fileToBase64(file)
          fileName = file.name
          fileType = file.type
          fileSize = file.size
        } catch (uploadError) {
          console.error('파일 변환 실패:', uploadError)
          alert('파일 변환에 실패했지만 문의는 등록됩니다.')
        }
      }

      await addDoc(collection(db, 'inquiries'), {
        title,
        content,
        userId: user.uid,
        userName: (user as any).name || '알 수 없음',
        userEmail: user.email,
        generation: (user as any).generation || '',
        businessName: (user as any).businessName || '',
        fileData,
        fileName,
        fileType,
        fileSize,
        status: 'pending',
        answer: '',
        createdAt: new Date().toISOString()
      })

      setSubmitted(true)
      
      // Reset form after 2 seconds and redirect to inquiry list
      setTimeout(() => {
        setTitle('')
        setContent('')
        setFile(null)
        setSubmitted(false)
        navigate('/contact')
      }, 2000)
    } catch (error) {
      console.error('문의 전송 오류:', error)
      alert('문의 전송 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="문의하기" />
      
      <main className="max-w-3xl mx-auto px-4 md:px-6 py-8">
        <button
          onClick={() => navigate('/contact')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[var(--navy-deep)] mb-2">
              관리자에게 문의
            </h2>
            <p className="text-gray-600 text-base">
              시스템 이용 중 궁금하신 사항이나 문제가 있으시면 문의해주세요.
            </p>
          </div>

          {submitted ? (
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[var(--navy-deep)] mb-2">
                문의가 접수되었습니다
              </h3>
              <p className="text-gray-700 text-base">
                빠른 시일 내에 답변 드리겠습니다.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User Info (Read Only) */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-base">
                  <div>
                    <span className="text-gray-600">이름:</span>
                    <span className="ml-2 font-semibold text-[var(--navy-deep)]">
                      {(user as any)?.name}
                    </span>
                  </div>
                  {(user as any)?.businessName && (
                    <div>
                      <span className="text-gray-600">사업자명:</span>
                      <span className="ml-2 font-semibold text-[var(--navy-deep)]">
                        {(user as any).businessName}
                      </span>
                    </div>
                  )}
                  {(user as any)?.generation && (
                    <div>
                      <span className="text-gray-600">기수:</span>
                      <span className="ml-2 font-semibold text-[var(--navy-deep)]">
                        {(user as any).generation}기
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-600">이메일:</span>
                    <span className="ml-2 font-semibold text-[var(--navy-deep)]">
                      {user?.email}
                    </span>
                  </div>
                </div>
              </div>

              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-base font-semibold text-gray-700 mb-2">
                  문의 제목
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="문의 제목을 입력하세요"
                  className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                  required
                />
              </div>

              {/* Content */}
              <div>
                <label htmlFor="content" className="block text-base font-semibold text-gray-700 mb-2">
                  문의 내용
                </label>
                <textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="문의 내용을 상세히 입력해주세요"
                  rows={8}
                  className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors resize-none"
                  required
                />
              </div>

              {/* File Attachment (Optional) */}
              <div>
                <label className="block text-base font-semibold text-gray-700 mb-2">
                  첨부파일 (선택)
                </label>
                <div>
                  <input
                    type="file"
                    id="file-upload"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const selectedFile = e.target.files[0]
                        if (selectedFile.size > 1 * 1024 * 1024) {
                          alert('파일 크기는 1MB를 초과할 수 없습니다.')
                          e.target.value = ''
                          return
                        }
                        setFile(selectedFile)
                      }
                    }}
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex items-center gap-2 px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-[var(--navy-deep)] transition-colors text-gray-700 text-base cursor-pointer"
                  >
                    <Paperclip className="w-5 h-5" />
                    파일 선택
                  </label>
                  {file && (
                    <div className="mt-2 flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <span className="text-sm text-gray-700 flex-1">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => setFile(null)}
                        className="text-gray-500 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <p className="text-sm text-gray-500 mt-2">
                    이미지, PDF 등의 파일을 첨부할 수 있습니다 (최대 1MB)
                  </p>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[var(--navy-deep)] text-white py-4 rounded-lg font-semibold text-base hover:bg-[var(--navy-light)] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
                {submitting ? '전송 중...' : '문의 보내기'}
              </button>
            </form>
          )}
        </div>

        {/* Notice */}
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
