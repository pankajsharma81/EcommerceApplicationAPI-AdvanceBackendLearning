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
