import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface SignupForm {
  username: string
  password: string
  rrnFront: string
  realtorNumber: string
  businessNumber: string
  businessAddress: string
}

export default function Signup() {
  const navigate = useNavigate()

  const [form, setForm] = useState<SignupForm>({
    username: '',
    password: '',
    rrnFront: '',
    realtorNumber: '',
    businessNumber: '',
    businessAddress: '',
  })

  const isValid =
    form.username &&
    form.password &&
    form.rrnFront &&
    form.realtorNumber &&
    form.businessNumber &&
    form.businessAddress

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!isValid) return

    // TODO: 실제 회원가입 API 연동 위치
    console.log('회원가입 데이터:', form)

    alert('회원가입이 완료되었습니다. 로그인 해주세요.')
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white p-6 rounded-lg shadow">
        <h1 className="text-xl font-semibold text-gray-900 mb-6">
          회원가입
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 아이디 */}
          <div>
            <label className="block text-sm mb-1">아이디</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* 비밀번호 */}
          <div>
            <label className="block text-sm mb-1">비밀번호</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* 주민번호 앞자리 */}
          <div>
            <label className="block text-sm mb-1">
              주민등록번호 앞자리
            </label>
            <input
              name="rrnFront"
              value={form.rrnFront}
              onChange={handleChange}
              placeholder="예: 900101"
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* 공인중개사 등록번호 */}
          <div>
            <label className="block text-sm mb-1">
              공인중개사 등록번호
            </label>
            <input
              name="realtorNumber"
              value={form.realtorNumber}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* 사업자번호 */}
          <div>
            <label className="block text-sm mb-1">사업자번호</label>
            <input
              name="businessNumber"
              value={form.businessNumber}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* 사업장 주소 */}
          <div>
            <label className="block text-sm mb-1">사업장 주소</label>
            <input
              name="businessAddress"
              value={form.businessAddress}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2"
            />
          </div>

          {/* 버튼 영역 */}
          <button
            type="submit"
            disabled={!isValid}
            className={`w-full py-2 rounded text-white ${
              isValid
                ? 'bg-[#1E2F4F]'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            회원가입
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full text-sm text-gray-600 mt-2"
          >
            이미 계정이 있으신가요? 로그인
          </button>
        </form>
      </div>
    </div>
  )
}
