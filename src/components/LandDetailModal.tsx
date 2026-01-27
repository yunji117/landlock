import { useState, useEffect } from 'react';
import { X, MapPin, Users, FileText, DollarSign, MessageSquare, Clock } from 'lucide-react';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

interface Land {
  id: string;
  sido: string;
  sigungu: string;
  address: string;
  province?: string;
  city?: string;
  district?: string;
  area: string | number;
  purchasePrice: string | number;
  salePrice: string | number;
  sharedOwners: number;
  status: 'available' | 'reserved' | 'sold';
  createdAt?: string;
  registeredAt?: string;
  memos?: Memo[];
  transactionHistory?: TransactionComment[];
}

interface Memo {
  id: string;
  text: string;
  author: string;
  authorEmail: string;
  createdAt: string;
}

interface TransactionComment {
  id: string;
  text: string;
  author: string;
  authorEmail: string;
  createdAt: string;
}

interface LandDetailModalProps {
  landId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function LandDetailModal({ landId, isOpen, onClose }: LandDetailModalProps) {
  const { auth } = useAuth();
  const [land, setLand] = useState<Land | null>(null);
  const [loading, setLoading] = useState(true);
  const [newMemo, setNewMemo] = useState('');
  const [newTransaction, setNewTransaction] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && landId) {
      fetchLandDetail();
    }
  }, [isOpen, landId]);

  const fetchLandDetail = async () => {
    try {
      setLoading(true);
      const landRef = doc(db, 'lands', landId);
      const landSnap = await getDoc(landRef);
      
      if (landSnap.exists()) {
        setLand({
          id: landSnap.id,
          ...landSnap.data()
        } as Land);
      } else {
        alert('토지 정보를 찾을 수 없습니다.');
        onClose();
      }
    } catch (error) {
      console.error('토지 정보 로드 실패:', error);
      alert('토지 정보를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMemo = async () => {
    if (!newMemo.trim() || !land || !auth.user) return;

    setSubmitting(true);
    try {
      // 사용자 정보 가져오기
      const userRef = doc(db, 'users', auth.user.uid);
      const userSnap = await getDoc(userRef);
      const userData = userSnap.data();
      
      const landRef = doc(db, 'lands', land.id);
      const memo: Memo = {
        id: Date.now().toString(),
        text: newMemo,
        author: userData?.businessName || auth.user.displayName || auth.user.email || '익명',
        authorEmail: auth.user.email || '',
        createdAt: new Date().toISOString()
      };

      await updateDoc(landRef, {
        memos: arrayUnion(memo)
      });

      setLand({
        ...land,
        memos: [...(land.memos || []), memo]
      });

      setNewMemo('');
      alert('메모가 추가되었습니다.');
    } catch (error) {
      console.error('메모 추가 실패:', error);
      alert('메모 추가에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMemo = async (memoId: string) => {
    if (!land || !auth.user) return;

    const memo = land.memos?.find(m => m.id === memoId);
    if (!memo || memo.authorEmail !== auth.user.email) {
      alert('본인이 작성한 메모만 삭제할 수 있습니다.');
      return;
    }

    if (!confirm('이 메모를 삭제하시겠습니까?')) return;

    try {
      const landRef = doc(db, 'lands', land.id);
      await updateDoc(landRef, {
        memos: arrayRemove(memo)
      });

      setLand({
        ...land,
        memos: land.memos?.filter(m => m.id !== memoId)
      });

      alert('메모가 삭제되었습니다.');
    } catch (error) {
      console.error('메모 삭제 실패:', error);
      alert('메모 삭제에 실패했습니다.');
    }
  };

  const handleAddTransaction = async () => {
    if (!newTransaction.trim() || !land || !auth.user) return;

    setSubmitting(true);
    try {
      // 사용자 정보 가져오기
      const userRef = doc(db, 'users', auth.user.uid);
      const userSnap = await getDoc(userRef);
      const userData = userSnap.data();
      
      const landRef = doc(db, 'lands', land.id);
      const transaction: TransactionComment = {
        id: Date.now().toString(),
        text: newTransaction,
        author: userData?.businessName || auth.user.displayName || auth.user.email || '익명',
        authorEmail: auth.user.email || '',
        createdAt: new Date().toISOString()
      };

      await updateDoc(landRef, {
        transactionHistory: arrayUnion(transaction)
      });

      setLand({
        ...land,
        transactionHistory: [...(land.transactionHistory || []), transaction]
      });

      setNewTransaction('');
      alert('거래이력이 추가되었습니다.');
    } catch (error) {
      console.error('거래이력 추가 실패:', error);
      alert('거래이력 추가에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    if (!land || !auth.user) return;

    const transaction = land.transactionHistory?.find(t => t.id === transactionId);
    if (!transaction || transaction.authorEmail !== auth.user.email) {
      alert('본인이 작성한 거래이력만 삭제할 수 있습니다.');
      return;
    }

    if (!confirm('이 거래이력을 삭제하시겠습니까?')) return;

    try {
      const landRef = doc(db, 'lands', land.id);
      await updateDoc(landRef, {
        transactionHistory: arrayRemove(transaction)
      });

      setLand({
        ...land,
        transactionHistory: land.transactionHistory?.filter(t => t.id !== transactionId)
      });

      alert('거래이력이 삭제되었습니다.');
    } catch (error) {
      console.error('거래이력 삭제 실패:', error);
      alert('거래이력 삭제에 실패했습니다.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">토지 상세 정보</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600"></div>
            <p className="mt-4 text-gray-600">토지 정보를 불러오는 중...</p>
          </div>
        ) : land ? (
          <div className="p-6 space-y-6">
            {/* 주소 */}
            <div className="pb-4 border-b">
              <p className="text-xl font-bold text-gray-900">
                {land.province || land.sido} {land.city || land.sigungu} {land.district} {land.address}
              </p>
            </div>

            {/* 정보 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">정보</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">매입가</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {typeof land.purchasePrice === 'number' 
                      ? land.purchasePrice.toLocaleString()
                      : parseInt(land.purchasePrice).toLocaleString()}원
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">판매가</p>
                  <p className="text-2xl font-bold text-green-600">
                    {typeof land.salePrice === 'number'
                      ? land.salePrice.toLocaleString()
                      : parseInt(land.salePrice).toLocaleString()}원
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">면적</span>
                  <span className="font-medium">
                    {(() => {
                      const areaValue = typeof land.area === 'string' 
                        ? parseFloat(land.area.replace(/[^0-9.]/g, ''))
                        : parseFloat(land.area);
                      return `${areaValue.toLocaleString()}㎡ (${(areaValue / 3.3058).toFixed(2)}평)`;
                    })()}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">공유자 수</span>
                  <span className="font-medium">{land.sharedOwners}명</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-600">등록일</span>
                  <span className="font-medium">
                    {new Date(land.createdAt || land.registeredAt || '').toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* 메모란 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">메모</h3>
              <div className="space-y-3 mb-4">
                {land.memos && land.memos.length > 0 ? (
                  land.memos.map((memo) => (
                    <div key={memo.id} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-900">{memo.author}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(memo.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {auth.user?.email === memo.authorEmail && (
                          <button
                            onClick={() => handleDeleteMemo(memo.id)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            삭제
                          </button>
                        )}
                      </div>
                      <p className="text-gray-700">{memo.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">작성된 메모가 없습니다.</p>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMemo}
                  onChange={(e) => setNewMemo(e.target.value)}
                  placeholder="메모를 입력하세요"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddMemo()}
                />
                <button
                  onClick={handleAddMemo}
                  disabled={submitting || !newMemo.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  추가
                </button>
              </div>
            </div>

            {/* 거래이력 */}
            <div>
              <h3 className="text-lg font-semibold mb-4">거래이력</h3>
              <div className="space-y-3 mb-4">
                {land.transactionHistory && land.transactionHistory.length > 0 ? (
                  land.transactionHistory.map((transaction) => (
                    <div key={transaction.id} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-900">{transaction.author}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(transaction.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {auth.user?.email === transaction.authorEmail && (
                          <button
                            onClick={() => handleDeleteTransaction(transaction.id)}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            삭제
                          </button>
                        )}
                      </div>
                      <p className="text-gray-700">{transaction.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">등록된 거래이력이 없습니다.</p>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTransaction}
                  onChange={(e) => setNewTransaction(e.target.value)}
                  placeholder="거래이력을 입력하세요"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTransaction()}
                />
                <button
                  onClick={handleAddTransaction}
                  disabled={submitting || !newTransaction.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  추가
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-gray-600">토지 정보를 찾을 수 없습니다.</p>
          </div>
        )}
      </div>
    </div>
  );
}
