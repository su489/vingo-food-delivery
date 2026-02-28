import React from 'react'
import { useState } from 'react'
import axios from "axios"
import serverUrl from '../config/api'
import { useNavigate, useParams } from 'react-router-dom'
import { useEffect } from 'react'
import { FaStore } from "react-icons/fa6"
import { FaLocationDot } from 'react-icons/fa6'
import { FaUtensils } from 'react-icons/fa6'
import FoodCard from '../components/FoodCard'
import { FaArrowLeft } from 'react-icons/fa'

const Shop = () => {

    const navigate = useNavigate()
    const { shopId } = useParams()
    console.log("shopId:", shopId);
    const [items, setItems] = useState([])
    const [shop, setShop] = useState([])

    const handleShop = async () => {
        try {
            const result = await axios.get(`${serverUrl}/api/item/get-by-shop/${shopId}`,
                { withCredentials: true })
            setShop(result?.data?.shop)
            setItems(result?.data?.items)
        } catch (error) {
            console.log("Error fetching shop:", error);
        }
    }
    useEffect(() => {
        if (!shopId) return;
        handleShop()
    }, [shopId])



    return (
        <div className='min-h-screen bg-gray-50'>
            <button className='absolute top-4 left-4 z-20 flex items-center gap-2 bg-black/50 hover:bg-black/70
           text-white px-3 py-2 rounded-full shadow transition' onClick={() => navigate('/')}>
                <FaArrowLeft />
                <span>Back</span>
            </button>



            {shop && <div className='relative w-full h-64 md:h-80 lg:h-96'>
                <img src={shop.image} alt="" className='w-full h-full object-cover' />
                <div className='absolute inset-0 bg-gradient-to-b from-black/70 to-black-30 flex flex-col 
                justify-center items-center text-center px-4'>
                    <FaStore className='text-red-500 text-4xl mb-3 drop-shadow-md' />
                    <h2 className='text-3xl md:text-5xl text-bold text-white drop-shadow-lg'>{shop.name}</h2>
                </div>
            </div>}

            <div className='flex items-center justify-center gap-[10px]'>
                <FaLocationDot size={16} color='red' />
                <p className='text-lg font-medium text-gray-500 mt-10px'>{shop.address}</p>
            </div>
            
            <div className='max-w-xl mx-auto px-6 py-10'>
                <h2 className=' flex items-center justify-center gap-3 text-3xl font-bold mb-10
                 text-gray-800'><FaUtensils className='color-red' />Our Menu</h2>
                {items.length > 0 ? (
                    <div>
                        {items.map((item) => (
                            <FoodCard data={item} />
                        ))}
                    </div>
                ) : <p>No items Available</p>}
            </div>
        </div>
    )
}

export default Shop