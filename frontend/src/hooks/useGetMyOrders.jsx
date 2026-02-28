import { useDispatch } from "react-redux"
import { setMyOrders } from "../redux/userSlice"
import { useSelector } from "react-redux"
import { useEffect } from "react"
import axios from "axios"
import serverUrl from "../config/api"



function useGetMyOrders() {
    const dispatch = useDispatch()
    const { userData } = useSelector(state => state.user)

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const result = await axios.get(`${serverUrl}/api/order/my-orders`,
                    { withCredentials: true })
                dispatch(setMyOrders(result?.data))
                console.log("fetchorders",result?.data)

            } catch (error) {
                console.log(error)
            }
        }
        fetchOrders()
    }, [userData])
}
export default useGetMyOrders