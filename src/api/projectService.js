import api from "./axios"
//to get all projects
export const getAllProjects=()=>{
    return api.get("/projects")
}
 
//get projects by owner
export const getProjectsByOwner=(ownerId)=>{
    return api.get(`/projects/owner/${ownerId}`)
}
 
// //get project by id
 
// export const getProjectById =(ownerId)=>{
//     return api.get(`/projects/${ownerId}`)
// }
 
//get issues by project id
 
export const getIssuesByProject=(projectId)=>{
    return api.get(`/projects/${projectId}/issues`)
}
 
export const createProject=(data)=>{
    return api.post("/projects/create",data)
}