import { useState, useEffect } from "react";
import { register, login } from "./api/authApi";
import { useNavigate } from "react-router-dom";
export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [handle, setHandle] = useState("");

  async function handle_auth() {
    try {
      if (!isLogin) {
        const data = await register(email, password, handle);

        localStorage.setItem("token", data.token);
        navigate("/");
        console.log;
      } else {
        const data = await login(email, password);

        localStorage.setItem("token", data.token);
        navigate("/");
      }
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div>
      <p>{isLogin ? "Login" : "Register"}</p>
      {!isLogin && (
        <input
          type="text"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
        />
      )}
      <br />
      <input
        type="email"
        placeholder="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br></br>
      <input
        type="password"
        placeholder="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      ></input>
      <p
        onClick={() => {
          setIsLogin(!isLogin);
        }}
      >
        toggle
      </p>
      <button
        onClick={() => {
          handle_auth();
        }}
      >
        Submit
      </button>
    </div>
  );
}
