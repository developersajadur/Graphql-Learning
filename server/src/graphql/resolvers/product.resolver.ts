import { prisma } from "../../shared/prisma"


export const productResolvers = {
    Query: {
        products: async() => {
            return await prisma.product.findMany();
        }
    },

    Mutation: {
        createProduct: async (_:any, args: {title: string, description: string, price: number}) => {
            const { price } = args;
            if (price <= 0) {
                throw new Error("Price must be greater than zero");
            }
            return await prisma.product.create({
                data: args
            })
        }
    }
}