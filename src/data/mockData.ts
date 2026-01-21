import type { Land, Lecture, Inquiry } from '../types'

/**
 * 토지 더미 데이터
 * 
 * 실제 운영 시:
 * - 관리자 페이지에서 토지 등록
 * - 백엔드 API를 통해 데이터베이스에서 조회
 * - 이미지, 문서 파일 등 추가 첨부 가능
 */
export const mockLands: Land[] = [
  {
    id: '1',
    province: '경기도',
    city: '화성시',
    district: '봉담읍',
    address: '와우리 산 123-4',
    sharedOwners: 8,
    purchasePrice: 450000000,
    salePrice: 580000000,
    area: 3250,
    status: 'available',
    memos: [
      {
        id: 'm1',
        userId: 'user1',
        userName: '김중개',
        userCompany: '서울부동산',
        content: '역세권 개발 예정지 인접. GTX 노선 확정되면 가치 상승 예상됩니다.',
        createdAt: '2026-01-15 14:30:00',
      },
      {
        id: 'm2',
        userId: 'user2',
        userName: '이부동',
        userCompany: '경기중개',
        content: '주변 지역 개발 호재 많습니다. 투자 가치 충분해 보입니다.',
        createdAt: '2026-01-18 09:15:00',
      },
    ],
    transactionRecords: [
      {
        id: 't1',
        userId: 'user3',
        userName: '박매수',
        userCompany: '수원부동산',
        transactionDate: '2024-03-15',
        price: 420000000,
        note: '인근 토지 거래 사례',
        createdAt: '2026-01-10 11:20:00',
      },
    ],
    history: [],
  },
  {
    id: '2',
    province: '충청남도',
    city: '천안시',
    district: '서북구',
    address: '성성동 456-7',
    sharedOwners: 12,
    purchasePrice: 320000000,
    salePrice: 420000000,
    area: 2800,
    status: 'available',
    memos: [],
    transactionRecords: [],
    history: [],
  },
  {
    id: '3',
    province: '경상북도',
    city: '구미시',
    district: '산동면',
    address: '백현리 789-2',
    sharedOwners: 6,
    purchasePrice: 280000000,
    salePrice: 350000000,
    area: 4100,
    status: 'in_transaction',
    memos: [],
    transactionRecords: [],
    history: [],
    transactionInfo: {
      businessName: '구미부동산',
      buyerName: '박매수',
      buyerPhone: '010-1234-5678',
      agreedPrice: 340000000,
    },
  },
  {
    id: '4',
    province: '전라남도',
    city: '여수시',
    district: '소라면',
    address: '복산리 234-8',
    sharedOwners: 15,
    purchasePrice: 520000000,
    salePrice: 680000000,
    area: 5600,
    status: 'available',
    memos: [],
    transactionRecords: [],
    history: [],
  },
  {
    id: '5',
    province: '경기도',
    city: '평택시',
    district: '고덕면',
    address: '두릉리 567-3',
    sharedOwners: 10,
    purchasePrice: 380000000,
    salePrice: 490000000,
    area: 3900,
    status: 'sold',
    memos: [],
    transactionRecords: [],
    history: [
      {
        id: 'h1',
        date: '2025-11-15',
        price: 490000000,
        type: 'sold',
      },
    ],
  },
]

/**
 * 강의 더미 데이터
 * 
 * 실제 운영 시:
 * - 관리자가 강의 등록 (제목, 설명, 영상 업로드)
 * - 기수별로 강의 분류
 * - 진도율 추적 기능
 * - 시청 완료 체크 기능
 */
export const mockLectures: Lecture[] = [
  {
    id: '1',
    title: '공유지분토지 개론 및 법적 검토사항',
    generation: 1,
    duration: '45분',
    description: '공유지분토지의 기본 개념과 법적 검토사항에 대해 학습합니다.',
  },
  {
    id: '2',
    title: '공유지분토지 중개 실무 절차',
    generation: 1,
    duration: '62분',
    description: '실제 중개 과정에서의 절차와 주의사항을 다룹니다.',
  },
  {
    id: '3',
    title: '기획부동산 판별법과 위험요소',
    generation: 1,
    duration: '38분',
    description: '기획부동산을 판별하는 방법과 주요 위험요소를 학습합니다.',
  },
  {
    id: '4',
    title: '공유지분토지 권리분석 심화',
    generation: 1,
    duration: '55분',
    description: '권리분석에 대한 심화 내용을 다룹니다.',
  },
  {
    id: '5',
    title: '계약서 작성 및 검토 실무',
    generation: 1,
    duration: '50분',
    description: '계약서 작성 시 주의사항과 검토 포인트를 학습합니다.',
  },
]

/**
 * 문의 더미 데이터
 * 
 * 실제 운영 시:
 * - 사용자가 문의 작성
 * - 관리자가 답변 작성
 * - 이메일/SMS 알림 기능
 * - 파일 첨부 기능
 */
export const mockInquiries: Inquiry[] = [
  {
    id: '1',
    userId: '1',
    userName: '김중개',
    title: '토지 검색 기능 관련 문의',
    content: '검색 시 특정 지역이 나오지 않는데 확인 부탁드립니다.',
    createdAt: '2026-01-06',
    status: 'pending',
  },
  {
    id: '2',
    userId: '2',
    userName: '이부동',
    title: '강의 영상이 재생되지 않습니다',
    content: '12기 두 번째 강의 영상이 로딩되지 않습니다.',
    createdAt: '2026-01-05',
    status: 'answered',
    answer: '확인 결과 영상 파일이 손상되어 재업로드 완료했습니다. 다시 시청해보시고 문제가 지속되면 말씀해주세요.',
    answeredAt: '2026-01-05',
  },
]
