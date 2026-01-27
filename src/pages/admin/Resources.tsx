import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Upload, Trash2, Plus, X, ArrowLeft, Edit } from 'lucide-react';
import { collection, getDocs, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import AdminLayout from '../../layouts/AdminLayout';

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

export default function AdminResources() {
  const navigate = useNavigate();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    file: null as File | null
  });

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
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileType = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toUpperCase();
    return extension || 'FILE';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, file: e.target.files[0] });
    }
  };

  const handleUpload = async () => {
    if (!formData.title || !formData.description) {
      alert('제목과 설명을 입력해주세요.');
      return;
    }

    // 수정 모드이고 새 파일이 없는 경우
    if (editingResource && !formData.file) {
      setUploading(true);
      try {
        await updateDoc(doc(db, 'resources', editingResource.id), {
          title: formData.title,
          description: formData.description
        });

        alert('자료가 수정되었습니다.');
        setShowUploadModal(false);
        setEditingResource(null);
        setFormData({ title: '', description: '', file: null });
        fetchResources();
      } catch (error) {
        console.error('수정 실패:', error);
        alert('자료 수정에 실패했습니다.');
      } finally {
        setUploading(false);
      }
      return;
    }

    if (!formData.file) {
      alert('파일을 선택해주세요.');
      return;
    }

    // 파일 크기 제한 (5MB)
    if (formData.file.size > 5 * 1024 * 1024) {
      alert('파일 크기는 5MB 이하여야 합니다.');
      return;
    }

    setUploading(true);
    try {
      // 파일을 Base64로 변환
      const fileData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(formData.file!);
      });

      if (editingResource) {
        // 수정 모드
        await updateDoc(doc(db, 'resources', editingResource.id), {
          title: formData.title,
          description: formData.description,
          fileName: formData.file.name,
          fileData,
          fileSize: formatFileSize(formData.file.size),
          fileType: getFileType(formData.file.name)
        });
        alert('자료가 수정되었습니다.');
      } else {
        // 등록 모드
        await addDoc(collection(db, 'resources'), {
          title: formData.title,
          description: formData.description,
          fileName: formData.file.name,
          fileData,
          fileSize: formatFileSize(formData.file.size),
          fileType: getFileType(formData.file.name),
          createdAt: new Date().toISOString()
        });
        alert('자료가 등록되었습니다.');
      }

      setShowUploadModal(false);
      setEditingResource(null);
      setFormData({ title: '', description: '', file: null });
      fetchResources();
    } catch (error) {
      console.error('업로드 실패:', error);
      alert('파일 업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (resource: Resource) => {
    if (!confirm('이 자료를 삭제하시겠습니까?')) return;

    try {
      await deleteDoc(doc(db, 'resources', resource.id));
      alert('자료가 삭제되었습니다.');
      fetchResources();
    } catch (error) {
      console.error('삭제 실패:', error);
      alert('자료 삭제에 실패했습니다.');
    }
  };

  const handleEdit = (resource: Resource) => {
    setEditingResource(resource);
    setFormData({
      title: resource.title,
      description: resource.description,
      file: null
    });
    setShowUploadModal(true);
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          대시보드로
        </button>

        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">자료실 관리</h1>
            <p className="mt-2 text-gray-600">중개 실무 자료를 등록하고 관리합니다</p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 justify-center"
          >
            <Plus className="w-5 h-5" />
            자료 등록
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mb-4"></div>
            <p className="text-gray-600">자료 목록을 불러오는 중...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">등록된 자료가 없습니다.</p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
            >
              첫 자료 등록하기
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {resources.map((resource) => (
              <div
                key={resource.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                      {resource.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3">
                      {resource.description}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <FileText className="w-4 h-4" />
                      <span>{resource.fileName}</span>
                      <span>•</span>
                      <span>{resource.fileType}</span>
                      <span>•</span>
                      <span>{resource.fileSize}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 ml-4">
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {new Date(resource.createdAt).toLocaleDateString('ko-KR', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit'
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(resource)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="수정"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(resource)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="삭제"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 업로드 모달 */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingResource ? '자료 수정' : '자료 등록'}
                </h2>
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setEditingResource(null);
                    setFormData({ title: '', description: '', file: null });
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    제목 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="예: 공유지분토지 중개 계약서 양식"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    설명 <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="자료에 대한 설명을 입력하세요"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    파일 {!editingResource && <span className="text-red-500">*</span>}
                    {editingResource && <span className="text-gray-500 text-xs ml-2">(변경하지 않으려면 비워두세요)</span>}
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                    >
                      파일 선택
                    </label>
                    {formData.file && (
                      <p className="mt-2 text-sm text-gray-600">
                        {formData.file.name} ({formatFileSize(formData.file.size)})
                      </p>
                    )}
                    {editingResource && !formData.file && (
                      <p className="mt-2 text-sm text-gray-500">
                        현재 파일: {editingResource.fileName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setEditingResource(null);
                    setFormData({ title: '', description: '', file: null });
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  disabled={uploading}
                >
                  취소
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {uploading ? '처리 중...' : editingResource ? '수정' : '등록'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
