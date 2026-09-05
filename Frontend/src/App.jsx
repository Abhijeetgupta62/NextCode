import {Routes, Route, Navigate} from "react-router";
import Homepage from "./pages/Homepage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { checkAuth } from "./authSlice"; 
import { useDispatch,useSelector } from "react-redux";
import { useEffect } from "react";
import ProblemPage from "./pages/ProblemPage"
import Admin from "./pages/Admin";
import AdminPanel from "./components/AdminPanel";
import AdminDelete from "./components/AdminDeleteProblem"
import AdminUpload from "./components/AdminUpload";
import AdminVideo from "./components/AdminVideo";
import PublicHomePage from "./pages/PublicHomePage";
import Navbar from "./components/Navbar";
import VerifyOtp from "./pages/VerifyOtp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
// import DiscussionPage from "./components/DiscussionPage";
import ComingSoonPage from "./components/comingSoon";


function Layout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}


function App(){
  // code for isauthent
  const {isAuthenticated, user, loading} = useSelector((state)=>state.auth);
  const dispatch = useDispatch();

  useEffect(()=>{
    dispatch(checkAuth());
  },[dispatch]);

  if(loading){
    return(<div className="min-h-screen flex items-center justify-center">
      <span className="loading loading-spinner loading-lg" ></span>
    </div>)
  }

  return(<>
    <Routes>

      <Route path="/" element={ isAuthenticated? <Layout> <Homepage /> </Layout>: <PublicHomePage /> }/>
      <Route path="/login" element={isAuthenticated? <Navigate to="/"/>: <Login></Login>}></Route>
      <Route path="/forgot-password" element={isAuthenticated? <Navigate to="/" />: <ForgotPassword />}/>
      <Route path="/reset-password" element={isAuthenticated? <Navigate to="/" />: <ResetPassword />}/>
      <Route path="/signup" element={isAuthenticated? <Navigate to="/"/>: <Signup></Signup>}></Route>
      <Route path="/verify-otp" element={isAuthenticated? <Navigate to="/" />: <VerifyOtp />}/>
      <Route path="/admin" element={isAuthenticated && user?.role === 'admin' ? <Admin /> : <Navigate to="/" /> } />
      <Route path="/admin/create" element={isAuthenticated && user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />} />
      <Route path="/admin/delete" element={isAuthenticated && user?.role === 'admin' ? <AdminDelete /> : <Navigate to="/" />} />
      <Route path="/admin/video" element={isAuthenticated && user?.role === 'admin' ? <AdminVideo /> : <Navigate to="/" />} />
      <Route path="/admin/upload/:problemId" element={isAuthenticated && user?.role === 'admin' ? <AdminUpload /> : <Navigate to="/" />} />
      <Route path="/problem/:problemId" element={<Layout> <ProblemPage/> </Layout>}></Route>
      <Route path="/discussions" element={isAuthenticated? <Layout> <ComingSoonPage /> </Layout>: <ComingSoonPage />}></Route>
      <Route path="/contests" element={isAuthenticated? <Layout> <ComingSoonPage /> </Layout>: <ComingSoonPage />}></Route>
      <Route path="/leaderboard" element={isAuthenticated? <Layout> <ComingSoonPage /> </Layout>: <ComingSoonPage />}></Route>
      <Route path="/bookmarks" element={isAuthenticated? <Layout> <ComingSoonPage /> </Layout>: <ComingSoonPage />}></Route>
      <Route path="/progress" element={isAuthenticated? <Layout> <ComingSoonPage /> </Layout>: <ComingSoonPage />}></Route>
      <Route path="/profile" element={isAuthenticated? <Layout> <ComingSoonPage /> </Layout>: <ComingSoonPage />}></Route>
      <Route path="/bookmarks" element={isAuthenticated? <Layout> <ComingSoonPage /> </Layout>: <ComingSoonPage />}></Route>
            
    </Routes>
  </>) 
  
} 



export default App;