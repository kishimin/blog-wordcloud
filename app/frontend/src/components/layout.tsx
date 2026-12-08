import { Outlet } from "@tanstack/react-router";
import { Footer } from "./footer/footer";
import { Header } from "./header/header";

export const Layout = () => {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
};
