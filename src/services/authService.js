import API from "./api";

const storedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch (_) {
    return null;
  }
};

const authService = {
  register: (data) => API.post("/register", data),
  login: async (data) => {
    const res = await API.post("/login", data);
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    return res;
  },
  logout: async () => {
    try {
      await API.post("/logout");
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  },
  getMe: () => API.get("/me"),
  isLoggedIn: () => !!localStorage.getItem("token"),
  getUser: storedUser,
  isAdmin: () => {
    const user = storedUser();
    return user?.role === "admin";
  },
};

export default authService;
