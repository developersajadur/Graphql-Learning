import {gql} from "apollo-server-express";

export const typeDefs = gql`
type User {
    id: ID!
    name: String!
    email: String!
    orders: [Order]
}

type Product {
    id: ID!
    title: String!
    description: String
    price: Float!
}

type Order {
    id: ID!
    user: User!
    quantity: Int!
    product: Product!
}

type AuthResponse {
    token: String!
    user: User!
  }

type Query {
    users: [User]
    products: [Product]
    orders: [Order]
}


type Mutation {
    createUser(name: String!, email: String!, password: String!): AuthResponse!
    login(email: String!, password: String!): AuthResponse!
    createProduct(title: String!, description: String, price: Float!): Product!
    createOrder(userId: ID!, productId: ID!, quantity: Int!): Order!
}
`