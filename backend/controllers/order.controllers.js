import Shop from "../models/shop.model.js"
import Order from "../models/order.model.js"
import User from "../models/user.model.js"
import DeliveryAssignment from "../models/deliveryAssignment.model.js"
import { sendDeliveryOtpMail } from "../utils/mail.js"
import dotenv from "dotenv"

dotenv.config({ path: "./backend/.env" });
dotenv.config()




import Razorpay from "razorpay"


const instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});



export const placeOrder = async (req, res) => {
  try {
    const { cartItems, paymentMethod, deliveryAddress, totalAmount } = req.body
    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ message: "cart is empty" })
    }
    if (!deliveryAddress.text || !deliveryAddress.latitude || !deliveryAddress.longitude) {
      return res.status(400).json({ message: "send complete deliveryAddess" })
    }
    const groupItemsByShop = {}
    cartItems.forEach(item => {
      const shopId = item.shop
      if (!groupItemsByShop[shopId]) {
        groupItemsByShop[shopId] = []
      }
      groupItemsByShop[shopId].push(item)
    })
    const shopOrders = await Promise.all(Object.keys(groupItemsByShop).map(async (shopId) => {

      const shop = await Shop.findById(shopId).populate("owner")
      if (!shop) throw new Error(`Shop not found for ID ${shopId}`);

      const items = groupItemsByShop[shopId]
      const subtotal = items.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0)
      return {
        shop: shop._id,
        owner: shop.owner._id,
        subtotal,
        shopOrderItems: items.map((i) => ({
          item: i.id,
          price: i.price,
          quantity: i.quantity,
          name: i.name
        }))
      }
    }))

    if (paymentMethod == "online") {
      const razorOrder = await instance.orders.create({
        amount: Math.round(totalAmount) * 100,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`
      })

      const newOrder = await Order.create({
        user: req.userId,
        paymentMethod,
        deliveryAddress,
        totalAmount,
        shopOrders,
        razorpayOrderId: razorOrder.id,
        payment: false
      })
      return res.status(200).json({
        razorOrder,
        orderId: newOrder._id
      })
    }
    const newOrder = await Order.create({
      user: req.userId,
      paymentMethod,
      deliveryAddress,
      totalAmount,
      shopOrders,
    })
    await newOrder.populate("shopOrders.shopOrderItems.item", "name image price")
    await newOrder.populate("shopOrders.shop", "name")
    await newOrder.populate("shopOrders.owner", "name socketId")
    await newOrder.populate("user", "name email mobile")

    const io = req.app.get('io')
    if (io) {
      newOrder.shopOrders.forEach(shopOrder => {
        const ownerSocketId = shopOrder.owner.socketId
        if (ownerSocketId) {
          io.to(ownerSocketId).emit('newOrder', {
            _id: newOrder._id,
            paymentMethod: newOrder.paymentMethod,
            user: newOrder.user,
            shopOrders: shopOrder,
            createdAt: newOrder.createdAt,
            deliveryAddress: newOrder.deliveryAddress,
            payment: newOrder.payment
          })
        }
      })
    }
    return res.status(201).json({ newOrder })
  } catch (error) {
    console.error("PLACE ORDER ERROR:", error)
    return res.status(500).json({
      message: "place order error",
      error: error.message,
      error: error.stack
    })
  }
}








export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_payment_id, orderId } = req.body
    const payment = await instance.payments.fetch(razorpay_payment_id)
    if (!payment || payment.status !== "captured") {
      return res.status(400).json({ message: "payment not captured" })
    }
    const order = await Order.findById(orderId)
    if (!order) {
      return res.status(400).json({ messages: "order not found" })
    }
    order.payment = true
    order.razorpayPaymentId = razorpay_payment_id
    await order.save()
    await order.populate("shopOrders.shopOrderItems.item", "name image price")
    await order.populate("shopOrders.shop", "name")
    await order.populate("shopOrders.owner", "name socketId")
    await order.populate("user", "name email mobile")

    const io = req.app.get('io')
    if (io) {
      newOrder.shopOrders.forEach(shopOrder => {
        const ownerSocketId = shopOrder.owner.socketId
        if (ownerSocketId) {
          io.to(ownerSocketId).emit('newOrder', {
            _id: order._id,
            paymentMethod: order.paymentMethod,
            user: order.user,
            shopOrders: shopOrder,
            createdAt: order.createdAt,
            deliveryAddress: order.deliveryAddress,
            payment: order.payment
          })
        }
      })
    }
    return res.status(200).json({ order })
  } catch (error) {
    return res.status(500).json({ message: `verifyPayment  order error ${error}` })
  }
}






export const getMyOrders = async (req, res) => {
  try {
    const user = await User.findById(req.userId)  // ✅ findById instead of find
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.role === 'user') {
      const orders = await Order.find({ user: req.userId })
        .sort({ createdAt: -1 })
        .populate("shopOrders.shop", "name")
        .populate("shopOrders.owner", "name email mobile")
        .populate("shopOrders.shopOrderItems.item", 'name image price')

      return res.status(200).json(orders)
    }
    else if (user.role === 'owner') {
      const orders = await Order.find({ "shopOrders.owner": req.userId })
        .sort({ createdAt: -1 })
        .populate("user", "fullName email mobile")
        .populate("shopOrders.shop", "name")

        .populate("shopOrders.shopOrderItems.item", "name image price")
        .populate("shopOrders.assignedDeliveryBoy", "fullName mobile")

      const filteredOrders = orders.map(order => ({
        _id: order._id,
        paymentMethod: order.paymentMethod,
        user: order.user,
        shopOrders: order.shopOrders.filter(o => o.owner._id.toString() === req.userId),
        createdAt: order.createdAt,
        deliveryAddress: order.deliveryAddress,
        payment: order.payment
      }))
      return res.status(200).json(filteredOrders)
    }
  } catch (error) {
    return res.status(500).json({ message: `get User order error: ${error.message}` })
  }
}










export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId, shopId } = req.params;
    const { status } = req.body;

    const order = await Order.findById(orderId);
    console.log("Order Found:", order);
    const shopOrder = order.shopOrders.find(
      o => o.shop.toString() === shopId.toString()
    );

    if (!shopOrder) {
      return res.status(400).json({ message: "shop order not found" });
    }
    shopOrder.status = status;
    let deliveryBoysPayload = [];

    if (status === "out of delivery" && !shopOrder.assignment) {
      const { longitude, latitude } = order.deliveryAddress;

      const nearByDeliveryBoys = await User.find({
        role: "deliveryBoy",
        location: {
          $near: {
            $geometry: { type: "Point", coordinates: [Number(longitude), Number(latitude)] },
            $maxDistance: 5000,
          },
        },
      });
      const nearByIds = nearByDeliveryBoys.map(b => b._id);
      const busyIds = await DeliveryAssignment.find({
        assignTo: { $in: nearByIds },
        status: { $nin: ["broadcasted", "completed"] },
      }).distinct("assignedTo");

      const busyIdSet = new Set(busyIds.map(id => String(id)));
      const availableBoys = nearByDeliveryBoys.filter(b => !busyIdSet.has(String(b._id)));
      const candidates = availableBoys.map(b => b._id);

      if (!candidates.length) {
        await order.save();
        return res.json({
          message: "order status updated but there is no available delivery boy",
        });
      }
      const deliveryAssignment = await DeliveryAssignment.create({
        order: order._id,
        shop: shopOrder.shop,
        shopOrderId: shopOrder._id,
        broadcastedTo: candidates,
        status: "broadcasted",
      });
      shopOrder.assignedDeliveryBoy = deliveryAssignment.assignedTo;
      shopOrder.assignment = deliveryAssignment._id;
      deliveryBoysPayload = availableBoys.map(b => ({
        id: b._id,
        fullName: b.fullName,
        longitude: b.location.coordinates?.[0],
        latitude: b.location.coordinates?.[1],
        mobile: b.mobile,
      }))
      await deliveryAssignment.populate('order')
      await deliveryAssignment.populate('shop')

      const io = req.app.get('io')
      if (io) {
        availableBoys.forEach(b => {
          const boySocketId = b.socketId
          if (boySocketId) {
            io.to(boySocketId).emit('newAssignment', {
              sentTo: b._id,
              assignmentId: deliveryAssignment._id,
              orderId: deliveryAssignment.order._id,
              shopName: deliveryAssignment.shop.name,
              deliveryAddress: deliveryAssignment.order.deliveryAddress,
              items: deliveryAssignment.order.shopOrders.find(so => so._id.equals(deliveryAssignment.shopOrderId)).shopOrderItems || [],
              subtotal: deliveryAssignment.order.shopOrders.find(so => so._id.equals(deliveryAssignment.shopOrderId))?.subtotal
            })
          }
        })
      }
    }
    await order.save();
    const updatedShopOrder = order.shopOrders.find(o => o.shop == shopId)
    await order.populate("shopOrders.shop", "name");
    await order.populate("shopOrders.assignedDeliveryBoy", "fullName email mobile");
    await order.populate("user", "socketId")

    const io = req.app.get('io')
    if (io) {
      const userSocketId = order.user.socketId
      if (userSocketId) {
        io.to(userSocketId).emit('update-status', {
          orderId: order._id,
          shopId: updatedShopOrder.shop._id,
          status: updatedShopOrder.status,
          userId: order.user._id
        })
      }
    }
    return res.status(200).json({
      shopOrder: updatedShopOrder,
      assignedDeliveryBoy: updatedShopOrder?.assignedDeliveryBoy,
      availableBoys: deliveryBoysPayload,
      assignment: updatedShopOrder?.assignment?._id,
    });
  } catch (error) {
    return res.status(500).json({ message: `update order error: ${error.message}` });
  }
};









{/*yahan tak hai bs */ }

export const getDeliveryBoyAssignment = async (req, res) => {
  try {
    const deliveryBoyId = req.userId
    console.log("DeliveryBoyID:", deliveryBoyId);

    const allAssignments = await DeliveryAssignment.find();
    console.log("All Assignments:", allAssignments);

    const assignments = await DeliveryAssignment.find({
      broadcastedTo: deliveryBoyId,
      status: "broadcasted",
    })
      .populate("order")
      .populate("shop")

    const formated = assignments.map(a => ({
      assignmentId: a._id,
      orderId: a.order._id,
      shopName: a.shop.name,
      deliveryAddress: a.order.deliveryAddress,
      items: a.order.shopOrders.find(so => so._id == a.shopOrderId)?.subtotal || 0
    }))
    return res.status(200).json(formated)
  } catch (error) {
    return res.status(500).json({ message: `get User order error ${error}` })
  }
}






export const acceptOrder = async (req, res) => {
  try {
    const { assignmentId } = req.params
    const assignment = await DeliveryAssignment.findById(assignmentId)

    if (!assignment) {
      return res.status(400).json({ message: "Assignment not found" })
    }

    if (assignment.status !== "broadcasted") {
      return res.status(400).json({ message: "Assignment is expired" })
    }

    // ✅ Optional: allow multiple active assignments
    // Only block if the user is already assigned to the SAME shopOrder
    const duplicateAssignment = await DeliveryAssignment.findOne({
      assignedTo: req.userId,
      shopOrderId: assignment.shopOrderId,
      status: { $nin: ["broadcasted", "completed"] }
    })

    if (duplicateAssignment) {
      return res.status(400).json({ message: "You are already assigned to this order" })
    }
        // Assign the order
    assignment.assignedTo = req.userId
    assignment.status = 'assigned'
    assignment.acceptedAt = new Date()
    await assignment.save()

    // Update the order
    const order = await Order.findById(assignment.order)
    if (!order) {
      return res.status(400).json({ message: "Order not found" })
    }
    const shopOrder = order.shopOrders.find(
      so => so._id.toString() === assignment.shopOrderId.toString()
    )
    if (shopOrder) {
      shopOrder.assignedDeliveryBoy = req.userId
    }
    await order.save()

    return res.status(200).json({ message: 'Order accepted successfully' })
  } catch (error) {
    return res.status(500).json({ message: `Accept order error: ${error.message}` })
  }
}






export const getCurrentOrder = async (req, res) => {
  try {
    const assignment = await DeliveryAssignment.findOne({
      assignedTo: req.userId,
      status: "assigned"
    })
      .populate("shop", "name")
      .populate("assignedTo", "fullName email mobile location")
      .populate({
        path: "order",
        populate: [{ path: "user", select: "fullName email location mobile" }]
      });

    if (!assignment) {
      return res.status(400).json({ message: "Assignment not found" });
    }

    if (!assignment.order) {
      return res.status(400).json({ message: "Order not found" });
    }

    if (!assignment.order.shopOrders || !Array.isArray(assignment.order.shopOrders)) {
      return res.status(400).json({ message: "shopOrders not found in this order" });
    }

    const shopOrder = assignment.order.shopOrders.find(
      so => String(so._id) === String(assignment.shopOrderId)
    );

    if (!shopOrder) {
      return res.status(400).json({ message: "Shop order not found" });
    }

    // Delivery Boy Location
    const deliveryBoyLocation = { lat: null, lon: null };
    if (assignment.assignedTo.location?.coordinates?.length === 2) {
      deliveryBoyLocation.lat = assignment.assignedTo.location.coordinates[1];
      deliveryBoyLocation.lon = assignment.assignedTo.location.coordinates[0];
    }

    // Customer Location (FIXED)
    const customerLocation = { lat: null, lon: null };
    if (assignment.order.deliveryAddress?.coordinates?.length === 2) {
      customerLocation.lat = assignment.order.deliveryAddress.coordinates[1];  // LAT
      customerLocation.lon = assignment.order.deliveryAddress.coordinates[0];  // LON
    }
    return res.status(200).json({
      id: assignment.order._id,
      user: assignment.order.user,
      shopOrder,
      deliveryBoyLocation,
      customerLocation,
      deliveryAddress: assignment.order.deliveryAddress
    });

  } catch (error) {
    return res.status(500).json({
      message: `Get current order error: ${error.message}`
    });
  }
};






export const getOrderById = async (req, res) => {
  try {

    const { orderId } = req.params
    const order = await Order.findById(orderId)
      .populate("user")
      .populate({
        path: "shopOrders.shop",
        model: "Shop"
      })
      .populate({
        path: "shopOrders.assignedDeliveryBoy",
        model: "User"
      })
      .populate({
        path: "shopOrders.shopOrderItems.item",
        model: "Item"
      })
      .lean()
    if (!order) {
      return res.status(400).json({ message: "order not found" })
    }
    return res.status(200).json(order)
  } catch (error) {
    return res.status(500).json({ message: `get by id ${error}` })
  }
}




export const sendDeliveryOtp = async (req, res) => {
  try {
    const { orderId, shopOrderId } = req.body;

    const order = await Order.findById(orderId).populate("user");
    const shopOrder = order?.shopOrders.id(shopOrderId);

    if (!order || !shopOrder) {
      return res.status(400).json({ message: "Enter valid order/shopOrderId" });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    shopOrder.deliveryOtp = otp;
    shopOrder.otpExpires = Date.now() + 5 * 60 * 1000;

    await order.save();
    await sendDeliveryOtpMail(order.user, otp);

    return res.status(200).json({
      message: `OTP sent successfully to ${order.user.fullName}`,
    });

  } catch (error) {
    return res.status(500).json({
      message: `Delivery OTP error: ${error.message}`,
    });
  }
};







export const verifyDeliveryOtp = async (req, res) => {
  try {
    const { orderId, shopOrderId, otp } = req.body
    const order = await Order.findById(orderId).populate("user")
    const shopOrder = order.shopOrders.id(shopOrderId)
    if (!order || !shopOrder) {
      return res.status(400).json({ message: "enter valid order/shopOrderId" })
    }
    if (
      shopOrder.deliveryOtp !== otp ||
      !shopOrder.otpExpires ||
      shopOrder.otpExpires < Date.now()
    ) {
      return res.status(400).json({ message: "Invalid/Expired OTP" })
    }
    shopOrder.status = 'delivered'
    shopOrder.deliveredAt = Date.now()
    await order.save()
    await DeliveryAssignment.deleteOne({
      shopOrderId: shopOrder._id,
      order: order._id,
      assignedTo: shopOrder.assignedDeliveryBoy
    })
    return res.status(200).json({ message: "Order Delivered Sccessfully" })
  } catch (error) {
    return res.status(500).json({ message: `verify delivery otp error ${error}` })
  }
}






export const getTodayDeliveries = async (req, res) => {
  try {
    const deliveryBoyId = req.userId;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const orders = await Order.find({
      "shopOrders.assignedDeliveryBoy": deliveryBoyId,
      "shopOrders.status": "delivered",
      "shopOrders.deliveredAt": { $gte: startOfDay }
    }).lean();
    let todayDeliveries = [];
    orders.forEach(order => {
      order.shopOrders.forEach(shopOrder => {
        if (
          shopOrder.assignedDeliveryBoy == deliveryBoyId &&
          shopOrder.status === "delivered" &&
          shopOrder.deliveredAt &&
          shopOrder.deliveredAt >= startOfDay
        ) {
          todayDeliveries.push(shopOrder);
        }
      });
    });

    // Build hourly stats
    let stats = {};
    todayDeliveries.forEach(shopOrder => {
      const hour = new Date(shopOrder.deliveredAt).getHours();
      stats[hour] = (stats[hour] || 0) + 1;
    })
    let formattedStats = Object.keys(stats).map(hour => ({
      hour: parseInt(hour),
      count: stats[hour]
    }))
    formattedStats.sort((a, b) => a.hour - b.hour);
    return res.status(200).json({
      deliveries: todayDeliveries,
      stats: formattedStats
    })
  } catch (error) {
    return res.status(500).json({ message: `today deliveries error ${error}` });
  }
};
  