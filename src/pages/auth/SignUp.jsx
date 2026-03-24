import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../../api/auth";
import toast, { Toaster } from "react-hot-toast";

function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    profileImage: "",
    role: "",
  });

  const [errors, setErrors] = useState({});
//stores the value of form state 
  const validate = (data=form) => {
    let newErrors = {};

    if (!data.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!data.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(data.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!data.password) {
      newErrors.password = "Password is required";
    } else if (data.password.length < 6) {
      newErrors.password = "Minimum 6 characters required";
    }

    if (!data.profileImage) {
      newErrors.profileImage = "Profile image URL required";
    }

    if (!data.role) {
      newErrors.role = "Please select a role";
      
      
    }

    return newErrors;
  };

  const handleChange = (e) => {
const  {name,value}=e.target
const updatedForm={...form,[name]:value}



  //  setForm({ ...form, [e.target.name]: e.target.value });
  setForm(updatedForm)
    setErrors(validate(updatedForm));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();   // stop browser page reload
    const validationErrors = validate();

    if (Object.keys(validationErrors).length === 0) {
      console.log("Signup Data:", form);

      // later: API call
      // navigate("/login");

      try{
        await registerUser(form)

        toast.success("Signup successful! Redirecting...")
        setTimeout(() => navigate("/login"), 1500)
      }
      catch(err){
        console.log(err)
//optional chainning- it will prevent the app crash when there is a error
        if(err.response?.data){
          const backendErrors = err.response.data;
          if(err.response?.status === 409){
            alert(err.response.data.message)
          }else{
            alert(backendErrors.message || "Signup failed. Please try again.")
          }
        }else{
          alert("something went wrong ")
        }

      }
    } else {
      setErrors(validationErrors);
    }
  };

  const isValid = Object.keys(validate()).length === 0;

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center px-4">
      <Toaster position="top-right" />

      <div className="bg-[#161b22] p-8 rounded-xl shadow-xl w-full max-w-2xl">

        <h2 className="text-3xl font-bold text-center text-white mb-8">
          Create your account
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Name */}
          <div className="col-span-1 md:col-span-2">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              className="w-full p-3 rounded-md bg-[#0d1117] border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              className="w-full p-3 rounded-md bg-[#0d1117] border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="w-full p-3 rounded-md bg-[#0d1117] border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
          </div>

          {/* Profile Image */}
          <div className="col-span-1 md:col-span-2">
            <input
              type="text"
              name="profileImage"
              placeholder="Profile Image URL"
              value={form.profileImage}
              onChange={handleChange}
              className="w-full p-3 rounded-md bg-[#0d1117] border border-gray-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
            {errors.profileImage && (
              <p className="text-red-500 text-sm mt-1">{errors.profileImage}</p>
            )}
          </div>

          {/* Role */}
          <div className="col-span-1 md:col-span-2">
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="w-full p-3 rounded-md bg-[#0d1117] border border-gray-700 text-white"
            >
              <option value="">Select Role</option>
              <option value="PROJECT_OWNER">Project Owner</option>
              <option value="ASSIGNEE">Assignee</option>
            </select>
            {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role}</p>}
          </div>

          {/* Submit Button */}
          <div className="col-span-1 md:col-span-2 mt-2">
            <button
              type="submit"
              disabled={!isValid}
              className={`w-full py-3 rounded-md font-semibold transition ${
                isValid
                  ? "bg-blue-500 hover:bg-blue-600 text-white"
                  : "bg-gray-700 text-gray-400 cursor-not-allowed"
              }`}
            >
              Create Account
            </button>
          </div>

        </form>

        {/* Login Link */}
        <p className="text-gray-400 text-sm text-center mt-6">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-blue-400 cursor-pointer hover:underline"
          >
            Login
          </span>
        </p>

      </div>
    </div>
  );
}

export default Signup;