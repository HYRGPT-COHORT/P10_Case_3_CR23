import axios from "axios";
import BASE_URL from  "./config"

//creating axios instance
//Without an instance, every file would have to write this:
//// Without instance - repeated in EVERY file
// axios.get("http://localhost:8080/api/issues", {
//     headers: { "Content-Type": "application/json" }
// })

// axios.post("http://localhost:8080/api/projects/create", data, {
//     headers: { "Content-Type": "application/json" }
// })
const api=axios.create({
    baseURL:BASE_URL,
    headers:{
        "Content-Type":"application/json",
    }
})
//request interceptor
api.interceptors.request.use((config) => {
    return config;
});
//like a security gaurd
//response intrceptor 
api.interceptors.response.use(
    (response) => response,
    (error) => {
        return Promise.reject(error);
    }
);

export default api;


// import axios from "axios";
// import BASE_URL from  "./config"

// //creating axios instance
// const api=axios.create({
//     baseURL:BASE_URL,
//     headers:{
//         "Content-Type":"application/json",
//     }
// })

// api.interceptors.request.use((config)=>{
//     const token=localStorage.getItem("token")

//     if(token){
//         config.headers.Authorization=`Bearer ${token}`
//     }

//     return config;
// })

// export default api;