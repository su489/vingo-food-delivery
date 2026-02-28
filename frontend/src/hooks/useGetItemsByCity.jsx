import axios from 'axios'
import { useDispatch } from 'react-redux'
import { useEffect } from 'react'
import serverUrl from '../config/api'
import { setItemsInMyCity, setUserData } from '../redux/userSlice'
import { useSelector } from 'react-redux'


function useGetItemsByCity() {
    const dispatch = useDispatch()
    const { currentCity } = useSelector(state => state.user)
    useEffect(() => {
        const fetchItems = async () => {
            try {
                const result = await axios.get(`${serverUrl}/api/item/get-by-city/${ currentCity }`,{ withCredentials: true })
                dispatch(setItemsInMyCity(result?.data))
                console.log("🟢 User Dashboard Response:", result?.data);
                console.log(result?.data)

            } catch (error) {
                console.log(error)
            }
        }
        fetchItems()
    }, [currentCity])
}

export default useGetItemsByCity