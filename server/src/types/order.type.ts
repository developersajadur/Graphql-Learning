export type TCreateOrderInput = {
  userId: string;
  products: {
    id: string;
    quantity: number;
  }[];
};