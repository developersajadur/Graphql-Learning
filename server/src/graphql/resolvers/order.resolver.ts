import { prisma } from "../../shared/prisma";
import { TCreateOrderInput } from "../../types/order.type";

export const orderResolvers = {
  Query: {
    orders: async () => {
      return await prisma.order.findMany({
        include: {
          user: true,
          product: true,
        },
      });
    },
  },

  Mutation: {
    createOrder: async (_: any, args: TCreateOrderInput) => {
      const { userId, products } = args;

      // Validate empty products
      if (!products.length) {
        throw new Error("Products are required");
      }

      // Validate quantities first
      const invalidProducts = products.filter(
        (product) => product.quantity <= 0,
      );

      if (invalidProducts.length > 0) {
        throw new Error(
          `Invalid quantity for products: ${invalidProducts
            .map((p) => p.id)
            .join(", ")}`,
        );
      }

      // Run queries in parallel
      const [user, dbProducts] = await Promise.all([
        prisma.user.findUnique({
          where: { id: userId },
          select: { id: true },
        }),

        prisma.product.findMany({
          where: {
            id: {
              in: products.map((p) => p.id),
            },
          },
          select: {
            id: true,
            stock: true,
            name: true,
          },
        }),
      ]);

      // User validation
      if (!user) {
        throw new Error("User not found");
      }

      // Product map for O(1) lookup
      const productMap = new Map(
        dbProducts.map((product) => [product.id, product]),
      );

      // Missing product check
      const missingProducts = products.filter(
        (product) => !productMap.has(product.id),
      );

      if (missingProducts.length > 0) {
        throw new Error(
          `Products not found: ${missingProducts.map((p) => p.id).join(", ")}`,
        );
      }

      // Stock validation
      const outOfStockProducts = products.filter((product) => {
        const dbProduct = productMap.get(product.id);

        return dbProduct && dbProduct.stock < product.quantity;
      });

      if (outOfStockProducts.length > 0) {
        throw new Error(
          `Insufficient stock for: ${outOfStockProducts
            .map((p) => {
              const dbProduct = productMap.get(p.id);

              return `${dbProduct?.name} (requested: ${p.quantity})`;
            })
            .join(", ")}`,
        );
      }

      // Transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create orders
        const orders = await Promise.all(
          products.map((product) =>
            tx.order.create({
              data: {
                userId,
                productId: product.id,
                stock: product.quantity,
              },
            }),
          ),
        );

        // Update stock
        await Promise.all(
          products.map((product) =>
            tx.product.update({
              where: {
                id: product.id,
              },
              data: {
                stock: {
                  decrement: product.quantity,
                },
              },
            }),
          ),
        );

        return orders;
      });

      return result;
    },
  },
};
