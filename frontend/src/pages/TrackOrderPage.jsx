import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import serverUrl from '../config/api'
import axios from 'axios'
import { IoIosArrowRoundBack } from 'react-icons/io'
import DeliveryBoyTracking from '../components/DeliveryBoyTracking'
import { useSelector } from 'react-redux'


const TrackOrderPage = () => {
const { orderId } = useParams()
  console.log("orderId:", orderId);

  const navigate = useNavigate()
  const { socket } = useSelector(state => state.user)
  const [currentOrder, setCurrentOrder] = useState()
  const [liveLocations, setLiveLocations] = useState({})
  

  

  const handleGetOrder = async () => {
    try {
       console.log("orderId:", orderId);
      const result = await axios.get(`${serverUrl}/api/order/get-order-by-id/${orderId}`, { withCredentials: true })
      setCurrentOrder(result?.data)
      console.log(result?.data)
    } catch (error) {
      console.log(error)
    }
  }


  useEffect(() => {
    socket.on('updateDeliveryLocation', ({ deliveryBoyId, latitude, longitude }) => {
      setLiveLocations(prev => ({
        ...prev, [deliveryBoyId]: { lat: latitude, lon: longitude }
      }))
    })
  }, [socket])



  useEffect(() => {
    handleGetOrder()
  }, [orderId])


  return (
    <div className='max-w-4xl mx-auto p-4 flex flex-col gap-6'>
      <div
        className='relative flex items-center gap-4 top-[20px] left-[20px] z-[10px] mb-[10px]'
        onClick={() => navigate("/")}
      >
        <IoIosArrowRoundBack size={35} className='text-[#ff4d2d]' />
        <h1 className='text-2xl font-bold md:text-center'>Track Order</h1>
      </div>

      {currentOrder?.shopOrders?.map((shopOrder, index) => (
        <div
          className='bg-white p-4 rounded-2xl shadow-md border border-orange-500 space-y-4'
          key={index}
        >
          <div>
            <p className='text-red '>{shopOrder?.shop?.name}</p>
            <p className='font-semibold'>
              <span className='font-semibold'>Items: </span>
              {shopOrder?.shopOrderItems?.map(i => i.name).join(", ")}
            </p>
            <p>
              <span className='font-semibold'>SubTotal: </span>
              {shopOrder?.subtotal}
            </p>
            <p className='mt-6'>
              <span className='font-semibold'>Delivery address: </span>
              {currentOrder?.deliveryAddress?.text}
            </p>
          </div>

          {shopOrder?.status !== "delivered" ? (
            <>
              <h2 className='font-semibold text-lg'>Delivery Boy</h2>
              {shopOrder?.assignedDeliveryBoy ? (
                <div className='text-sm text-gray-700'>
                  <p className='font-semibold'>
                    <span>Delivery Boy Name: </span>
                    {shopOrder?.assignedDeliveryBoy?.fullName}
                  </p>
                  <p className='font-semibold'>
                    <span>Delivery Boy Contact No.: </span>
                    {shopOrder?.assignedDeliveryBoy?.mobile}
                  </p>
                </div>
              ) : (
                <p className='font-semibold'>Delivery Boy is not assigned yet</p>
              )}
            </>
          ) : (
            <p className='text-green-600 font-semibold text-lg'>Delivered</p>
          )}

          {(shopOrder?.assignedDeliveryBoy && shopOrder?.status != "delivered") && (
            <div className='h-[400px] w-full rounded-2xl overflow-hidden shadow-md'>
              <DeliveryBoyTracking
                data={{
                  deliveryBoyLocation: liveLocations[shopOrder.assignedDeliveryBoy._id] || {
                    lat: shopOrder?.assignedDeliveryBoy?.location.coordinates[1],
                    lon: shopOrder?.assignedDeliveryBoy?.location.coordinates[0],
                  },
                  customerLocation: {
                    lat: currentOrder?.deliveryAddress?.latitude,
                    lon: currentOrder?.deliveryAddress?.longitude,
                  },
                }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default TrackOrderPage
