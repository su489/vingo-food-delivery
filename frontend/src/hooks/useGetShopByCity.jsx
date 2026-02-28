
import React from 'react'
import axios from "axios"
import { useEffect } from 'react'
import serverUrl from '../config/api'
import { useDispatch, useSelector } from 'react-redux'
import { setShopInMyCity } from '../redux/userSlice'

const useGetShopByCity = () => {
    const dispatch = useDispatch()
    const { currentCity } = useSelector(state => state.user)
    useEffect(() => {
        const fetchShop = async () => {
            try {
                const result = await axios.get(`${serverUrl}/api/shop/get-by-city/${currentCity}`,
                    { withCredentials: true })
                dispatch(setShopInMyCity(result?.data))
                console.log(result?.data)
            } catch (error) {
                console.log(error)
            }
        }
        fetchShop()
    }, [currentCity])


}

export default useGetShopByCity