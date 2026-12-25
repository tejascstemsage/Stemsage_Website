import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Header from "./components/common/Header";
import PageTitle from "./components/common/PageTitle";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import WriteBlog from "./pages/WriteBlog";
import Courses from "./pages/Courses";
import Store from "./pages/Store";
import Gallery from "./pages/Gallery";
import News from "./pages/News";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import Orders from "./pages/Orders";
import Policy from "./pages/Policy";
import { POLICIES } from "./data/policies";

import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import { AuthProvider } from "./context/AuthContext";
import ErrorBoundary from "./components/common/ErrorBoundary";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>

      <PageTitle />
      <Header />

      <Routes>
        <Route path="/" element={<ErrorBoundary><Home /></ErrorBoundary>} />
        <Route path="/about" element={<ErrorBoundary><About /></ErrorBoundary>} />
        <Route path="/services" element={<ErrorBoundary><Services /></ErrorBoundary>} />
        <Route path="/blog" element={<ErrorBoundary><Blog /></ErrorBoundary>} />
        <Route path="/blog/write" element={<ErrorBoundary><WriteBlog /></ErrorBoundary>} />
        <Route path="/blog/:slug" element={<ErrorBoundary><BlogPost /></ErrorBoundary>} />
        <Route path="/forum" element={<Navigate to="/blog" replace />} />
        <Route path="/courses" element={<ErrorBoundary><Courses /></ErrorBoundary>} />
        <Route path="/store" element={<ErrorBoundary><Store /></ErrorBoundary>} />
        <Route path="/checkout/:id" element={<ErrorBoundary><Checkout /></ErrorBoundary>} />
        {POLICIES.map((p) => <Route key={p.path} path={p.path} element={<ErrorBoundary><Policy /></ErrorBoundary>} />)}
        <Route path="/orders" element={<ErrorBoundary><Orders /></ErrorBoundary>} />
        <Route path="/payment" element={<ErrorBoundary><Payment /></ErrorBoundary>} />
        <Route path="/gallery" element={<ErrorBoundary><Gallery /></ErrorBoundary>} />
        <Route path="/news" element={<ErrorBoundary><News /></ErrorBoundary>} />
        <Route path="/learning" element={<Navigate to="/gallery" replace />} />

        <Route path="/contact" element={<ErrorBoundary><Contact /></ErrorBoundary>} />
        <Route path="/login" element={<ErrorBoundary><Login /></ErrorBoundary>} />
        <Route path="/signup" element={<ErrorBoundary><Signup /></ErrorBoundary>} />
        <Route path="/verify-email" element={<ErrorBoundary><VerifyEmail /></ErrorBoundary>} />
        <Route path="/forgot-password" element={<ErrorBoundary><ForgotPassword /></ErrorBoundary>} />
        <Route path="/reset-password" element={<ErrorBoundary><ResetPassword /></ErrorBoundary>} />
        <Route path="/profile" element={<ErrorBoundary><Profile /></ErrorBoundary>} />
      </Routes>

    </BrowserRouter>
  </AuthProvider>
  );
}

export default App;
