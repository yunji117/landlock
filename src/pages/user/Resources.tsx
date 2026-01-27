import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Download, ArrowLeft } from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import Header from '../../components/common/Header';

interface Resource {
  id: string;
  title: string;
  description: string;
  fileName: string;
  fileData: string;
  fileSize: string;
  fileType: string;
  createdAt: string;
}

export default function Resources() {
  const navigate = useNavigate();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'resources'));
      const resourcesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Resource[];

      // 클라이언트에서 날짜 기준 정렬
      resourcesData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setResources(resourcesData);
    } catch (error) {
      console.error('자료 로드 실패:', error);
      alert('자료 목록을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (resource: Resource) => {
    try {
      // Base64 데이터를 Blob으로 변환하여 다운로드
      const base64Data = resource.fileData.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: resource.fileData.split(';')[0].split(':')[1] });
      
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = resource.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('다운로드 실패:', error);
      alert('파일 다운로드에 실패했습니다.');
    }
  };

  const formatFileType = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toUpperCase();
    return extension || 'FILE';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="자료실" />
      
      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8">
        <button
          onClick={() => navigate('/user')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-bold text-[var(--navy-deep)] mb-2">
            중개 실무 자료
          </h2>
          <p className="text-gray-600 text-base">
            공유지분토지 중개에 필요한 각종 서식과 자료를 다운로드할 수 있습니다
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mb-4"></div>
            <p className="text-gray-600">자료 목록을 불러오는 중...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-base">등록된 자료가 없습니다.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {resources.map((resource) => (
              <div
                key={resource.id}
                className="bg-white rounded-xl shadow-sm border-2 border-gray-200 hover:border-[var(--navy-deep)] transition-all"
              >
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-7 h-7 text-[var(--navy-deep)]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="font-bold text-[var(--navy-deep)] text-lg">
                          {resource.title}
                        </h3>
                        <span className="flex-shrink-0 bg-gray-100 text-gray-700 px-3 py-1 rounded text-xs font-semibold">
                          {resource.fileType || formatFileType(resource.fileName)}
                        </span>
                      </div>

                      <p className="text-gray-600 text-base mb-3">
                        {resource.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{resource.fileSize}</span>
                          <span>•</span>
                          <span>{new Date(resource.createdAt).toLocaleDateString()}</span>
                        </div>

                        <button
                          onClick={() => handleDownload(resource)}
                          className="bg-[var(--navy-deep)] text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[var(--navy-light)] transition-colors flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          다운로드
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-5">
          <h4 className="font-semibold text-[var(--navy-deep)] mb-2 text-base">
            자료 이용 안내
          </h4>
          <ul className="text-gray-700 text-base space-y-1 list-disc list-inside">
            <li>자료는 교육 수료 공인중개사의 업무 목적으로만 사용 가능합니다.</li>
            <li>무단 배포 및 상업적 이용을 금지합니다.</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
