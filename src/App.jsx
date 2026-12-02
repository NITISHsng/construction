import React from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import ProjectDetails from './pages/ProjectDetails';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// Admin layout and components
import Header from './components/foradmin/Header';
import AppSidebar from './components/foradmin/AppSidebar';
import AdminDashboard from './components/foradmin/outlet/Dashboard';
import UserManagement from './components/foradmin/outlet/UserManagement';
import ProjectManagement from './components/foradmin/outlet/ProjectManagement';
import ContactMessages from './components/foradmin/outlet/ContactMessages';
import ServiceManagement from './components/foradmin/outlet/ServiceManagement';
import QueryManagement from './components/foradmin/outlet/QueryManagement';
import PortfolioManagement from './components/foradmin/outlet/PortfolioManagement';
//admin layout
import RequireAdmin from './components/foradmin/RequireAdmin';
// Public pages
import Dashboard from './pages/Dashboard';
import Login from "./pages/Login";
import MoreAbout from './pages/MoreAbout';
import AdminPage from './pages/AdminPage';
import DataBase from './components/foradmin/DataBase';
import CompanyProfilePortfolio from './pages/CompanyProfilePortfolio';
import PortfolioProjectDetails from './pages/PortfolioProjectDetails';
import { Helmet } from 'react-helmet-async';

const Layout = () => {
  return (
    <div className="flex h-screen w-full bg-gray-50">
      <AppSidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <div className="flex-1 overflow-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

const App = () => {
  return (
    <>
      <Helmet>
        <title>SinghInfra | Leading Construction & Infrastructure Company in Siliguri & Islampur</title>
        <meta
          name="description"
          content="SinghInfra is a leading construction and infrastructure company with offices in Siliguri (Sevok More) and Islampur. We specialize in residential, commercial, and industrial projects."
        />
              <meta property="og:url" content="https://www.singhainfra.in" />
      </Helmet>

      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/adminpage" element={<AdminPage />} />
          <Route path="/about" element={<MoreAbout />} />
          <Route path="/database" element={<DataBase />} />
          <Route path="/project/:title" element={<ProjectDetails />} />
          <Route path="/profile" element={<CompanyProfilePortfolio />} />
          <Route path="/portfolio" element={<CompanyProfilePortfolio />} />
          <Route path="/portfolio/project/:id" element={<PortfolioProjectDetails />} />

          {/* Admin layout & nested routes */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Layout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="portfolio" element={<PortfolioManagement />} />
            <Route path="usermanagement" element={<UserManagement />} />
            <Route path="queries" element={<QueryManagement />} />
            <Route path="contacts" element={<ContactMessages />} />
            <Route path="projects" element={<ProjectManagement />} />
            <Route path="services" element={<ServiceManagement />} />
          </Route>
        </Routes>
      </BrowserRouter>
        <ToastContainer
    position="top-right"
    autoClose={3000}
    hideProgressBar={false}
    newestOnTop={false}
    closeOnClick
    pauseOnHover
    draggable
  />
    </>
  );
};

export default App;
