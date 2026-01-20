/**
 * 토지 상태
 * - available: 판매 가능
 * - in_transaction: 거래 진행중
 * - sold: 판매 완료
 */
export type LandStatus = 'available' | 'in_transaction' | 'sold'

/**
 * 토지 정보 인터페이스
 * 
 * TODO: 실제 백엔드 API 스키마와 매칭 필요
 */
export interface Land {
  id: string
  province: string // 도/광역시
  city: string // 시/군
  district: string // 구/읍/면
  address: string // 상세 주소
  sharedOwners: number // 공유지분 소유자 수
  purchasePrice: number // 매입가
  salePrice: number // 판매가
  area: number // 면적 (㎡)
  status: LandStatus // 판매 상태
  memos: LandMemo[] // 메모 (댓글 형식)
  transactionRecords: TransactionRecord[] // 거래 이력 (댓글 형식)
  history: LandHistory[] // 시스템 거래 이력
  transactionInfo?: TransactionInfo // 거래 진행 정보 (in_transaction 일 때)
  listingUrls?: ListingUrls // 매물 등록 URL (선택사항)
}

/**
 * 매물 등록 URL (대안)
 */
export interface ListingUrls {
  naver?: string // 네이버 부동산 URL
  serve?: string // 써브 URL
  ddangya?: string // 땅야 URL
}

/**
 * 메모 (공인중개사들이 작성하는 댓글)
 */
export interface LandMemo {
  id: string
  userId: string
  userName: string // 작성자 이름
  userCompany?: string // 소속 중개사무소
  content: string // 메모 내용 (토지 호재, 특이사항 등)
  createdAt: string // YYYY-MM-DD HH:mm:ss
  updatedAt?: string // 수정 날짜
}

/**
 * 거래 이력 (공인중개사들이 작성하는 댓글)
 */
export interface TransactionRecord {
  id: string
  userId: string
  userName: string // 작성자 이름
  userCompany?: string // 소속 중개사무소
  transactionDate: string // 거래 날짜 (YYYY-MM-DD)
  price: number // 거래 금액
  note?: string // 추가 메모 (선택)
  createdAt: string // 작성 날짜 (YYYY-MM-DD HH:mm:ss)
}

/**
 * 거래 진행 정보
 */
export interface TransactionInfo {
  businessName: string // 중개사무소명
  buyerName: string // 매수인 이름
  buyerPhone: string // 매수인 연락처
  agreedPrice: number // 합의 가격
}

/**
 * 토지 거래 이력
 */
export interface LandHistory {
  id: string
  date: string // YYYY-MM-DD
  price: number
  type: 'sold' | 'cancelled' // 판매 완료 또는 취소
}

/**
 * 강의 정보 인터페이스
 */
export interface Lecture {
  id: string
  title: string
  generation: number // 기수
  duration: string // 강의 시간 (예: "45분")
  description: string
  videoUrl?: string // 강의 영상 URL (추후 추가)
  thumbnailUrl?: string // 썸네일 이미지 (추후 추가)
}

/**
 * 문의 상태
 * - pending: 답변 대기
 * - answered: 답변 완료
 */
export type InquiryStatus = 'pending' | 'answered'

/**
 * 문의 정보 인터페이스
 */
export interface Inquiry {
  id: string
  userId: string
  userName: string
  title: string
  content: string
  createdAt: string // YYYY-MM-DD
  status: InquiryStatus
  answer?: string // 관리자 답변 (답변 완료 시)
  answeredAt?: string // 답변 날짜 (YYYY-MM-DD)
}

/**
 * 사용자 정보 인터페이스
 * TODO: 실제 인증 시스템 구현 시 확장 필요
 */
export interface User {
  id: string
  username: string
  role: 'admin' | 'user'
  name?: string
  phone?: string
  email?: string
  realtorNumber?: string // 공인중개사 등록번호
  businessNumber?: string // 사업자 등록번호
  businessAddress?: string // 사무소 주소
  isPaid?: boolean // 결제 여부
  paidUntil?: string // 결제 만료일 (YYYY-MM-DD)
}

/**
 * 활동 로그 타입
 */
export type ActivityType = 
  | 'signup'        // 회원가입
  | 'login'         // 로그인
  | 'land_view'     // 토지 조회
  | 'land_search'   // 토지 검색
  | 'inquiry_create' // 문의 작성
  | 'inquiry_answer' // 문의 답변
  | 'other'         // 기타

/**
 * 활동 로그 인터페이스
 */
export interface Activity {
  id: string
  type: ActivityType
  userId: string
  userName: string
  userEmail?: string
  description: string // "회원가입", "토지 조회: 경기도 화성시..." 등
  timestamp: string // ISO 8601 형식
  metadata?: Record<string, any> // 추가 정보
}
