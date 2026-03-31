import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Opportunities from "./pages/Opportunities";
import MentorGallery from "./pages/MentorGallery";
import IndustryTrends from "./pages/IndustryTrends";
import Login from "./pages/Login";
import StudentProfile from "./pages/student/StudentProfile";
import MentorProfile from "./pages/mentor/MentorProfile";
import MenteeManagement from "./pages/mentor/MenteeManagement";
import CandidateSearch from "./pages/org/CandidateSearch";
import PostingsDashboard from "./pages/org/PostingsDashboard";
import ResourceLibraryPage from "./pages/ResourceLibraryPage";
import AboutUs from "./pages/AboutUs";

function RoleHome() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (user.role === "student")
    return <Navigate to="/student/profile?tab=academic" replace />;
  if (user.role === "mentor") return <Navigate to="/mentor/profile" replace />;
  return <Navigate to="/org/postings" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="opportunities" element={<Opportunities />} />
        <Route path="mentors" element={<MentorGallery />} />
        <Route path="industry-trends" element={<IndustryTrends />} />
        <Route path="resources" element={<ResourceLibraryPage />} />
        <Route path="about" element={<AboutUs />} />
        <Route path="login" element={<Login />} />
        <Route path="dashboard" element={<RoleHome />} />

        <Route path="student/profile" element={<StudentProfile />} />
        <Route path="mentor/profile" element={<MentorProfile />} />
        <Route path="mentor/mentees" element={<MenteeManagement />} />

        <Route path="org/candidates" element={<CandidateSearch />} />
        <Route path="org/postings" element={<PostingsDashboard />} />
      </Route>
    </Routes>
  );
}
