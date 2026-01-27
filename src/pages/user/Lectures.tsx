import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Clock, ArrowLeft } from 'lucide-react';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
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

export default function Lectures() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);
  const [userGeneration, setUserGeneration] = useState<string>('');

  useEffect(() => {
    fetchUserGenerationAndLectures();
  }, []);

  const fetchUserGenerationAndLectures = async () => {
    if (!auth.user) return;

    try {
      setLoading(true);

      // 사용자 정보에서 기수 가져오기
      const userDocRef = doc(db, 'users', auth.user.uid);
      const userDocSnap = await getDoc(userDocRef);

      let generation = '';
      if (userDocSnap.exists()) {
        const userData = userDocSnap.data();
        generation = userData.generation || '';
        setUserGeneration(generation);
        console.log('사용자 기수:', generation);
      } else {
        console.log('사용자 정보 없음');
      }

      // 강의 가져오기 (generation이 없으면 모든 강의 표시)
      let lecturesQuery;
      if (generation) {
        lecturesQuery = query(
          collection(db, 'lectures'),
          where('generation', '==', generation)
        );
      } else {
        // generation이 없으면 모든 강의 표시
        lecturesQuery = query(collection(db, 'lectures'));
      }
      
      const lecturesSnapshot = await getDocs(lecturesQuery);
      console.log('가져온 강의 수:', lecturesSnapshot.docs.length);
      
      const lecturesData = lecturesSnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('강의 데이터:', { id: doc.id, ...data });
        return {
          id: doc.id,
          ...data
        };
      }) as Lecture[];

      // order 기준으로 정렬
      lecturesData.sort((a, b) => (a.order || 0) - (b.order || 0));

      setLectures(lecturesData);
    } catch (error) {
      console.error('강의 데이터 로드 실패:', error);
      alert('강의 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleWatchLecture = (lectureId: string) => {
    navigate(`/lectures/${lectureId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="강의" />
      
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        <button
          onClick={() => navigate('/user')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        {/* Header Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-[var(--navy-deep)] mb-2">
            {userGeneration ? `${userGeneration}기 교육 강의` : '교육 강의'}
          </h2>
          <p className="text-gray-600 text-base">
            총 {lectures.length}개의 강의가 제공됩니다
          </p>
          {!userGeneration && (
            <p className="text-sm text-orange-600 mt-2">
              * 기수 정보가 없어 모든 강의를 표시합니다. 관리자에게 문의하세요.
            </p>
          )}
        </div>

        {/* Lectures List */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mb-4"></div>
            <p className="text-gray-600">강의 목록을 불러오는 중...</p>
          </div>
        ) : lectures.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <p className="text-gray-600 text-base">
              현재 수강 가능한 강의가 없습니다.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {lectures.map((lecture, index) => (
              <div
                key={lecture.id}
                className="bg-white rounded-xl shadow-sm border-2 border-gray-200 hover:border-[var(--navy-deep)] transition-all overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start gap-6">
                    {/* Lecture Number */}
                    <div className="flex-shrink-0 w-16 h-16 bg-[var(--navy-deep)] rounded-xl flex items-center justify-center">
                      <span className="text-white font-bold text-2xl">
                        {index + 1}
                      </span>
                    </div>

                    {/* Lecture Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <h3 className="font-bold text-[var(--navy-deep)] text-lg leading-snug">
                          {lecture.title}
                        </h3>
                        <span className="flex-shrink-0 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                          {lecture.generation || '미지정'}
                        </span>
                      </div>

                      <p className="text-gray-600 text-base mb-4 line-clamp-2">
                        {lecture.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span className="text-base">{lecture.duration}</span>
                        </div>

                        <button
                          onClick={() => handleWatchLecture(lecture.id)}
                          className="bg-[var(--navy-deep)] text-white px-6 py-3 rounded-lg font-semibold text-base hover:bg-[var(--navy-light)] transition-colors flex items-center gap-2"
                        >
                          <Play className="w-5 h-5" />
                          강의 시청
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Notice */}
        <div className="mt-8 bg-blue-50 border-2 border-blue-200 rounded-xl p-5">
          <h4 className="font-semibold text-[var(--navy-deep)] mb-2 text-base">
            수강 안내
          </h4>
          <ul className="text-gray-700 text-base space-y-1 list-disc list-inside">
            <li>강의는 소속 기수에 해당하는 내용만 시청 가능합니다.</li>
            <li>강의 중 궁금한 사항은 문의하기를 통해 질문해주세요.</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
