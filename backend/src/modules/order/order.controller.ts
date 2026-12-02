import { Request, Response } from "express";
import { catchAsync } from "../../utils/catch-async.js";
import { orderService } from "./order.container.js";
import { sendResponse } from "../../utils/send-response.js";

export const createOrderController = catchAsync(
  async (req: Request, res: Response) => {
    const order = await orderService.createOrder(req.user.id, req.body);

    sendResponse({
      res,
      statusCode: 201,
      message: "Order created successfully",
      data: order,
    });
  },
);

export const getMyOrdersController = catchAsync(
  async (req: Request, res: Response) => {
    const order = await orderService.getMyOrders(req.user.id);

    sendResponse({
      res,
      statusCode: 200,
      message: "Order fetched successfully",
      data: order,
    });
  },
);

export const cancelOrderController = catchAsync(
  async (req: Request, res: Response) => {
    const order = await orderService.cancelOrder(
      req.user.id,
      req.params.orderId as string,
    );

    sendResponse({
      res,
      statusCode: 200,
      message: "Order cancelled successfully",
      data: order,
    });
  },
);

export const updateOrderStatusController = catchAsync(
  async (req: Request, res: Response) => {
    const order = await orderService.updateOrderStatus(
      req.params.orderId as string,
      req.body.status,
    );

    sendResponse({
      res,
      statusCode: 200,
      message: "Order Status updated Successfully",
      data: order,
    });
  },
);
