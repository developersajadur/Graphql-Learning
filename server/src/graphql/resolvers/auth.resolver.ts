import { prisma } from "../../shared/prisma";
import { generateToken } from "../../utils/jwt";
import bycrypt from "bcryptjs";



export const authResolvers = {
    Mutation: {
        createUser: async (_:any, args: {name: string, email: string, password: string}) => {
            const { name, email, password } = args;
            const existingUser = await prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                throw new Error("User already exists");
            }

            const hashedPassword = await bycrypt.hash(password, process.env.BCRYPT_SALT_ROUNDS ? Number(process.env.BCRYPT_SALT_ROUNDS) : 10);

            const user = await prisma.user.create({
                data: { name, email, password: hashedPassword },
            });

            const token = generateToken(user.id);
            return { token, user };
        },

        login: async (_:any, args: {email: string, password: string}) => {
            const { email, password } = args;
            const user = await prisma.user.findUnique({where: {email}});
            if (!user) {
                throw new Error("User not found");
            }

        const isPasswordValid = await bycrypt.compare(password, user.password);
        if (!isPasswordValid){
            throw new Error("Invalid password");
        }
        const token = generateToken(user.id);
        return { token, user };
        }
    }
}