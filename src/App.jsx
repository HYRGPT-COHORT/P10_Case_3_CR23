import { useState } from 'react'

import './App.css'
import { BrowserRouter, Routes,Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Signup from './pages/auth/SignUp'
import Dashboard from './pages/projectowner/Dashboard'
import CreateProject from './pages/projectowner/CreateProject'
import CreateIssue from './pages/projectowner/CreateIssue'
import IssueDetails from './pages/projectowner/IssueDetails'
import EditIssue from './pages/projectowner/EditIssue'
import AssigneeDashboard from './pages/assignee/AssigneeDashboard'
import AssigneeIssueDetails from './pages/assignee/AssigneeIsseDetails'
import ProtectedRoute from './routes/ProtectedRoute'
import NotFound from './pages/NotFound'
function App() {
  

  return (
    
     <BrowserRouter>
     <Routes>
      <Route path="/" element={<Landing/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/signup" element={<Signup/>}/>

      {/* Project Owner nested routes */}
      <Route element={<ProtectedRoute allowedRoles={["PROJECT_OWNER"]}/>}>
        <Route path="/ownerdashboard" element={<Dashboard/>}/>
        <Route path="/ownerdashboard/createproject" element={<CreateProject/>}/>
        <Route path="/ownerdashboard/createissue" element={<CreateIssue/>}/>
        <Route path="/ownerdashboard/issuedetails/:id" element={<IssueDetails/>}/>
        <Route path="/ownerdashboard/editissuepage" element={<EditIssue/>}/>
      </Route>

      {/* Assignee nested routes */}
      <Route element={<ProtectedRoute allowedRoles={["ASSIGNEE"]}/>}>
        <Route path="/assigneedashboard" element={<AssigneeDashboard/>}/>
        <Route path="/assignee/issue/:id" element={<AssigneeIssueDetails/>}/>
      </Route>

      <Route path='*' element={<NotFound/>}/>

     </Routes>
     </BrowserRouter>
    
  )
}

export default App
