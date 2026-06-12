import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import SeancePage from "./pages/Entrainement/SeancePage";
import Home from "./pages/Home/Home";
import HomeUser from "./pages/HomeUser/HomeUser";
import Signup from "./pages/SignUp/Signup";
import Login from "./pages/Login/Login";
import Header from "./components/Header/Header";
import HeaderUser from "./components/HeaderUser/HeaderUser";
import UserDashboard from "./pages/Dashboard/UserDashboard";
import ExercisePage from "./pages/ExercisePage/ExercisePage";
import Detection from "./pages/Detection/Detection";

const USER_PAGES = [
  "/HomeUser",
  "/homeuser",
  "/seance",
  "/dashboard",
  "/exercices",
  "/detection",
];

const NAV_PAGES = [
  "/login",
  "/SignUp",
  "/signup",
];

function Layout() {
  const location = useLocation();

  return (
    <>

      {
        (location.pathname === "/" || location.pathname === "" || location.pathname === "/home")
        && <Header />
      }

      {
        NAV_PAGES.some((path) =>
        location.pathname.startsWith(path)
        ) && <Header />}

      {USER_PAGES.some((path) =>
        location.pathname.startsWith(path)
      ) && <HeaderUser />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/homeuser" element={<HomeUser />} />
        <Route path="/dashboard" element={<UserDashboard />} />
        <Route path="/exercices" element={<ExercisePage />} />
        <Route path="/detection" element={<Detection />} />
        <Route path="/seance/:seanceId" element={<SeancePage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}