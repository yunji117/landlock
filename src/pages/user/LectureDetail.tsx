import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Header from '../../components/common/Header';

interface Lecture {
  id: string;
  title: string;
  description: string;
  duration: string;
  videoUrl: string;
  generation: string;
  order: number;
  createdAt: string;
}

export default function LectureDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  // YouTube video ID 추출 함수
  const getYouTubeVideoId = (url: string): string | null => {
    if (!url) return null;
    
    // YouTube URL 패턴들
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/v\/([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  };

  // YouTube 썸네일 URL 생성
  const getYouTubeThumbnail = (url: string): string | null => {
    const videoId = getYouTubeVideoId(url);
    if (!videoId) return null;
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  };

  // YouTube embed URL 생성
  const getYouTubeEmbedUrl = (url: string): string | null => {
    const videoId = getYouTubeVideoId(url);
    if (!videoId) return null;
    return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  };

  useEffect(() => {
    if (id) {
      fetchLectureDetail();
    }
  }, [id]);

  const fetchLectureDetail = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const lectureRef = doc(db, 'lectures', id);
      const lectureSnap = await getDoc(lectureRef);

      if (lectureSnap.exists()) {
        setLecture({
          id: lectureSnap.id,
          ...lectureSnap.data()
        } as Lecture);
      } else {
        alert('강의를 찾을 수 없습니다.');
        navigate('/lectures');
      }
    } catch (error) {
      console.error('강의 정보 로드 실패:', error);
      alert('강의 정보를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="강의 시청" />
        <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mb-4"></div>
            <p className="text-gray-600">강의 정보를 불러오는 중...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!lecture) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header title="강의 상세" />
        <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-600 text-base">강의를 찾을 수 없습니다.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="강의 시청" />
      
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/lectures')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold text-base transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          강의 목록으로
        </button>

        {/* Video Player */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="aspect-video bg-gray-900 flex items-center justify-center relative">
            {lecture.videoUrl ? (
              <>
                {!isPlaying ? (
                  // 썸네일 표시
                  <div 
                    className="w-full h-full cursor-pointer relative group"
                    onClick={() => setIsPlaying(true)}
                  >
                    <img
                      src={getYouTubeThumbnail(lecture.videoUrl) || ''}
                      alt={lecture.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // 썸네일 로드 실패 시 기본 이미지
                        e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwMCIgaGVpZ2h0PSI2NzUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEyMDAiIGhlaWdodD0iNjc1IiBmaWxsPSIjMTExODI3Ii8+PC9zdmc+';
                      }}
                    />
                    {/* 재생 버튼 오버레이 */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 group-hover:bg-opacity-50 transition-all">
                      <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <div className="w-0 h-0 border-t-[12px] border-t-transparent border-l-[20px] border-l-white border-b-[12px] border-b-transparent ml-1"></div>
                      </div>
                    </div>
                  </div>
                ) : (
                  // 동영상 재생
                  <iframe
                    src={getYouTubeEmbedUrl(lecture.videoUrl) || ''}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={lecture.title}
                  />
                )}
              </>
            ) : (
              <div className="text-center text-white">
                <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">영상 플레이어 영역</p>
                <p className="text-sm text-gray-400 mt-2">
                  동영상 URL이 등록되지 않았습니다
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Lecture Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-2xl font-bold text-[var(--navy-deep)] leading-snug">
              {lecture.title}
            </h2>
            <span className="flex-shrink-0 bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full text-sm font-semibold">
              {lecture.generation || '미지정'}
            </span>
          </div>

          <div className="flex items-center gap-4 mb-6 text-gray-600">
            <span className="text-base">강의 시간: {lecture.duration}</span>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h3 className="text-base font-semibold text-[var(--navy-deep)] mb-3">
              강의 소개
            </h3>
            <p className="text-base text-gray-700 leading-relaxed whitespace-pre-wrap">
              {lecture.description}
            </p>
          </div>

          <div className="border-t border-gray-200 pt-6 mt-6">
            <h3 className="text-base font-semibold text-[var(--navy-deep)] mb-3">
              학습 가이드
            </h3>
            <ul className="space-y-2 text-base text-gray-700">
              <li className="flex items-start gap-3">
                <span className="text-[var(--navy-deep)] font-bold">1.</span>
                <span>강의를 집중해서 시청하고 중요 내용을 메모하세요.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--navy-deep)] font-bold">2.</span>
                <span>실무에 바로 적용할 수 있는 내용들을 정리하세요.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[var(--navy-deep)] font-bold">3.</span>
                <span>궁금한 사항은 문의하기를 통해 질문해주세요.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Notice */}
        <div className="mt-6 bg-yellow-50 border-2 border-yellow-200 rounded-xl p-5">
          <h4 className="font-semibold text-[var(--navy-deep)] mb-2 text-base">
            주의사항
          </h4>
          <p className="text-gray-700 text-base">
            교육 내용은 공유지분토지 중개 실무를 위한 것으로, 무단 배포 및 공유를 금지합니다.
          </p>
        </div>
      </main>
    </div>
  );
}
