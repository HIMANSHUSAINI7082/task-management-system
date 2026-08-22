import axios from "axios";

const API = axios.create({
    baseURL: "https://task-management-system-dyw2.onrender.com/api"
});

export default API;