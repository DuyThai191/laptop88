import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Request interceptor: tự động gắn JWT Token từ localStorage vào header Authorization
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: chuẩn hóa dữ liệu trả về và bóc tách thông điệp lỗi nghiệp vụ
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (typeof window !== "undefined" && error.response?.status === 401) {
      // Có thể xử lý xóa token hoặc điều hướng đăng nhập nếu cần
    }
    const message =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      error.message ||
      "Đã có lỗi xảy ra. Vui lòng thử lại.";
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
