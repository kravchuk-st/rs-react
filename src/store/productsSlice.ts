import { createSlice } from '@reduxjs/toolkit';
import products from '../data/products.json';
import type { ProductsState } from '../types';

const initialState: ProductsState = {
  items: products,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
});

export default productsSlice.reducer;
