import Login from "./Login";
import Feed from "./Feed";
import { Routes, Route } from "react-router-dom";
import Protected from "./Protected";
import { useNavigate, BrowserRouter } from "react-router-dom";
import Explore from "./Explore";
import Search from "./Search";
import SnackbarP from "./Contexts/SnackBarContext";
export default function App() {
  return (
    <SnackbarP>
      <BrowserRouter>
        {" "}
        <Routes>
          <Route
            path="/"
            element={
              <Protected>
                <Feed />
              </Protected>
            }
          ></Route>
          <Route path="/login" element={<Login></Login>}></Route>
          <Route
            path="/explore"
            element={
              <Protected>
                <Explore />
              </Protected>
            }
          ></Route>
          <Route
            path="/search"
            element={
              <Protected>
                <Search />
              </Protected>
            }
          ></Route>
        </Routes>
      </BrowserRouter>
    </SnackbarP>
  );
}
