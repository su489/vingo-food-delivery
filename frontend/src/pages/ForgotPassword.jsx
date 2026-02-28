import React from 'react'
import { useState } from 'react';
import axios from "axios"
import { IoArrowBack } from "react-icons/io5";
import { useNavigate } from 'react-router-dom';
import serverUrl from '../config/api';
import { ClipLoader } from 'react-spinners';


const ForgotPassword = () => {
const navigate = useNavigate()

    const [step, setStep] = useState(1)
    const [email, setEmail] = useState("")
    const [otp, setOtp] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [err, setErr] = useState("")
    const [loading, setLoading] = useState(false)
    


    const handleSendOtp = async () => {
        setLoading(true)
        try {
            const result = await axios.post(`${serverUrl}/api/auth/send-otp`, { email },
                { withCredentials: true })
            console.log(result?.data)
            setErr("")
            setStep(2)
            setLoading(false)
        } catch (error) {
            setErr(error?.response?.data?.message)
            setLoading(false)
        }
    }


    const handleVerifyOtp = async () => {
        setLoading(true)
        try {
            const result = await axios.post(`${serverUrl}/api/auth/verify-otp`, { email, otp },
                { withCredentials: true })
            console.log(result)
            setErr("")
            setStep(3)
            setLoading(false)
        } catch (error) {
            setErr(error?.response?.data?.message)
        }
    }




    const handleResetPassword = async () => {
        if (newPassword != confirmPassword) {
            return null
        }
        setLoading(true)
        try {
            const result = await axios.post(`${serverUrl}/api/auth/reset-password`, { email, newPassword },
                { withCredentials: true })
            setErr("")
            console.log(result)
            setLoading(false)
            navigate("/signin")
        } catch (error) {
            setErr(error?.response?.data?.message)
            setLoading(false)
        }
    }





    return (
        <div className='flex items-center justify-center min-h-screen p-4 bg-[#fff9f6]'>

            <div className='bg-white rounded-xl shadow-lg w-full max-w-md p-8'>
                <div className='flex items-center cursor-pointer gap-4 mb-4 '>
                    <IoArrowBack size={30} className='text-[#ff4d2d]' onClick={() => navigate("/signin")} />
                    <h1 className='text-2xl font-bold text-center'>Forgot Password</h1>
                </div>
                {
                    step == 1
                    &&
                    <div>
                        <div className='mb-6'>
                            <label htmlFor="email" className='block text-gray-700 font-medium mb-1'>Email</label>
                            <input type="email" className='w-full border-[1px] border-gray-200 rounded-lg px-3 py-2 focus:outline-none'
                                placeholder='Enter Your Email'
                                onChange={(e) => setEmail(e.target.value)}
                                value={email} />
                        </div>
                        <button className={`w-full font-semibold py-2 rounded-lg transition duration-200 bg-[#ff4d2d]
                                text-white   hover:bg-[#e64323] cursor-pointer`}  onClick={handleSendOtp}>
                            {loading ? <ClipLoader size={20} color="white" /> : "Send otp"}
                        </button>
                        {err && <p className='text-red-500 text-center my-[10px]'>*{err}</p>}
                    </div>
                }
                {
                    step == 2
                    &&
                    <div>
                        <div className='mb-6'>
                            <label htmlFor="email" className='block text-gray-700 font-medium mb-1'>Enter Otp
                            </label>
                            <input type="email" className='w-full border-[1px] border-gray-200 rounded-lg px-3 py-2
                        focus:outline-none'  placeholder="Enter Otp" onChange={(e) => setOtp(e.target.value)} value={otp} />
                        </div>

                        <button className={`w-full font-semibold py-2 rounded-lg transition duration-200 bg-[#ff4d2d]
                          text-white hover:bg-[#e64323] cursor-pointer`} onClick={handleVerifyOtp} >
                            {loading ? <ClipLoader size={20} color="white" /> : "Verify Otp"}
                        </button>
                        {err && <p className='text-red-500 text-center my-[10px]'>*{err}</p>}
                    </div>
                }
                {
                    step == 3
                    &&
                    <div>
                        <div className='mb-6'>
                            <label htmlFor="newPassword" className='block text-gray-700 font-medium mb-1'>
                                New Password
                            </label>
                            <input type="email" className='w-full border-[1px] border-gray-200 rounded-lg px-3 py-2
                        focus:outline-none'  placeholder=" Enter New Password" onChange={(e) => setNewPassword(e.target.value)} value={newPassword} />
                        </div>

                        <div className='mb-6'>
                            <label htmlFor="ConfirmPassword" className='block text-gray-700 font-medium mb-1'>
                                Confirm Password</label>
                            <input type="email" className='w-full border-[1px] border-gray-200 rounded-lg px-3 py-2
                        focus:outline-none'  placeholder="Enter Confirm Password" onChange={(e) => setConfirmPassword(e.target.value)} value={confirmPassword} />
                        </div>
                        <button className={`w-full font-semibold py-2 rounded-lg transition duration-200 bg-[#ff4d2d]
                          text-white hover:bg-[#e64323] cursor-pointer`} onClick={handleResetPassword}>
                            {loading ? <ClipLoader size={20} color="white" /> : "Reset Password"}
                        </button>
                        {err && <p className='text-red-500 text-center my-[10px]'>*{err}</p>}
                    </div>
                }
            </div>
        </div>
    )
}

export default ForgotPassword