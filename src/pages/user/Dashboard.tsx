import { useNavigate } from 'react-router-dom'
import { Search, BookOpen, FileText, MessageSquare } from 'lucide-react'
import Header from '../../components/common/Header'

export default function UserDashboard() {
  const navigate = useNavigate()

  // 메뉴 카드 데이터 정의
  // TODO: 실제 라우팅 경로가 구현되면 page 값 업데이트 필요
  const menuCards = [
    {
      icon: Search,
      title: '토지 검색',
      description: '공유지분토지 검색 및 상세정보 확인',
      page: '/lands/search',
      color: 'bg-blue-50 border-blue-200',
    },
    {
      icon: BookOpen,
      title: '강의',
      description: '기수별 교육 강의 시청',
      page: '/lectures',
      color: 'bg-green-50 border-green-200',
    },
    {
      icon: FileText,
      title: '자료실',
      description: '중개 실무 자료 및 문서',
      page: '/resources',
      color: 'bg-purple-50 border-purple-200',
    },
    {
      icon: MessageSquare,
      title: '문의하기',
      description: '시스템 관련 문의 및 지원',
      page: '/inquiries/new',
      color: 'bg-orange-50 border-orange-200',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="대시보드" />

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Welcome Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-[var(--navy-deep)] mb-2">
            안녕하세요
          </h2>
          <p className="text-gray-600 text-base">
            공유지분토지 중개 전문 시스템에 오신 것을 환영합니다
          </p>
        </div>

        {/* Menu Cards Grid */}
        <div className="space-y-4 mb-6">
          {menuCards.map((card) => {
            const Icon = card.icon
            return (
              <button
                key={card.page}
                onClick={() => navigate(card.page)}
                className={`w-full ${card.color} border-2 rounded-xl p-5 text-left hover:shadow-lg transition-all duration-200 active:scale-[0.98] group`}
              >
                <div className="flex items-center gap-4">
                  <div className="p-3.5 bg-white rounded-xl shadow-sm group-hover:shadow-md transition-shadow flex-shrink-0">
                    <Icon className="w-7 h-7 text-[var(--navy-deep)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-[var(--navy-deep)] mb-1">
                      {card.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Info Notice */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-5">
          <div className="flex gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">!</span>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-[var(--navy-deep)] mb-1 text-base">
                공지사항
              </h4>
              <p className="text-gray-700 text-sm leading-relaxed">
                시스템 사용 중 문의사항이 있으시면 '문의하기' 메뉴를 이용해주세요.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
