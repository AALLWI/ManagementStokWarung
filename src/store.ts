import { configureStore } from "@reduxjs/toolkit";
import dashboardReducer from "./features/dashboard/dashboardSlice";
import darkModeReducer from "./features/darkMode/darkModeSlice";
import shopReducer, { saveShop } from "./features/shop/shopSlice";
import toastReducer from "./features/shop/toastSlice";

export const store = configureStore({ reducer: { dashboard: dashboardReducer, darkMode: darkModeReducer, shop: shopReducer, toast: toastReducer } });
store.subscribe(() => saveShop(store.getState().shop));

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
