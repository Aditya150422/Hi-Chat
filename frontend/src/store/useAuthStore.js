import {create} from "zustand"
import { AxiosInstance } from "../lib/axios"
import toast from "react-hot-toast";
import {io} from "socket.io-client";
import { AlertCircle } from "lucide-react";
const BASE_URL ="http://localhost:5001";


export const useAuthStore=create((set,get)=>({
    authUser:null,
    isSignningUp:false,
    isLggingIn:false,
    isUpdatingProfile:false,
    onlineUsers:[],
    socket:null,


    isCheckingAuth:true,

    checkAuth:async()=>{
        try {
            const res=await AxiosInstance.get("/auth/check");
            set({authUser:res.data});
            get().connectSocket();
        } catch (error) {
            console.log("error in checkauth",error);
            set({authUser:null});
            
        }finally{
            set({isCheckingAuth:false});
        }
    },
    signup:async(data)=>{
        set({isSignningUp:true});
        try {
            const res=await AxiosInstance.post("/auth/signup",data);
            set({authUser:res.data});
            toast.success("Account created successfully");
            get().connectSocket();
            
        } catch (error) {
            toast.error(error.response.data.message);
            
        }finally{
            set({isSignningUp:false});
        }

    },
    logout:async()=>{
        try {
            await AxiosInstance.post('/auth/logout');
            set({authUser:null})
            toast.success("logged out successfully");
            get().disconnectSocket();
        } catch (error) {
            toast.error(error.response.data.message);
            
        }
    },
    login:async(data)=>{
        set({isLggingIn:true});
        try {
            const res=await AxiosInstance.post("/auth/login",data);
            set({authUser:res.data})
            toast.success("Logged In successfully");
            get().connectSocket();
        } catch (error) {
            toast.error(error.response.data.message)

            
        }finally{
            set({isLggingIn:false})
        }
    },
    updateProfile:async(data)=>{
        set({isUpdatingProfile:true});
        try {
            const res=await AxiosInstance.put("/auth/update-profile",data);
            if (!res){
                console.log("Not worked")
                return
            }
            set({authUser:res.data});
            toast.success("profile updated successfully");
        } catch (error) {
            toast.error(error.response.data.message);
        }finally{
            set({isUpdatingProfile:false});
        }
    },
    connectSocket:()=>{
        const {authUser}=get();
        if(!authUser||get().socket?.connected) return;
        const socket=io(BASE_URL,{
            query:{
                userId:authUser._id
            }
        });
        socket.connect();
        set({socket:socket});
        socket.on('getOnlineUsers',(userIds)=>{
            set({onlineUsers:userIds});
        })


    },
    disconnectSocket:()=>{
        if(get().socket?.connected) get().socket.disconnect()

    }
}))