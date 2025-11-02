import React from "react";

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
      <h1 className="text-xl font-semibold text-gray-800">WhatsApp AI Agent</h1>
      <div className="text-sm text-gray-600">Dashboard</div>
    </nav>
  );
};

export default Navbar;