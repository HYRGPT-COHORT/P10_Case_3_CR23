import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import toast, { Toaster } from "react-hot-toast";

function Login() {
  const navigate = useNavigate();
const {login}=useAuth()
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validate = (data=form) => {
    let newErrors = {};

    if (!data.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = "Enter a valid email";
    }

    if (!data.password) {
      newErrors.password = "Password is required";
    } else if (data.password.length < 6) {
      newErrors.password = "Minimum 6 characters required";
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const {name, value}=e.target
    const updatedForm={...form,[name]:value}
    //setForm({ ...form, [e.target.name]: e.target.value });

    setForm(updatedForm)
    setErrors(validate(updatedForm));
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(form);

    if (Object.keys(validationErrors).length === 0) {
      console.log("Login Data:", form);
      // call API
      // navigate based on role from backend


      try{
        const res=await loginUser(form)
        const user=res.data;

        //storing user in localstorage
        //localStorage.setItem("user",JSON.stringify(user))
        login(user)
        toast.success("Login successful! Welcome back ")
        //role based authentiication
        if(user.role === "PROJECT_OWNER"){
          navigate("/ownerdashboard",{replace:true})
        }else if(user.role === "ASSIGNEE"){
          navigate("/assigneedashboard",{replace:true})
        }
      }catch(err){
console.log(err);
toast.error(err.response?.data?.message || "Login Failed")

      }

    } else {
      setErrors(validationErrors);
      setTouched({
        email: true,
        password: true,
      });
    }
  };

  const isValid = Object.keys(validate(form)).length === 0;

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center px-4">
      <Toaster position="top-right" />
      
      <div className="w-full max-w-md bg-[#161b22] border border-gray-800 rounded-2xl shadow-xl p-8">

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-white">
            Issue Tracker
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Sign in to continue
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label className="block text-sm text-gray-300 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              className="w-full px-3 py-2.5 rounded-md bg-[#0d1117] border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {touched.email && errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm text-gray-300 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              className="w-full px-3 py-2.5 rounded-md bg-[#0d1117] border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {touched.password && errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>

          {/* Button */}
          <button
            type="submit"
            disabled={!isValid}
            className={`w-full py-2.5 rounded-md font-medium transition ${
              isValid
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gray-700 text-gray-400 cursor-not-allowed"
            }`}
          >
            Sign In
          </button>

        </form>

        {/* Footer */}
        <p className="text-gray-400 text-sm text-center mt-6">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/signup")}
            className="text-blue-400 cursor-pointer hover:underline"
          >
            Sign up
          </span>
        </p>

      </div>
    </div>
  );
}

export default Login;