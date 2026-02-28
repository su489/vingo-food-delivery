import React, { useEffect } from 'react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { IoIosArrowRoundBack } from 'react-icons/io'
import { IoLocationSharp, IoSearchOutline } from 'react-icons/io5'
import { TbCurrentLocation } from 'react-icons/tb'
import { MapContainer } from 'react-leaflet'
import { useSelector } from 'react-redux'
import { TileLayer } from 'react-leaflet'
import { Marker } from 'react-leaflet'
import "leaflet/dist/leaflet.css"
import { useMap } from "react-leaflet";
import { setLocation } from '../redux/mapSlice'
import axios from "axios"
import { MdDeliveryDining } from "react-icons/md"
import { setAddress } from '../redux/mapSlice'
import { FaMobileScreenButton } from 'react-icons/fa6'
import { FaCreditCard } from 'react-icons/fa'
import serverUrl from '../config/api'
import { addMyOrder } from '../redux/userSlice'





function RecenterMap({ location }) {
  if (location.lat && location.lon) {
    const map = useMap()
    map.setView([location.lat, location.lon], 16, { animate: true })
  }
  return null
}


const CheckOut = () => {

  const [paymentMethod, setPaymentMethod] = useState("cod")
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const apiKey = import.meta.env.VITE_GEOAPIKEY
  const { location, address } = useSelector(state => state.map)
  const { cartItems, totalAmount, userData } = useSelector(state => state.user)
  const [addressInput, setAddressInput] = useState("")
  const deliveryFee = totalAmount > 500 ? 0 : 40
  const AmountWithDeliveryFee = (totalAmount + deliveryFee)





  const onDragEnd = (e) => {
    console.log(e.target._latlng)
    const { lat, lng } = e.target._latlng
    dispatch(setLocation({ lat, lon: lng }))
    getAddressByLatLng(lat, lng)
  }


  const getCurrentLocation = () => {
    const latitude = userData.location.coordinates[1]
    const longitude = userData.location.coordinates[0]
    dispatch(setLocation({ lat: latitude, lon: longitude }))
    getAddressByLatLng(latitude, longitude)

  }



  const getAddressByLatLng = async (lat, lng) => {
    try {

      const result = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lng}&format=json&apiKey=${apiKey}`)
      console.log(result?.data?.results[0].address_line2)
      dispatch(setAddress(result?.data?.results[0].address_line2))
    } catch (error) {
      console.log(error)

    }
  }

  const getLatlngByAddress = async () => {
    try {
      const result = await axios.get(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(addressInput)}&apiKey=${apiKey}`)
      const { lat, lon } = result.data.features[0].properties
      dispatch(setLocation({ lat, lon }))
    } catch (error) {
      console.log(error)
    }
  }




  const handlePlaceOrder = async () => {
    try {
      const result = await axios.post(`${serverUrl}/api/order/place-order`, {
        paymentMethod,
        deliveryAddress: {
          text: addressInput,
          latitude: location.lat,
          longitude: location.lon
        },
        totalAmount:AmountWithDeliveryFee,
        cartItems
      }, { withCredentials: true })

      if (paymentMethod == "cod") {
        dispatch(addMyOrder(result.data))
        navigate("/order-placed")
      } else {
        const orderId = result.data.orderId
        const razorOrder = result.data.razorOrder
        openRazorpayWindow(orderId, razorOrder)
      }
    } catch (err) {
       console.log(err.response?.data || err.message)
    }
  }



  const openRazorpayWindow = (orderId, razorOrder) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: razorOrder.amount,
      currency: "INR",
      name: "Vingo",
      description: "Food Delivery Website",
      order_id: razorOrder.id,
      handler: async function (response) {
        try {
          const result = await axios.post(`${serverUrl}/api/order/verify-payment`, {
            razorpay_payment_id: response.razor_payment_id,orderId
          }, { withCredentials: true })
          dispatch(addMyOrder(result.data))
          navigate("/order-placed")
        } catch (error) {
          console.log(error)
        }
      }
    }
    const rzp = new window.Razorpay(options)
    rzp.open()
  }


  useEffect(() => {
    setAddressInput(address)
  }, [address])



  return (
    <div className='min-w-screen bg-[#fff9f6] flex items-center justify-center p-6'>
      <div className='absolute top-[20px] left-[20px] z-[10]' onClick={() => navigate("/")}>
        <IoIosArrowRoundBack size={35} className='text-[#ff4d2d]' />
      </div>

      <div className='w-full max-w-[900px] bg-white rounded-2xl shadow-xl p-6 space-y-6'>
        <h1 className='text-2xl font-bold text-gray-800'>Checkout</h1>

        <section>
          <h2 className='text-lg font-semibold mb-2 flex items-center gap-2 text-gray-800'><IoLocationSharp
            className='text-[#ff4d2d]' />Delivery Location</h2>

          <div className='flex gap-2 mb-3'>
            <input type="text" className=' flex-1  bg-gray-300 rounded-lg p-2 text-sm
            focus:outline-none focus:ring-[#ff4d2d]' placeholder='Enter your Delivery Address..' value={addressInput} onChange={(e) => setAddressInput(e.target.value)} />
            <button className='bg-[#ff4d2d] hover:bg-[#e64526] text-white px-3 rounded-lg flex items-center justify-center' onClick={getLatlngByAddress}><IoSearchOutline /></button>
            <button className='bg-blue-500 hover:bg-blue-600 text-white px-3 rounded-lg flex items-center justify-center' onClick={getCurrentLocation}><TbCurrentLocation /></button>
          </div>


          <div className='rounded-xl border overflow-hidden'>
            <div className='h-64 w-full flex items-center justify-center'>
              <MapContainer className={'w-full h-full'}
                center={[location?.lat, location?.lon]}
                zoom={16}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <RecenterMap location={location} />
                <Marker position={[location?.lat, location?.lon]} draggable eventHandlers={{ dragend: onDragEnd }} />
              </MapContainer>
            </div>
          </div>
        </section>

        <section>
          <h2 className='text-lg font-semibold mb-3 text-gray-800'>Payment Method</h2>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div className={`flex items-center  gap-3 rounded-xl border p-4 text-left transition ${paymentMethod === "cod" ?
              "border-[#ff4d2d] bg-orange-50 shadow" :
              "border-gray-200 hover:border-gray-300"}`} onClick={() => setPaymentMethod("cod")}>

              <span className='inline-flex h-10 w-10 items-center justify-center rounded-full bg-green-100'>
                <MdDeliveryDining className='text-green-500 text-xl' />
              </span>

              <div>
                <p className='font-medium text-gray-800'>Cash on Delivery</p>
                <p className='text-xs text-gray-500'>pay when your food arrives</p>
              </div>
            </div>

            <div className={`flex items-center  gap-3 rounded-xl border p-4 text-left transition ${paymentMethod === "online" ? "border-[#ff4d2d] bg-orange-50 shadow" :
              "border-gray-200 hover:border-gray-300"}`} onClick={() => setPaymentMethod("online")}>
              <span className='inline-flex h-10 w-10 items-center justify-center rounded-full bg-purple-100'>
                <FaMobileScreenButton className='text-purple-700 text-lg' />
              </span>

              <span className='inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-100'>
                <FaCreditCard className='text-purple-700 text-lg' />
              </span>
              <div>
                <p className='font-medium text-gray-800'>UPI/Credit/Debit Card</p>
                <p className='text-xs text-gray-500'>Pay Securely Online</p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className='text-lg font-semibold text-gray-800 mb-3'>Order Summery</h2>
          <div className='rounded-xl bg-gray-50 p-4 space-y-2'>
            {cartItems?.map((item, index) => (
              <div key={index} className='flex justify-between items-center text-gray-700 text-sm'>
                <span>{item.name}x{item.quantity}</span>
                <span>{item.price * item.quantity}</span>
              </div>
            ))}
            <hr className='border-gray-200 my-2' />
            <div className='flex justify-between font-medium text-gray-800'>
              <span>Subtotal</span>
              <span>{totalAmount}</span>
            </div>
            <div className='flex justify-between text-gray-700'>
              <span>Deliver Fee</span>
              <span>{deliveryFee == 0 ? "Free" : deliveryFee}</span>
            </div>
            <div className='flex justify-between text-lg font-bold text-[#ff4d2d] pt-2'>
              <span>Total</span>
              <span>{AmountWithDeliveryFee}</span>
            </div>
          </div>
        </section>
        <button className='w-full bg-[#ff4d2d] hover:bg-[#e646526] text-white py-3 rounded-xl font-semibold' onClick={handlePlaceOrder}>
          {paymentMethod === "cod" ? "Place Order" : "Pay & Place Order"}</button>

      </div>
    </div>
  )
}

export default CheckOut