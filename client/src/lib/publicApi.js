import axios from 'axios';

// No auth interceptor: visitors are not logged in
const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export default publicApi;
