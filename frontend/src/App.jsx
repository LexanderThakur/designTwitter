import Login from "./Login";
import Home from "./Home";
import { Routes, Route } from "react-router-dom";
import Protected from "./Protected";
import { useNavigate } from "react-router-dom";
export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Protected>
            <Home></Home>
          </Protected>
        }
      ></Route>
      <Route path="/login" element={<Login></Login>}></Route>
    </Routes>
  );
}
