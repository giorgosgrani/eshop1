import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { Suspense } from "react";

export default function ShopLayout({ children }) {
  return (
    <>
    <Suspense>
      <Header />
      </Suspense>
      {children}
      <Footer />
    </>
  );
}