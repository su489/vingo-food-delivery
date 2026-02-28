import React from 'react'
import ClipLoader from "react-spinners/ClipLoader";
import { useState } from 'react'
import Nav from './Nav'
import { useSelector } from 'react-redux'
import { useEffect } from 'react'
import axios from 'axios'
import serverUrl from '../config/api';
import DeliveryBoyTracking from './DeliveryBoyTracking'
import { ResponsiveContainer } from 'recharts'
import { BarChart } from 'recharts'
import { CartesianGrid } from 'recharts'
import { Tooltip } from 'recharts'
import { Bar } from 'recharts'
import { XAxis, YAxis } from 'recharts'





const DeliveryBoy = () => {
  const { userData, socket } = useSelector(state => state.user)
  const [currentOrder, setCurrentOrder] = useState()
  const [otp, setOtp] = useState("")
  const [deliveryBoyLocation, setDeliveryBoyLocation] = useState({})
  const [showOtpBox, setShowOtpBox] = useState(false)
  const [availableAssignments, setAvailableAssignments] = useState(null)
  const [todayDeliveries, setTodayDeliveries] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")


  useEffect(() => {
    if (!socket || userData.role !== "deliveryBoy") return;
    let watchId;

    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          console.log("Got location ✅:", latitude, longitude);

          setDeliveryBoyLocation({ lat: latitude, lon: longitude });

          socket.emit("updateLocation", {
            latitude,
            longitude,
            userId: userData._id,
          });
        },
        (error) => {
          console.log("Error getting location:", error);
        },
        {
          enableHighAccuracy: true,
        }
      );
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [socket, userData]);


  const ratePerDelivery = 50;
  const totalEarning = todayDeliveries.reduce((sum, d) => sum + d.count * ratePerDelivery, 0)



  const getAssignments = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-assignments`,
        { withCredentials: true })
      setAvailableAssignments(result?.data)
      console.log("assignment", result?.data)
    } catch (error) {
      console.log(error)
    }
  }





  const getCurrentOrder = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-current-order`,
        { withCredentials: true })
      setCurrentOrder(result?.data)
    } catch (error) {
      console.log(error)
    }
  }
  console.log("Current Order:", currentOrder);
  console.log("Customer Address:", currentOrder?.deliveryAddress);




  

  const acceptOrder = async (assignmentId) => {
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/accept-order/${assignmentId}`,
        {},
        { withCredentials: true }   // <-- yeh yahan hoga
      );
      console.log("acceptorder", result?.data);
      await getCurrentOrder();
    } catch (error) {
      console.log(error);
    }
  };





  const sendOtp = async () => {
    setLoading(true)
    try {
      const result = await axios.post(`${serverUrl}/api/order/send-delivery-otp`,
        {
          orderId: currentOrder.id,
          shopOrderId: currentOrder.shopOrder._id
        },
        { withCredentials: true })
      console.log("ORDER ID: ", currentOrder.id);
      console.log("SHOP ORDER ID: ", currentOrder.shopOrder._id);

      setLoading(false)
      console.log(result?.data)
      setShowOtpBox(true)
    } catch (error) {
      console.log(error)
      setLoading(false)
    }
  }




  const verifyOtp = async () => {
    setMessage("")
    try {
      const result = await axios.post(
        `${serverUrl}/api/order/verify-delivery-otp`,
        {
          orderId: currentOrder?.id,                 // <-- correct always
          shopOrderId: currentOrder?.shopOrder?._id, // <-- correct always
          otp
        },
        { withCredentials: true }
      );
      setShowOtpBox(true)
      console.log(result?.data)
      setMessage(result?.data?.message)
      location.reload()
    } catch (error) {
      console.log(error)
    }
  }






  const handleTodayDeliveries = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/order/get-today-deliveries`,
        { withCredentials: true })
      console.log(result?.data)
      setTodayDeliveries(result?.data?.stats || []);
    } catch (error) {
      console.log(error)
    }
  }





  useEffect(() => {
    socket?.on('newAssignment', (data) => {
      if (data?.sentTo == userData._id) {
        setAvailableAssignments(prev => [...prev, data])
      }
    })
    return () => {
      socket?.off("newAssignment")
    }
  }, [socket, userData?._id])





  useEffect(() => {
    getAssignments()
    getCurrentOrder()
    handleTodayDeliveries()
  }, [])

  return (
    <div className='w-screen min-h-screen flex flex-col gap-5 items-center bg-[#fff9f6] overflow-y-auto'>
      <Nav />
      <div className='w-full max-w-[800px] flex flex-col gap-5 items-center'>
        <div className='bg-white rounded-2xl shadow-md p-5 flex justify-between items-center 
        w-[90%] border border-orange-100'>
          <h1 className='text-xl font-bold text-[#ff452d]'>Welcome,{userData?.fullName}</h1>
          <p className='text-[#ff4d2d] '><span className='font-semibold'>Latitude:</span>{deliveryBoyLocation?.lat},

            <span className='font-semibold'>Longitude:</span>{deliveryBoyLocation?.lon}</p>
        </div>
        <div className='bg-white rounded-2xl shadow-md p-5 w-[90%] mb-6 border border-orange-100'>
          <h1 className='text-lg font-bold mb-3 text-[#ff4d2d]'>Today Deliveries</h1>
          <ResponsiveContainer width='100%' height={200}>
            <BarChart data={todayDeliveries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} />
              <YAxis dataKey="count" allowDecimals={false} />
              <Tooltip formatter={(value) => [value, "orders"]} labelFormatter={(label) => `${label}:00`} />
              <Bar dataKey="count" fill='#ff4d2d' />
            </BarChart>
          </ResponsiveContainer>

          <div className='max-w-sm mx-auto mt-6 p-6 bg-white rounded-2xl shadow-lg text-center'>
            <h1 className='text-xl font-semibold text-gray-800 mb-2'>Today’s Earning</h1>
            <span className='text-3xl font-bold text-green-600'>{totalEarning}</span>
          </div>
        </div>


        {!currentOrder && <div className='bg-white ronded-2xl p-5 shadow-md w-[90%] border border-orange-100'>
          <h1 className='text-lg font-bold mb-4 flex items-center gap-2'>Available Orders</h1>
          <div className='space-y-4'>
            {availableAssignments?.length > 0 ?
              (
                availableAssignments?.map((a, index) => (
                  <div className='border rounded-lg p-4 flex justify-between items-center' key={index}>
                    <div>
                      <p className='text-sm font-semibold'>{a?.shopName}</p>
                      <p className='text-sm text-gray-500'><span>Address:</span>{a?.deliveryAddress.text}</p>
                      <p className='text-xs text-gray-400'>{a?.item?.length} items | {a?.subtotal}</p>
                    </div>
                    <button className='bg-orange-500 text-white px-4 py-1 rounded-lg text-sm hover:bg-orange-600' onClick={() => {
                      console.log("FULL OBJECT:", a);
                      console.log("ID:", a.assignmentId);
                      acceptOrder(a.assignmentId);
                    }}
                    >Accept</button>
                  </div>
                ))
              ) : <p className='text-gray-400 text-sm'>No Available Orders</p>}
          </div>
        </div>}
        {currentOrder && <div className='bg-white ronded-2xl p-5 shadow-md w-[90%] border border-orange-100'>

          <h2>Current Order</h2>
          <div className='border rounded-lg p-4 mb-3'>
            <p className='font-semibold text-sm'>{currentOrder?.shopOrder?.shop.name}</p>
            <p className='text-sm text-gray-500'>{currentOrder?.deliveryAddress?.text}</p>
            <p className='text-xs text-gray-400'>{currentOrder?.shopOrder?.shopOrderitems?.length} items |
              {currentOrder?.shopOrder?.subtotal}</p>
          </div>

          <DeliveryBoyTracking data={{
            deliveryBoyLocation: deliveryBoyLocation || {
              lat: shopOrder.assignedDeliveryBoy.location.coordinates[1],
              lon: shopOrder.assignedDeliveryBoy.location.coordinates[0]
            },
            customerLocation: {
              lat: currentOrder.deliveryAddress.latitude,
              lon: currentOrder.deliveryAddress.longitude
            }
          }} />

          {!showOtpBox ? <button className='mt-4 w-full bg-green-500 text-white font-semibold py-2 px-4 rounded-xl 
          shadow-md hover:bg-green-600 active:scale-95 transition-all duration-200' onClick={sendOtp}>
            {loading ? <ClipLoader size={20} color="white" /> : "Mark as delivered"}
          </button> : <div className='mt-4 p-4 border-xl bg-gray-500'>
            <p className='text-sm font-semibold mb-2'>Enter Otp send to <span
              className='text-orange-500'>{currentOrder?.user?.fullName}</span></p>

            <input type="text" className='w-full border px-3 py-2 rounded-lg mb-3 
            focus:ouline-none focus:ring-2 focus:ring-orange-400' placeholder='Enter OTP' onChange={(e) => setOtp(e.target.value)} value={otp} />
            {message && <p className='text-center text-green-400'>{message}</p>}

            <button className='w-full bg-orange-500 text-white py-2 rounded-lg font-semibold
             hover:bg-orange-600 tansition-all' onClick={verifyOtp}>Submit all</button>
          </div>}

        </div>}
      </div>
    </div>
  )
}

export default DeliveryBoy