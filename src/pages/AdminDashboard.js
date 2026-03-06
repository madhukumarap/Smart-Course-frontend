import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  FiLogOut,
  FiUser,
  FiAward,
  FiUsers,
  FiClock,
  FiXCircle,
  FiDownload,
  FiEye,
  FiPlus,
  FiList,
  FiActivity,
  FiSearch,
  FiFilter,
  FiCalendar,
  FiMail,
  FiPhone,
  FiMapPin,
  FiBookOpen,
  FiStar,
  FiTrendingUp,
  FiShield,
  FiLock,
  FiUnlock,
  FiCopy,
  FiExternalLink,
} from "react-icons/fi";
import {
  FiBook,
  FiX ,
  FiSave ,
  FiVideo,
  FiBarChart2,
  FiUpload,
  FiTrash2,
  FiEdit2,
  FiPlay,
  FiPause,
  FiCheckCircle,
} from "react-icons/fi";
import {
  FaGraduationCap,
  FaCertificate,
  FaUserGraduate,
  FaUserTie,
} from "react-icons/fa";
import QRCode from "react-qr-code";
import toast from "react-hot-toast";
import AnalyticsPage from "./AnalyticsPage";

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showCertificateDetails, setShowCertificateDetails] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCertificates: 0,
    activeCertificates: 0,
    revokedCertificates: 0,
    verificationsToday: 0,
  });

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    studentId: "",
    studentName: "",
    studentEmail: "",
    courseName: "",
    grade: "",
    issueDate: new Date().toISOString().split("T")[0],
    expiryDate: "",
    additionalInfo: "",
  });

  const [newStudent, setNewStudent] = useState({
    name: "",
    email: "",
    password: "Welcome123",
    role: "student",
    phone: "",
    address: "",
    department: "",
    enrollmentDate: new Date().toISOString().split("T")[0],
  });
  const [courses, setCourses] = useState([]);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: "",
    description: "",
    shortDescription: "",
    category: "programming",
    level: "beginner",
    price: 0,
    isFree: false,
    prerequisites: [],
    learningOutcomes: [],
    requirements: [],
    tags: [],
    thumbnail: null,
    coverImage: null,
  });

  const [sectionForm, setSectionForm] = useState({
    title: "",
    description: "",
  });

  const [videoForm, setVideoForm] = useState({
    title: "",
    description: "",
    video: null,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);


  const fetchStudents = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/admin/students",
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      setStudents(response.data);
    } catch (error) {
      toast.error("Error fetching students");
    }
  };

  const fetchCertificates = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/admin/certificates",
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      setCertificates(response.data);
    } catch (error) {
      toast.error("Error fetching certificates");
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/admin/verification-logs",
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      setLogs(response.data);
    } catch (error) {
      toast.error("Error fetching logs");
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/admin/stats",
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats");
    }
  };

  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/api/admin/issue-certificate",
        formData,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      toast.success("Certificate issued successfully");
      setFormData({
        studentId: "",
        studentName: "",
        studentEmail: "",
        courseName: "",
        grade: "",
        issueDate: new Date().toISOString().split("T")[0],
        expiryDate: "",
        additionalInfo: "",
      });
      setShowCertificateModal(false);
      fetchCertificates();
    } catch (error) {
      toast.error(error.response?.data?.message || "Error issuing certificate");
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/api/admin/add-student",
        newStudent,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      toast.success("Student added successfully");
      setNewStudent({
        name: "",
        email: "",
        password: "Welcome123",
        role: "student",
        phone: "",
        address: "",
        department: "",
        enrollmentDate: new Date().toISOString().split("T")[0],
      });
      setShowAddStudentModal(false);
      fetchStudents();
    } catch (error) {
      toast.error(error.response?.data?.message || "Error adding student");
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeCertificate = async (certificateId) => {
    if (
      !window.confirm(
        "Are you sure you want to revoke this certificate? This action cannot be undone.",
      )
    )
      return;

    try {
      await axios.put(
        `http://localhost:5000/api/admin/revoke-certificate/${certificateId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      toast.success("Certificate revoked successfully");
      fetchCertificates();
      if (selectedCertificate?._id === certificateId) {
        setShowCertificateDetails(false);
        setSelectedCertificate(null);
      }
    } catch (error) {
      toast.error("Error revoking certificate");
    }
  };

  const handleViewCertificate = (cert) => {
    setSelectedCertificate(cert);
    setShowCertificateDetails(true);
  };

  const handleViewStudent = (student) => {
    setSelectedStudent(student);
    setShowStudentModal(true);
  };
  const fetchCourses = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/courses", {
        headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
      });
      setCourses(response.data);
    } catch (error) {
      toast.error("Error fetching courses");
    }
  };

  // Add to fetchDashboardData
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchStudents(),
        fetchCertificates(),
        fetchLogs(),
        fetchStats(),
        fetchCourses(), // Add this
      ]);
    } catch (error) {
      toast.error("Error fetching dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // Add course handlers
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    Object.keys(courseForm).forEach((key) => {
      if (
        key === "prerequisites" ||
        key === "learningOutcomes" ||
        key === "requirements" ||
        key === "tags"
      ) {
        formData.append(key, JSON.stringify(courseForm[key]));
      } else if (key === "thumbnail" && courseForm.thumbnail) {
        formData.append("thumbnail", courseForm.thumbnail);
      } else if (key === "coverImage" && courseForm.coverImage) {
        formData.append("coverImage", courseForm.coverImage);
      } else {
        formData.append(key, courseForm[key]);
      }
    });

    try {
      const response = await axios.post(
        "http://localhost:5000/api/courses",
        formData,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      toast.success("Course created successfully");
      setShowCourseModal(false);
      setCourseForm({
        title: "",
        description: "",
        shortDescription: "",
        category: "programming",
        level: "beginner",
        price: 0,
        isFree: false,
        prerequisites: [],
        learningOutcomes: [],
        requirements: [],
        tags: [],
        thumbnail: null,
        coverImage: null,
      });
      fetchCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Error creating course");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSection = async (courseId) => {
    try {
      const response = await axios.post(
        `http://localhost:5000/api/courses/${courseId}/sections`,
        sectionForm,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        },
      );
      toast.success("Section added successfully");
      setShowSectionModal(false);
      setSectionForm({ title: "", description: "" });
      fetchCourses();
    } catch (error) {
      toast.error("Error adding section");
    }
  };

  const handleUploadVideo = async (courseId, sectionId) => {
    const formData = new FormData();
    formData.append("title", videoForm.title);
    formData.append("description", videoForm.description);
    formData.append("video", videoForm.video);

    try {
      const response = await axios.post(
        `http://localhost:5000/api/courses/${courseId}/sections/${sectionId}/videos`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      toast.success("Video uploaded successfully");
      setShowVideoModal(false);
      setVideoForm({ title: "", description: "", video: null });
      fetchCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Error uploading video");
    }
  };
  const handleDownloadCertificate = async (certificateId) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/admin/download-certificate/${certificateId}`,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
          responseType: "blob",
        },
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `certificate-${certificateId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success("Certificate downloaded successfully");
    } catch (error) {
      toast.error("Error downloading certificate");
    }
  };

  const handleCopyHash = (hash) => {
    navigator.clipboard.writeText(hash);
    setCopySuccess(true);
    toast.success("Certificate hash copied to clipboard");
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const filteredStudents = students.filter(
    (student) =>
      student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.department?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const filteredCertificates = certificates.filter(
    (cert) =>
      cert.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.courseName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.certificateId?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const verificationUrl = (hash) => `${window.location.origin}/verify/${hash}`;

  const StatCard = ({ icon: Icon, title, value, color, bgColor }) => (
    <div
      className={`${bgColor} p-6 rounded-xl flex items-center gap-4 transition-transform hover:scale-105 duration-300`}
    >
      <div className={`${color} bg-white p-3 rounded-lg`}>
        <Icon size={24} />
      </div>
      <div>
        <h3 className="text-sm text-gray-600 mb-1">{title}</h3>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600">
      {/* Sidebar */}
      <div className="w-72 bg-white shadow-lg fixed h-screen overflow-y-auto">
        <div className="p-8 flex items-center gap-3 border-b border-gray-200">
          <FaGraduationCap className="text-3xl text-indigo-600" />
          <h2 className="text-xl font-semibold text-gray-800">Admin Panel</h2>
        </div>

        <nav className="py-5">
          {[
            { id: "dashboard", icon: FiActivity, label: "Dashboard" },
            { id: "students", icon: FaUserGraduate, label: "Students" },
            { id: "certificates", icon: FaCertificate, label: "Certificates" },
            { id: "issue", icon: FiPlus, label: "Issue New" },
            { id: "logs", icon: FiClock, label: "Verification Logs" },
            { id: "analytics", icon: FiTrendingUp, label: "Analytics" },
            { id: "courses", icon: FiBook, label: "Courses" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full px-5 py-3 flex items-center gap-3 text-sm font-medium transition-all duration-300 ${
                activeTab === item.id
                  ? "bg-indigo-50 text-indigo-600 border-r-4 border-indigo-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-indigo-600"
              }`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-5 border-t border-gray-200 bg-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-800 text-sm">
                {user?.name}
              </p>
              <p className="text-gray-500 text-xs">Administrator</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2.5 flex items-center justify-center gap-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-all duration-300"
          >
            <FiLogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-72 p-5">
        {/* Header */}
        <header className="bg-white rounded-xl p-6 mb-5 shadow-sm flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-800">
            {activeTab === "dashboard" && "Dashboard Overview"}
            {activeTab === "students" && "Student Management"}
            {activeTab === "certificates" && "Certificate Management"}
            {activeTab === "issue" && "Issue New Certificate"}
            {activeTab === "logs" && "Verification Logs"}
            {activeTab === "analytics" && "Analytics & Reports"}
          </h1>

          <div className="flex items-center gap-4">
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-80">
              <FiSearch className="text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-transparent border-none outline-none ml-2 w-full text-sm"
              />
            </div>

            {(activeTab === "students" || activeTab === "certificates") && (
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg text-gray-600 text-sm hover:bg-gray-200 transition-all duration-300">
                <FiFilter size={16} />
                Filter
              </button>
            )}
          </div>
        </header>

        {/* Content Body */}
        <div className="bg-white rounded-xl p-8 shadow-sm min-h-[calc(100vh-180px)]">
          {/* Dashboard View */}
          {activeTab === "dashboard" && (
            <div className="animate-fadeIn">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                <StatCard
                  icon={FaUserGraduate}
                  title="Total Students"
                  value={stats.totalStudents}
                  color="text-indigo-600"
                  bgColor="bg-indigo-50"
                />
                <StatCard
                  icon={FaCertificate}
                  title="Total Certificates"
                  value={stats.totalCertificates}
                  color="text-emerald-600"
                  bgColor="bg-emerald-50"
                />
                <StatCard
                  icon={FiCheckCircle}
                  title="Active Certificates"
                  value={stats.activeCertificates}
                  color="text-blue-600"
                  bgColor="bg-blue-50"
                />
                <StatCard
                  icon={FiXCircle}
                  title="Revoked"
                  value={stats.revokedCertificates}
                  color="text-red-600"
                  bgColor="bg-red-50"
                />
                <StatCard
                  icon={FiActivity}
                  title="Today's Verifications"
                  value={stats.verificationsToday}
                  color="text-purple-600"
                  bgColor="bg-purple-50"
                />
                <StatCard
                  icon={FiClock}
                  title="Pending Actions"
                  value="0"
                  color="text-amber-600"
                  bgColor="bg-amber-50"
                />
              </div>

              {/* Recent Activity */}
              <div className="bg-gray-50 rounded-xl p-5 mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-5">
                  Recent Activity
                </h2>
                <div className="space-y-4">
                  {logs.slice(0, 5).map((log, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-3 bg-white rounded-lg"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          log.isValid
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {log.isValid ? (
                          <FiCheckCircle size={16} />
                        ) : (
                          <FiXCircle size={16} />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-800">
                          <span className="font-semibold">
                            Certificate {log.certificateId?.certificateId}
                          </span>
                          {log.isValid
                            ? " was verified"
                            : " verification failed"}
                        </p>
                        <span className="text-xs text-gray-400">
                          {new Date(log.verifiedAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h2 className="text-lg font-semibold text-gray-800 mb-5">
                  Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <button
                    onClick={() => setActiveTab("issue")}
                    className="flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-lg text-gray-600 text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-300"
                  >
                    <FiPlus size={18} />
                    <span>Issue Certificate</span>
                  </button>
                  <button
                    onClick={() => setShowAddStudentModal(true)}
                    className="flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-lg text-gray-600 text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-300"
                  >
                    <FaUserGraduate size={18} />
                    <span>Add Student</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("certificates")}
                    className="flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-lg text-gray-600 text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-300"
                  >
                    <FaCertificate size={18} />
                    <span>View All Certificates</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("logs")}
                    className="flex items-center justify-center gap-3 p-4 bg-white border border-gray-200 rounded-lg text-gray-600 text-sm hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-300"
                  >
                    <FiActivity size={18} />
                    <span>View Logs</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Students View */}
          {activeTab === "students" && (
            <div className="animate-fadeIn">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-gray-800">
                  Student List
                </h2>
                <button
                  onClick={() => setShowAddStudentModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-all duration-300"
                >
                  <FiPlus size={16} />
                  Add New Student
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredStudents.map((student) => (
                  <div
                    key={student._id}
                    className="bg-gray-50 rounded-xl p-5 text-center hover:scale-105 transition-all duration-300 hover:shadow-lg"
                  >
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-semibold mx-auto mb-4">
                      {student.name?.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">
                      {student.name}
                    </h3>
                    <p className="text-sm text-gray-500 mb-2">
                      {student.email}
                    </p>
                    {student.department && (
                      <p className="flex items-center justify-center gap-1 text-sm text-gray-600 mb-4">
                        <FiBookOpen size={14} />
                        {student.department}
                      </p>
                    )}
                    <div className="flex justify-center mb-4">
                      <div className="text-center">
                        <span className="block text-xs text-gray-400 mb-1">
                          Certificates
                        </span>
                        <span className="text-2xl font-bold text-indigo-600">
                          {
                            certificates.filter(
                              (c) => c.studentId?._id === student._id,
                            ).length
                          }
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => handleViewStudent(student)}
                        className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm flex items-center gap-1 hover:bg-indigo-600 hover:text-white transition-all duration-300"
                      >
                        <FiEye size={14} />
                        View
                      </button>
                      <button className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm flex items-center gap-1 hover:bg-gray-300 transition-all duration-300">
                        <FiMail size={14} />
                        Message
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certificates View */}
          {activeTab === "certificates" && (
            <div className="animate-fadeIn">
              <h2 className="text-xl font-semibold text-gray-800 mb-5">
                Certificate Management
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">
                        Certificate ID
                      </th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">
                        Student Name
                      </th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">
                        Course
                      </th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">
                        Issue Date
                      </th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">
                        Status
                      </th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCertificates.map((cert) => (
                      <tr
                        key={cert._id}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="p-3 text-sm font-mono text-indigo-600">
                          {cert.certificateId}
                        </td>
                        <td className="p-3 text-sm text-gray-800">
                          {cert.studentName}
                        </td>
                        <td className="p-3 text-sm text-gray-800">
                          {cert.courseName}
                        </td>
                        <td className="p-3 text-sm text-gray-600">
                          {new Date(cert.issueDate).toLocaleDateString()}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              cert.isRevoked
                                ? "bg-red-100 text-red-600"
                                : "bg-emerald-100 text-emerald-600"
                            }`}
                          >
                            {cert.isRevoked ? "Revoked" : "Active"}
                          </span>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewCertificate(cert)}
                              className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all duration-300"
                              title="View Certificate"
                            >
                              <FiEye size={14} />
                            </button>
                            <button
                              onClick={() =>
                                handleDownloadCertificate(cert._id)
                              }
                              className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all duration-300"
                              title="Download Certificate"
                            >
                              <FiDownload size={14} />
                            </button>
                            {!cert.isRevoked && (
                              <button
                                onClick={() =>
                                  handleRevokeCertificate(cert._id)
                                }
                                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all duration-300"
                                title="Revoke Certificate"
                              >
                                <FiLock size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Issue Certificate View */}
          {activeTab === "issue" && (
            <div className="max-w-2xl mx-auto animate-fadeIn">
              <h2 className="text-2xl font-semibold text-gray-800 mb-8 text-center">
                Issue New Certificate
              </h2>
              <form
                onSubmit={handleIssueCertificate}
                className="bg-gray-50 p-8 rounded-xl"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Student
                    </label>
                    <select
                      value={formData.studentId}
                      onChange={(e) => {
                        const student = students.find(
                          (s) => s._id === e.target.value,
                        );
                        setFormData({
                          ...formData,
                          studentId: e.target.value,
                          studentName: student?.name || "",
                          studentEmail: student?.email || "",
                        });
                      }}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    >
                      <option value="">Select a student</option>
                      {students.map((student) => (
                        <option key={student._id} value={student._id}>
                          {student.name} ({student.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Course Name
                    </label>
                    <input
                      type="text"
                      value={formData.courseName}
                      onChange={(e) =>
                        setFormData({ ...formData, courseName: e.target.value })
                      }
                      required
                      placeholder="Enter course name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Grade/Percentage
                    </label>
                    <input
                      type="text"
                      value={formData.grade}
                      onChange={(e) =>
                        setFormData({ ...formData, grade: e.target.value })
                      }
                      placeholder="e.g., A, 85%, First Class"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    />
                  </div>

                  <div className="mb-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Issue Date
                    </label>
                    <input
                      type="date"
                      value={formData.issueDate}
                      onChange={(e) =>
                        setFormData({ ...formData, issueDate: e.target.value })
                      }
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                    />
                  </div>
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) =>
                      setFormData({ ...formData, expiryDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  />
                </div>

                <div className="mb-5">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Information
                  </label>
                  <textarea
                    value={formData.additionalInfo}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        additionalInfo: e.target.value,
                      })
                    }
                    placeholder="Any additional notes or information"
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-vertical"
                  />
                </div>

                <div className="flex gap-4 justify-end mt-8">
                  <button
                    type="button"
                    onClick={() => setActiveTab("dashboard")}
                    className="px-6 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-300 transition-all duration-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                  >
                    {loading ? "Issuing..." : "Issue Certificate"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Logs View */}
          {activeTab === "logs" && (
            <div className="animate-fadeIn">
              <h2 className="text-xl font-semibold text-gray-800 mb-5">
                Verification Logs
              </h2>
              <div className="space-y-4">
                {logs.map((log) => (
                  <div
                    key={log._id}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-300"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                        log.isValid
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {log.isValid ? <FiCheckCircle /> : <FiXCircle />}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold text-sm text-gray-800">
                          Certificate:{" "}
                          {log.certificateId?.certificateId || "N/A"}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(log.verifiedAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex gap-5 mb-1 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <FiUser size={12} />{" "}
                          {log.verifierId?.name || "Unknown"}
                        </span>
                        <span className="flex items-center gap-1">
                          <FiMapPin size={12} /> {log.ipAddress || "N/A"}
                        </span>
                      </div>
                      {log.certificateHash && (
                        <div className="text-xs text-gray-400 font-mono">
                          Hash: {log.certificateHash}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Course creation */}
           {/* Courses View */}
{activeTab === "courses" && (
  <div className="animate-fadeIn">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-gray-800">Course Management</h2>
      <button
        onClick={() => setShowCourseModal(true)}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
      >
        <FiPlus size={18} />
        <span>Create Course</span>
      </button>
    </div>

    {courses.length === 0 ? (
      <div className="text-center py-12">
        <FiBook className="text-6xl text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Courses Yet</h3>
        <p className="text-gray-500">Create your first course to get started.</p>
        <button
          onClick={() => setShowCourseModal(true)}
          className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Create Your First Course
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div
            key={course._id}
            className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
          >
            {course.thumbnail && (
              <img
                src={`http://localhost:5000${course.thumbnail}`}
                alt={course.title}
                className="w-full h-48 object-cover"
              />
            )}
            {!course.thumbnail && (
              <div className="w-full h-48 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                <FiBook className="text-5xl text-indigo-400" />
              </div>
            )}

            <div className="p-6">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-800">
                  {course.title}
                </h3>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    course.isPublished
                      ? "bg-green-100 text-green-600"
                      : "bg-yellow-100 text-yellow-600"
                  }`}
                >
                  {course.isPublished ? "Published" : "Draft"}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {course.description}
              </p>

              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <span className="flex items-center gap-1">
                  <FiBook size={14} />
                  {course.sections?.length || 0} sections
                </span>
                <span className="flex items-center gap-1">
                  <FiVideo size={14} />
                  {course.sections?.reduce((acc, s) => acc + (s.videos?.length || 0), 0) || 0} videos
                </span>
                <span className="flex items-center gap-1">
                  <FiUsers size={14} />
                  {course.enrolledStudents?.length || 0} students
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-indigo-600">
                  {course.isFree ? "Free" : `$${course.price}`}
                </span>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedCourse(course);
                      setShowSectionModal(true);
                    }}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                    title="Add Section"
                  >
                    <FiPlus size={16} />
                  </button>
                  <button
                    onClick={() => {
                      // Handle edit course
                      setCourseForm({
                        title: course.title,
                        description: course.description,
                        shortDescription: course.shortDescription || '',
                        category: course.category,
                        level: course.level,
                        price: course.price,
                        isFree: course.isFree,
                        prerequisites: course.prerequisites || [],
                        learningOutcomes: course.learningOutcomes || [],
                        requirements: course.requirements || [],
                        tags: course.tags || []
                      });
                      setSelectedCourse(course);
                      setShowCourseModal(true);
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit"
                  >
                    <FiEdit2 size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCourse(course);
                      // You can add view analytics functionality here
                      toast.info('Analytics coming soon');
                    }}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                    title="Analytics"
                  >
                    <FiBarChart2 size={16} />
                  </button>
                </div>
              </div>

              {/* Sections Preview */}
              {course.sections && course.sections.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Sections</h4>
                  <div className="space-y-2">
                    {course.sections.slice(0, 2).map((section, idx) => (
                      <div key={idx} className="text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">{section.title}</span>
                          <span className="text-xs text-gray-400">
                            {section.videos?.length || 0} videos
                          </span>
                        </div>
                      </div>
                    ))}
                    {course.sections.length > 2 && (
                      <p className="text-xs text-gray-400">
                        +{course.sections.length - 2} more sections
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}
          {/* Analytics View */}
          {activeTab === "analytics" && <AnalyticsPage />}
        </div>
      </div>

      {/* Student Details Modal */}
      {showStudentModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-xl max-w-2xl w-11/12 max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">
                Student Details
              </h2>
              <button
                onClick={() => setShowStudentModal(false)}
                className="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-5">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-semibold mx-auto mb-5">
                {selectedStudent.name?.charAt(0).toUpperCase()}
              </div>

              <div className="text-center mb-8">
                <h3 className="text-2xl font-semibold text-gray-800 mb-1">
                  {selectedStudent.name}
                </h3>
                <p className="text-sm text-gray-500">{selectedStudent.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-5 mb-8">
                <div className="flex items-start gap-3">
                  <FiMail className="text-indigo-600 mt-1" />
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">
                      Email
                    </label>
                    <span className="text-sm text-gray-800 font-medium">
                      {selectedStudent.email}
                    </span>
                  </div>
                </div>

                {selectedStudent.phone && (
                  <div className="flex items-start gap-3">
                    <FiPhone className="text-indigo-600 mt-1" />
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">
                        Phone
                      </label>
                      <span className="text-sm text-gray-800 font-medium">
                        {selectedStudent.phone}
                      </span>
                    </div>
                  </div>
                )}

                {selectedStudent.department && (
                  <div className="flex items-start gap-3">
                    <FiBookOpen className="text-indigo-600 mt-1" />
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">
                        Department
                      </label>
                      <span className="text-sm text-gray-800 font-medium">
                        {selectedStudent.department}
                      </span>
                    </div>
                  </div>
                )}

                {selectedStudent.enrollmentDate && (
                  <div className="flex items-start gap-3">
                    <FiCalendar className="text-indigo-600 mt-1" />
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">
                        Enrollment Date
                      </label>
                      <span className="text-sm text-gray-800 font-medium">
                        {new Date(
                          selectedStudent.enrollmentDate,
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-200 pt-5">
                <h4 className="text-base font-semibold text-gray-800 mb-4">
                  Certificates (
                  {
                    certificates.filter(
                      (c) => c.studentId === selectedStudent._id,
                    ).length
                  }
                  )
                </h4>
                <div className="space-y-3">
                  {certificates
                    .filter((c) => c.studentId === selectedStudent._id)
                    .map((cert) => (
                      <div
                        key={cert._id}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                      >
                        <FaCertificate className="text-indigo-600 text-xl" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">
                            {cert.courseName}
                          </p>
                          <p className="text-xs text-gray-500">
                            Issued:{" "}
                            {new Date(cert.issueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            cert.isRevoked
                              ? "bg-red-100 text-red-600"
                              : "bg-emerald-100 text-emerald-600"
                          }`}
                        >
                          {cert.isRevoked ? "Revoked" : "Active"}
                        </span>
                        <button
                          onClick={() => {
                            setShowStudentModal(false);
                            handleViewCertificate(cert);
                          }}
                          className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                          title="View Certificate"
                        >
                          <FiEye size={14} />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Details Modal */}
      {showCertificateDetails && selectedCertificate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-xl max-w-3xl w-11/12 max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <FaCertificate className="text-indigo-600" />
                Certificate Details
              </h2>
              <button
                onClick={() => setShowCertificateDetails(false)}
                className="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {/* Certificate Header */}
              <div
                className={`p-6 rounded-xl mb-6 ${
                  selectedCertificate.isRevoked
                    ? "bg-red-50"
                    : "bg-gradient-to-r from-indigo-50 to-purple-50"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Certificate ID</p>
                    <p className="text-lg font-mono font-semibold text-indigo-600">
                      {selectedCertificate.certificateId}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
                      selectedCertificate.isRevoked
                        ? "bg-red-100 text-red-600"
                        : "bg-emerald-100 text-emerald-600"
                    }`}
                  >
                    {selectedCertificate.isRevoked ? "Revoked" : "Active"}
                  </span>
                </div>
              </div>

              {/* Certificate Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-xs text-gray-400 mb-1">
                    Student Name
                  </label>
                  <p className="text-base font-medium text-gray-800">
                    {selectedCertificate.studentName}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-xs text-gray-400 mb-1">
                    Student Email
                  </label>
                  <p className="text-base font-medium text-gray-800">
                    {selectedCertificate.studentEmail}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-xs text-gray-400 mb-1">
                    Course Name
                  </label>
                  <p className="text-base font-medium text-gray-800">
                    {selectedCertificate.courseName}
                  </p>
                </div>

                {selectedCertificate.grade && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-xs text-gray-400 mb-1">
                      Grade
                    </label>
                    <p className="text-base font-medium text-gray-800">
                      {selectedCertificate.grade}
                    </p>
                  </div>
                )}

                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-xs text-gray-400 mb-1">
                    Issue Date
                  </label>
                  <p className="text-base font-medium text-gray-800">
                    {new Date(
                      selectedCertificate.issueDate,
                    ).toLocaleDateString()}
                  </p>
                </div>

                {selectedCertificate.expiryDate && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <label className="block text-xs text-gray-400 mb-1">
                      Expiry Date
                    </label>
                    <p className="text-base font-medium text-gray-800">
                      {new Date(
                        selectedCertificate.expiryDate,
                      ).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>

              {/* Blockchain Information */}
              <div className="border-t border-gray-200 pt-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <FiShield className="text-indigo-600" />
                  Blockchain Information
                </h3>

                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400">Certificate Hash:</span>
                    <button
                      onClick={() =>
                        handleCopyHash(selectedCertificate.certificateHash)
                      }
                      className="p-1.5 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                      title="Copy to clipboard"
                    >
                      <FiCopy size={14} />
                    </button>
                  </div>
                  <p className="break-all text-xs text-emerald-400">
                    {selectedCertificate.certificateHash}
                  </p>
                </div>

                {selectedCertificate.blockchainTxHash && (
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400">Transaction Hash:</span>
                      <a
                        href={`https://etherscan.io/tx/${selectedCertificate.blockchainTxHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
                        title="View on Etherscan"
                      >
                        <FiExternalLink size={14} />
                      </a>
                    </div>
                    <p className="break-all text-xs text-blue-400">
                      {selectedCertificate.blockchainTxHash}
                    </p>
                  </div>
                )}
              </div>

              {/* QR Code */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">
                  Verification QR Code
                </h3>
                <div className="flex justify-center mb-4">
                  <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
                    <QRCode
                      value={verificationUrl(
                        selectedCertificate.certificateHash,
                      )}
                      size={180}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-500 text-center">
                  Scan this QR code to verify certificate authenticity
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
              {!selectedCertificate.isRevoked && (
                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        "Are you sure you want to revoke this certificate?",
                      )
                    ) {
                      handleRevokeCertificate(selectedCertificate._id);
                    }
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                >
                  <FiLock size={16} />
                  Revoke Certificate
                </button>
              )}
              <button
                onClick={() =>
                  handleDownloadCertificate(selectedCertificate._id)
                }
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <FiDownload size={16} />
                Download PDF
              </button>
              <button
                onClick={() => setShowCertificateDetails(false)}
                className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-xl max-w-2xl w-11/12 max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">
                Add New Student
              </h2>
              <button
                onClick={() => setShowAddStudentModal(false)}
                className="text-2xl text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="p-5">
              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={newStudent.name}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, name: e.target.value })
                  }
                  required
                  placeholder="Enter student's full name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newStudent.email}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, email: e.target.value })
                  }
                  required
                  placeholder="student@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={newStudent.phone}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, phone: e.target.value })
                    }
                    placeholder="+1 234 567 8900"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    value={newStudent.department}
                    onChange={(e) =>
                      setNewStudent({
                        ...newStudent,
                        department: e.target.value,
                      })
                    }
                    placeholder="Computer Science"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  value={newStudent.address}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, address: e.target.value })
                  }
                  placeholder="Student's address"
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-vertical"
                />
              </div>

              <div className="mb-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enrollment Date
                </label>
                <input
                  type="date"
                  value={newStudent.enrollmentDate}
                  onChange={(e) =>
                    setNewStudent({
                      ...newStudent,
                      enrollmentDate: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
              </div>

              <div className="flex gap-4 justify-end mt-8">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-6 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-300 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                >
                  {loading ? "Adding..." : "Add Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

       {showCourseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Create New Course</h2>
              <button
                onClick={() => setShowCourseModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX size={24} />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Course Title *
                  </label>
                  <input
                    type="text"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Short Description
                  </label>
                  <input
                    type="text"
                    value={courseForm.shortDescription}
                    onChange={(e) => setCourseForm({...courseForm, shortDescription: e.target.value})}
                    maxLength="200"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Description *
                  </label>
                  <textarea
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                    required
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({...courseForm, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="programming">Programming</option>
                      <option value="business">Business</option>
                      <option value="design">Design</option>
                      <option value="marketing">Marketing</option>
                      <option value="data-science">Data Science</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Level
                    </label>
                    <select
                      value={courseForm.level}
                      onChange={(e) => setCourseForm({...courseForm, level: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="all-levels">All Levels</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      value={courseForm.price}
                      onChange={(e) => setCourseForm({...courseForm, price: e.target.value})}
                      disabled={courseForm.isFree}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={courseForm.isFree}
                        onChange={(e) => setCourseForm({...courseForm, isFree: e.target.checked})}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-700">Free Course</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Thumbnail Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCourseForm({...courseForm, thumbnail: e.target.files[0]})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cover Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCourseForm({...courseForm, coverImage: e.target.files[0]})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center space-x-2"
                >
                  <FiSave size={16} />
                  <span>{loading ? 'Creating...' : 'Create Course'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Section Modal */}
      {showSectionModal && selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">
                Add Section to {selectedCourse.title}
              </h2>
              <button
                onClick={() => {
                  setShowSectionModal(false);
                  setSelectedCourse(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <FiX size={24} />
              </button>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Section Title *
                  </label>
                  <input
                    type="text"
                    value={sectionForm.title}
                    onChange={(e) => setSectionForm({...sectionForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={sectionForm.description}
                    onChange={(e) => setSectionForm({...sectionForm, description: e.target.value})}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowSectionModal(false);
                    setSelectedCourse(null);
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleAddSection(selectedCourse._id)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  Add Section
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    
    </div>
  );
};

export default AdminDashboard;
