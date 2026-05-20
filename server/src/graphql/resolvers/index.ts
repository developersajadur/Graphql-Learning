import { authResolvers } from "./auth.resolver";
import { productResolvers } from "./product.resolver";
import { orderResolvers } from "./order.resolver";

export const resolvers = [
  authResolvers,
  productResolvers,
  orderResolvers,
];