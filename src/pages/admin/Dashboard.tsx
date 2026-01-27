import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Users, Database, BookOpen, HelpCircle, TrendingUp, FileText } from 'lucide-react'
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore'
import { db } from '../../config/firebase'
import { getRelativeTime } from '../../utils/activityLogger'
import Header from '../../components/common/Header'
import type { Activity } from '../../types'

/**
 * 관리자 대시보드
 * 
 * 시스템 전체 통계 및 빠른 메뉴 제공
 * 
 * Firebase Firestore 연동:
 * - 실제 사용자 수 조회
 * - 등록 토지 수 조회
 * - 강의 콘텐츠 수 조회
 * - 미답변 문의 수 조회
 * - 최근 활동 로그 조회
 * 
 * TODO:
 * - 관리자 메뉴 페이지 구현
 * - 실시간 업데이트 (onSnapshot)
 */
export default function AdminDashboard() {
  const navigate = useNavigate()
  const [userCount, setUserCount] = useState<number>(0)
  const [landCount, setLandCount] = useState<number>(0)
  const [lectureCount, setLectureCount] = useState<number>(0)
  const [pendingInquiryCount, setPendingInquiryCount] = useState<number>(0)
  const [recentActivities, setRecentActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  // Firebase에서 실제 통계 데이터 가져오기
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // 사용자 수
        const usersSnapshot = await getDocs(collection(db, 'users'))
        setUserCount(usersSnapshot.size)

        // 등록 토지 수
        const landsSnapshot = await getDocs(collection(db, 'lands'))
        setLandCount(landsSnapshot.size)

        // 강의 콘텐츠 수
        const lecturesSnapshot = await getDocs(collection(db, 'lectures'))
        setLectureCount(lecturesSnapshot.size)

        // 미답변 문의 수
        const pendingInquiriesQuery = query(
          collection(db, 'inquiries'),
          where('status', '==', 'pending')
        )
        const pendingInquiriesSnapshot = await getDocs(pendingInquiriesQuery)
        setPendingInquiryCount(pendingInquiriesSnapshot.size)

        // 최근 활동 로그 (최근 10개)
        const activitiesQuery = query(
          collection(db, 'activities'),
          orderBy('timestamp', 'desc'),
          limit(10)
        )
        const activitiesSnapshot = await getDocs(activitiesQuery)
        const activities: Activity[] = activitiesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Activity))
        setRecentActivities(activities)
      } catch (error) {
        console.error('통계 조회 오류:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const stats = [
    {
      icon: Users,
      label: '전체 회원',
      value: loading ? '...' : userCount.toString(),
      color: 'bg-blue-50 border-blue-200',
      iconColor: 'bg-blue-500'
    },
    {
      icon: Database,
      label: '등록 토지',
      value: loading ? '...' : landCount.toString(),
      color: 'bg-green-50 border-green-200',
      iconColor: 'bg-green-500'
    },
    {
      icon: BookOpen,
      label: '강의 콘텐츠',
      value: loading ? '...' : lectureCount.toString(),
      color: 'bg-purple-50 border-purple-200',
      iconColor: 'bg-purple-500'
    },
    {
      icon: HelpCircle,
      label: '미답변 문의',
      value: loading ? '...' : pendingInquiryCount.toString(),
      color: 'bg-orange-50 border-orange-200',
      iconColor: 'bg-orange-500'
    }
  ]

  const quickMenu = [
    {
      icon: Users,
      title: '회원 관리',
      description: '회원 정보 조회 및 관리',
      path: '/admin/users'
    },
    {
      icon: Database,
      title: '토지 데이터 관리',
      description: '공유지분토지 등록 및 수정',
      path: '/admin/lands'
    },
    {
      icon: BookOpen,
      title: '강의 관리',
      description: '교육 콘텐츠 등록 및 관리',
      path: '/admin/lectures'
    },
    {
      icon: FileText,
      title: '자료실 관리',
      description: '학습 자료 등록 및 관리',
      path: '/admin/resources'
    },
    {
      icon: HelpCircle,
      title: '문의 관리',
      description: '회원 문의 확인 및 답변',
      path: '/admin/inquiries'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="관리자 대시보드" />
      
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-[var(--navy-deep)] to-[var(--navy-light)] rounded-xl shadow-sm p-8 mb-8 text-white">
          <h2 className="text-2xl font-bold mb-2">
            관리자 페이지
          </h2>
          <p className="text-blue-100 text-base">
            시스템 전체를 관리할 수 있습니다
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className={`${stat.color} border-2 rounded-xl p-6`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.iconColor} w-12 h-12 rounded-lg flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <TrendingUp className="w-5 h-5 text-gray-400" />
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-[var(--navy-deep)]">{stat.value}</p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Quick Menu */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-[var(--navy-deep)] mb-5">
            빠른 메뉴
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {quickMenu.map((menu) => {
              const Icon = menu.icon
              return (
                <button
                  key={menu.path}
                  onClick={() => navigate(menu.path)}
                  className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-[var(--navy-deep)] hover:shadow-md transition-all text-left group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-gray-100 rounded-lg group-hover:bg-[var(--navy-deep)] transition-colors">
                      <Icon className="w-6 h-6 text-[var(--navy-deep)] group-hover:text-white transition-colors" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-[var(--navy-deep)] mb-1">
                        {menu.title}
                      </h4>
                      <p className="text-gray-600 text-base">
                        {menu.description}
                      </p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Recent Activities */}
        <div>
          <h3 className="text-xl font-bold text-[var(--navy-deep)] mb-5">
            최근 활동
          </h3>
          <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {recentActivities.length > 0 ? (
                recentActivities.slice(0, 10).map((activity) => {
                  // 활동 타입에 따른 색상
                  const colorClass = 
                    activity.type === 'signup' ? 'bg-blue-500' :
                    activity.type === 'login' ? 'bg-green-500' :
                    activity.type === 'land_view' ? 'bg-purple-500' :
                    activity.type === 'inquiry_create' ? 'bg-orange-500' :
                    'bg-gray-500'

                  return (
                    <div
                      key={activity.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <div className={`w-2 h-2 ${colorClass} rounded-full`}></div>
                      <p className="text-base text-gray-700 flex-1">
                        <span className="font-semibold">{activity.userName}</span>님이{' '}
                        {activity.description}
                      </p>
                      <span className="text-sm text-gray-500">
                        {getRelativeTime(activity.timestamp)}
                      </span>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  최근 활동이 없습니다
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
