import React from "react";
import NavBar from "../components/NavBar";
import Header from "../components/Header";

const Home = () => {
  return (
    <div className="min-h-screen bg-white">

      <NavBar />

      <div className="pt-24">
        <Header />
      </div>

    </div>
  );
};

export default Home;