import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogIn, Briefcase } from "lucide-react";
import { auth } from "../firebase/firebase";

const Navbar = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  // Scroll effect for navbar background
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    if (isOpen) {
      setIsOpen(false);
    }
  }, [location]);

  const navLinks = [
    "Home",
    "Services",
    "Projects",
    "About",
    "Testimonials",
    "Contact",
  ];

  const buttonStyles =
    "text-white font-semibold py-2 px-4 rounded-md shadow-md flex items-center justify-center gap-1 transition-colors";

  const handleLogout = () => {
    const confirmed = window.confirm("Are you sure you want to log out?");
    if (confirmed) {
      auth
        .signOut()
        .then(() => console.log("User logged out successfully!"))
        .catch((error) => console.error("Error during logout:", error));
    }
  };

  const isHomePage = location.pathname === "/";

  return (
    <nav
      className={`fixed top-0 left-0 w-full px-4 lg:px-[3%] md:p-2 p-2 md:min-h-[50px] lg:min-h-[70px] h-[60px] transition-all duration-300 flex justify-between items-center z-50 ${
        isScrolled || !isHomePage
          ? "bg-white/95 backdrop-blur-md shadow-md text-black"
          : "bg-transparent text-black"
      }`}
    >
      {/* Logo */}
      <div className="z-50 relative">
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="SinghaInfra Logo" className="h-12 md:h-16 object-contain" />
        </Link>
      </div>

      {/* Desktop Menu */}
      <ul className="hidden lg:flex gap-6 font-semibold text-lg items-center">
        {navLinks.map((item) => (
          <li key={item} className="relative group px-3 py-1">
            {isHomePage ? (
              <a
                href={`#${item.toLowerCase()}`}
                className="text-inherit no-underline transition-colors duration-300"
              >
                {item}
              </a>
            ) : (
              <Link
                to={`/#${item.toLowerCase()}`}
                className="text-inherit no-underline transition-colors duration-300"
              >
                {item}
              </Link>
            )}
            <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-green-600 transition-all duration-300 group-hover:w-full"></span>
          </li>
        ))}
      </ul>

      {/* Desktop Right Actions: Profile & Portfolio + Login/Logout */}
      <div className="hidden lg:flex items-center gap-3">
        <Link
          to="/profile"
          className={`${buttonStyles} bg-[#191970] hover:bg-blue-800`}
        >
          <Briefcase className="h-4 w-4" />
          Profile & Portfolio
        </Link>
        {user ? (
          <button
            onClick={handleLogout}
            className={`${buttonStyles} bg-red-600 hover:bg-red-500`}
          >
            <LogIn className="h-4 w-4" />
            Logout
          </button>
        ) : (
          <Link to="/login">
            <button className={`${buttonStyles} bg-green-600 hover:bg-green-500`}>
              <LogIn className="h-4 w-4" />
              Login
            </button>
          </Link>
        )}
      </div>

      {/* Hamburger Icon */}
      <div className="flex lg:hidden cursor-pointer z-50 relative">
        <button
          className="text-inherit"
          aria-label="Toggle Menu"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={36} /> : <Menu size={36} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 right-0 h-screen w-full sm:w-2/3 bg-white text-black shadow-2xl transform transition-transform duration-300 ease-in-out z-40 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full justify-center px-8">
          <ul className="flex flex-col gap-6 font-semibold text-2xl mb-8">
            {navLinks.map((item) => (
              <li key={item}>
                {isHomePage ? (
                  <a
                    href={`#${item.toLowerCase()}`}
                    onClick={() => setIsOpen(false)}
                    className="block hover:text-green-600 transition-colors"
                  >
                    {item}
                  </a>
                ) : (
                  <Link
                    to={`/#${item.toLowerCase()}`}
                    onClick={() => setIsOpen(false)}
                    className="block hover:text-green-600 transition-colors"
                  >
                    {item}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3">
            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="w-full"
            >
              <button className={`${buttonStyles} bg-[#191970] hover:bg-blue-800 w-full`}>
                <Briefcase className="h-4 w-4" />
                Profile & Portfolio
              </button>
            </Link>
            {user ? (
              <button
                onClick={() => {
                  handleLogout();
                  setIsOpen(false);
                }}
                className={`${buttonStyles} bg-red-600 hover:bg-red-500 w-full`}
              >
                <LogIn className="h-4 w-4" />
                Logout
              </button>
            ) : (
              <Link to="/login" onClick={() => setIsOpen(false)} className="w-full">
                <button className={`${buttonStyles} bg-green-600 hover:bg-green-500 w-full`}>
                  <LogIn className="h-4 w-4" />
                  Login
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>
      
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;
