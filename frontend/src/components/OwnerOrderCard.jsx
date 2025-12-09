import React from 'react'
import { useState } from 'react'
import axios from 'axios'
import { MdPhone } from "react-icons/md"

import { serverUrl } from "../App"
import { updateOrdersStatus } from '../redux/userSlice'
import { useDispatch } from 'react-redux'

const OwnerOrderCard = ({ data }) => {

  console.log("shoporders", data)
  const [availableBoys, setAvailableBoys] = useState([])

  const dispatch = useDispatch()

  

  const handleUpdateStatus = async (orderId, shopId, status) => {
    try {
      const result = await axios.post(`${serverUrl}/api/order/update-status/${orderId}/${shopId}`,
        { status }, { withCredentials: true })
      dispatch(updateOrdersStatus({ orderId, shopId, status }))
      console.log(result?.data)
      setAvailableBoys(result?.data?.availableBoys)

    } catch (error) {
      if (error.response) {
        console.error("❌ Server Error:", error.response.data);
        console.error("🔢 Status Code:", error.response.status);
      }
    }
  }



  return (
    <div className="bg-white rounded-lg shadow p-4 space-y-4">
      <div>
        <h2 className='text-lg font-semibold text-gray-800'>{data?.user?.fullName}</h2>
        <p className='text-sm text-gray-500'>{data?.user?.email}</p>
        <p className='flex items-center gap-2 text-sm text-gray-600 mt-1'><MdPhone />
          <span>{data?.user?.mobile}</span></p>
        {data?.paymentMethod == 'online' ? 
        <p>payment:{data?.payment ? "true" : "false"}</p> 
        :<p className='gap-2 text-sm text-gray-600'>Payment Method:{data?.paymentMethod}</p>}
      </div>

      <div className='flex items-start gap-2 text-gray-600 text-sm flex-col'>
        <p>{data?.deliveryAddress?.text}</p>
        <p> Lat:{data?.deliveryAddress?.latitude}, 
        Lon:{data?.deliveryAddress?.longitude}</p>
      </div>

      <div className='flex space-x-4 overflow-x-auto pb-2'>
        {data?.shopOrders?.map((order) =>
          order?.shopOrderItems?.map((item, index) => (
            <div
              key={index}
              className='flex-shrink-0 w-40 border rounded-lg p-2 flex flex-col items-center'
            >
              <img
                src={item?.item?.image}       // ✅ Correct image path
                alt={item?.item?.name || 'item image'}  // ✅ Accessibility
                className='w-full h-24 object-cover rounded'
              />
              <p className='text-sm font-semibold mt-1 text-center'>
                {item?.item?.name}
              </p>
              <p className='text-xs text-gray-500 text-center'>
                Qty: {item?.quantity} × ₹{item?.item?.price}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="flex justify-between items-center mt-auto pt-3 border-t border-gray-100">
        <span className='text-sm'>
          Status:
          <span className='font-semibold capitalize'>
            {data?.shopOrders?.[0]?.status}
          </span>
        </span>

        <select
          value={data?.shopOrders?.[0]?.status}
          className='rounded-md border px-3 py-1 text-sm focus:outline-none focus-ring-2 border-[#4444d2d] text-[#ff4d2d]'
          onChange={(e) =>
            handleUpdateStatus(
              data?._id,
              data?.shopOrders?.[0]?.shop?._id,
              e.target.value
            )
          }
        >
          <option value=''>Change</option>
          <option value='pending'>Pending</option>
          <option value='preparing'>Preparing</option>
          <option value='out of delivery'>Out of Delivery</option>
        </select>
      </div>

      {/* ✅ Condition */}
      {data?.shopOrders?.[0]?.status === "out of delivery" && (
        <div className='mt-3 p-2 border rounded-lg text-sm bg-orange-50'>
          {data?.shopOrders?.[0]?.assignedDeliveryBoy ? (
            <p>Assigned Delivery Boy:</p>
          ) : (
            <p>Available Delivery Boys:</p>
          )}

          {availableBoys?.length > 0 ? (
            availableBoys.map((b, index) => (
              <div key={index} className='text-gray-800'>
                {b?.fullName} - {b?.mobile}
              </div>
            ))
          ) : data?.shopOrders?.[0]?.assignedDeliveryBoy ? (
            <div>
              {data?.shopOrders?.[0]?.assignedDeliveryBoy?.fullName} -
              {data?.shopOrders?.[0]?.assignedDeliveryBoy?.mobile}
            </div>
          ) : (
            <div>Waiting for delivery boy to accept</div>
          )}
        </div>
      )}

      <div className='text-right font-bold text-gray-800 text-sm'>
        Total: {data?.shopOrders?.[0]?.subtotal}
      </div>
    </div>
  )
}

export default OwnerOrderCard