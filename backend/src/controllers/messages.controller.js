import cloudinary from "../lib/cloudinary.js";
import { getRecieverid, io } from "../lib/socket.js";
import Message from "../models/messgae.model.js";
import User from "../models/user.model.js";

export const getUsersForSidebar= async(req,res)=>{
    try {
        const LoggedinUser=req.user._id;
        const filteredUsers=await User.find({_id:{$ne:LoggedinUser}}).select("-password");
        res.status(200).json(filteredUsers)

    } catch (error) {
        console.log("error in getUsersForSidebar:",error.message)
        res.status(500).json({error:"internal server error"})
        
    }

}


export const getMessages=async(req,res)=>{
    try {
        const {id:usertoChatid}=req.params;
        const myId=req.user._id;
        const messages=await Message.find({
            $or:[
                {senderId:myId,recieverId:usertoChatid},
                {senderId:usertoChatid,recieverId:myId}

            ]
        })
        res.status(200).json(messages)
    } catch (error) {
        console.log("error with getMessages route:",error.message);
        res.status(500).json({error:"internal server error"});
    }
}

export const sendMessage=async(req,res)=>{
    try {
         const {text,image}=req.body;
    const {id:recieverId}=req.params;
    const senderId=req.user._id;
    let imageUrl;
    if(image){
        const uploadResponse=await cloudinary.uploader.upload(image)
        imageUrl=uploadResponse.secure_url;

    }
    const newMessage=new Message({
        senderId,
        recieverId,
        text,
        image:imageUrl,
    });
    await newMessage.save();
    const socketRecieverid=getRecieverid(recieverId);
    if(socketRecieverid){
        console.log("damn mate");
        io.to(socketRecieverid).emit('newMessage',newMessage);
    }
    res.status(201).json(newMessage)
        
    } catch (error) {
        console.log("error with sendMessages route:",error.message);
        res.status(500).json({error:"internal server error"});
        
    }
   
}