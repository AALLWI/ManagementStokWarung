import { RouterProvider, createBrowserRouter } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Products from "./pages/Products";
import Overview from "./pages/Overview";
import Sales from "./pages/Sales";
import Expirations from "./pages/Expirations";

const router = createBrowserRouter([{ path: "/", element: <MainLayout />, children: [
  { index: true, element: <Overview /> },
  { path: "products", element: <Products /> },
  { path: "sales", element: <Sales /> },
  { path: "expirations", element: <Expirations /> },
  { path: "*", element: <Overview /> },
] }]);
export default function App() { return <RouterProvider router={router} /> }
