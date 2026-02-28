import React from 'react'
import { useState } from 'react';
import { FaRegEye } from "react-icons/fa";
import { FaRegEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from 'react-router-dom'
import axios from "axios"
import serverUrl from '../config/api';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../../firebase';
import { ClipLoader } from "react-spinners"
import { setUserData } from '../redux/userSlice';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';




const SignUp = () => {
  const primaryColor = "#ff4d2d";
  const hoverColor = "#e64323";
  const bgColor = "#fff9f6";
  const borderColor = "#ddd";


  const navigate = useNavigate()
  const [fullName, setFullname] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [mobile, setMobile] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState("user")
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState("")
 

  const dispatch = useDispatch()

        const userData = useSelector((state) => state.user.userData);
      console.log("USERDATA REDUX:", userData);

  const handleSignUp = async () => {
    setLoading(true)
    try {

      const result = await axios.post(`${serverUrl}/api/auth/signup`,
        { fullName, email, password, mobile, role },
        { withCredentials: true });
        console.log("API RESPONSE:", result.data);
       dispatch(setUserData(result?.data))
      navigate("/")
        console.log("SERVER URL:", serverUrl);  // 👈 YAHAN
         console.log("Signup clicked");          // 👈 extra confirm

     
      console.log(result)
      setErr("")
      setLoading(false)
    } catch (error) {
      setErr(error?.response?.data?.message)
    }
  }






  const handleGoogleAuth = async () => {
    if (!mobile) {
      return setErr("Mobile no is required")
    }
    const provider = new GoogleAuthProvider()
    const result = await signInWithPopup(auth, provider)
    try {
      const { data } = await axios.post(`${serverUrl}/api/auth/google-auth`, {
        fullName: result.user.displayName,
        email: result.user.email,
        role,
        mobile
      }, { withCredentials: true })
      dispatch(setUserData(data))
      console.log(data)
    } catch (error) {
      console.log(error)
    }

  }








  return (
    <div className='min-h-screen  w-full flex items-center justify-center  p-4'
      style={{ backgroundColor: bgColor }}>

      <div className={'bg-white rounded-xl  w-full max-w-md p-8 border-[1px]'} 
        style={{ border: `1px solid ${borderColor}` }}>
        <h1 className={'text-3xl font-bold mb-2'} style={{ color: primaryColor }}>Vingo</h1>
        <p className='text-gray-600 mb-8'>Create your account to get started with delicious
          food deliveries</p>



        {/*fullName*/}
        <div className='mb-4'>
          <label htmlFor='fUllName' className=' block text-gray-600  font-medium mb-1'>Full Name</label>
          <input type="text" placeholder="Enter Your Full Name" className='w-full border px-3 py-2 focus:outline-none focus:border-orange-500'
            style={{ border: `1px solid ${borderColor}` }} onChange={(e) => setFullname(e.target.value)} value={fullName} required />
        </div>

        {/* email */}

        <div className='mb-4'>
          <label htmlFor='email' className=' block text-gray-600  font-medium mb-1'>Email</label>
          <input type="email" placeholder="Enter Your Email" className='w-full border px-3 py-2 focus:outline-none focus:border-orange-500'
            style={{ border: `1px solid ${borderColor}` }} onChange={(e) => setEmail(e.target.value)} value={email} required />
        </div>

        {/* mobile */}

        <div className='mb-4'>
          <label htmlFor='mobile' className=' block text-gray-600  font-medium mb-1'>Mobile</label>
          <input type="number" placeholder="Enter Your Mobile Number" className='w-full border px-3 py-2 focus:outline-none focus:border-orange-500'
            style={{ border: `1px solid ${borderColor}` }} onChange={(e) => setMobile(e.target.value)} value={mobile} required />
        </div>

        {/* password */}

        <div className='mb-4'>
          <label htmlFor='password' className=' block text-gray-600  font-medium mb-1'>Password</label>
          <div className='relative'>
            <input type={`${showPassword ? "text" : "password"}`} placeholder="Enter Your Password" className='w-full border px-3 py-2 focus:outline-none focus:border-orange-500'
              style={{ border: `1px solid ${borderColor}` }} onChange={(e) => setPassword(e.target.value)} value={password} required />
            <button onClick={() => setShowPassword(prev => !prev)} className='absolute right-3 top-[14px] text-gray-500 '>{!showPassword ? <FaRegEye /> : <FaRegEyeSlash />}</button>
          </div>
        </div>

        {/* Role */}
        <div className='mb-4'>
          <label htmlFor='fUllName' className=' block text-gray-600  font-medium mb-1'>Role</label>
          <div className='flex gap-2 '>
            {["user", "owner", "deliveryBoy"].map((r) => (
             
              <button className='flex-1 border rounded-lg px-3 py-2 text-center font-medium transition-colors'
               key={r}
                onClick={() => setRole(r)}
                style={role == r ?
                  { backgroundColor: primaryColor, color: "white" } :
                  { border: `1px solid ${primaryColor}`, color: "#333" }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <button 
         type="button" 
        className={`w-full font-semibold py-2 rounded-lg px-4 transition duration-200 bg-[#ff4d2d]
         text-white hover:bg-[#64323] cursor-pointer`} onClick={handleSignUp} disabled={loading}>
          {loading ? <ClipLoader size={20} color='white' /> : "Sign Up"}
        </button>
        {err && <p className='text-red-500 text-center my-[10px]'>*{err}</p>}

        <button className='w-full mt-4 flex items-center justify-center gap-2 border rounded-lg px-4 py-2 
         transition duration-200 border-gray-400 hover:bg-gray-600' onClick={handleGoogleAuth}>
          <FcGoogle size={20} />
          <span>Sign up with Google</span>
        </button>
        <p className='text-center mt-4 cursor-pointer' 
        onClick={() => navigate('/signin')}> Already have an account ?<span className='text-[#ff4d2d]'>Sign In</span></p>



      </div>
    </div>
  )
}

export default SignUp