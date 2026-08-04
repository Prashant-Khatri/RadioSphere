import axios from "axios";

export const createApiClient=(token : string | null)=>{
    const BACKEND_URL=process.env.NEXT_PUBLIC_BACKEND_URL
    return axios.create({
        baseURL : BACKEND_URL,
        headers : {
            Authorization : token ? `Bearer ${token}` : "",
            "Content-Type" : "application/json"
        }
    })
}