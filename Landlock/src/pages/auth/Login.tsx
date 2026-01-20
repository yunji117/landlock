import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { setAuth } = useAuth()

  return (
    <div className="max-w-md mx-auto mt-20">
      <h1 className="text-xl font-bold mb-4 ">로그인</h1>

      <button
        className="w-full bg-blue-600 text-white py-2 rounded"
        onClick={() =>
          setAuth({ isLogin: true, role: 'user' }) // mock
        }
      >
        로그인
      </button>
    </div>
  )
}
