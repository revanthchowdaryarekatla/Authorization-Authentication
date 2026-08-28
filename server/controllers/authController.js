import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';
import transporter from '../config/nodemailer.js';
import 'dotenv/config';
export const register=async (req,res)=>{

    const {name,email,password}=req.body;

    if(!name||!password||!email){
        return res.json({sucess:false,message:'missing details'});
    }
    try{
        const existingUser =await userModel.findOne({email});
        if(existingUser){
            return res.json({sucess:false,message:'User already exists'});
        }
        const hashedPassword=await bcrypt.hash(password,10);
        const user=new userModel({name,email,password:hashedPassword});
        await user.save();
        const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
        res.cookie('token',token,{
            httpOnly:true,
            secure:process.env.NODE_ENV==='production',
            sameSite:process.env.NODE_ENV==='production'?'none':'strict',
            maxAge:7*24*60*60*1000
        });
        // sending welcome email
        const mailOptions={
            from:process.env.SENDER_EMAIL,
            to:email,
            subject:"Welcome to Auth",
            text:`welcome to auth website. Your account has been created with email id: ${email}`,
        }
        await transporter.sendMail(mailOptions);
        return res.json({sucess:true});

    }catch(error){
        res.json({sucess:false,message:error.message});
    }
}
export const login=async (req,res)=>{
    const {email,password}=req.body;
    if(!password||!email){
        return res.json({sucess:false,message:'missing details'});
    }
    try{
        const user=await userModel.findOne({email});
        if(!user){
            return res.json({sucess:false,message:'Invalid email'});
        }
        const isMatch=await bcrypt.compare(password,user.password);

        if(!isMatch){
            return res.json({sucess:false,message:'Invalid password'});
        }
        const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
        res.cookie('token',token,{
            httpOnly:true,
            secure:process.env.NODE_ENV==='production',
            sameSite:process.env.NODE_ENV==='production'?'none':'strict',
            maxAge:7*24*60*60*1000
        });
        return res.json({sucess:true});

    }catch(error){
        res.json({sucess:false,message:error.message});
    }
}
export const logout=async (req,res)=>{
    try{
        res.clearCookie('token',{
            httpOnly:true,
            secure:process.env.NODE_ENV==='production',
            sameSite:process.env.NODE_ENV==='production'?'none':'strict',
        });
        return res.json({sucess:true,message:'logged out'});
    }catch(error){
        res.json({sucess:false,message:error.message});
    }
}
export const sendVerifyOtp = async(req,res)=>{
    try{
        const {userId}=req.body;
        const user=await userModel.findById(userId);
        if(user.isAccountVerified){
            return res.json({
                sucess:false,
                message:'Message Already verified'
            });
        }
        const otp=String(Math.floor(100000+Math.random()*900000));
        user.verifyOtp=otp;
        user.verifyOtpExpireAt=Date.now()+24*60*60*1000;
        await user.save();
        const mailOption={
            from:process.env.SENDER_EMAIL,
            to:user.email,
            subject:"Account Verification OTP",
            text:`Your OTP is ${otp}. Verify your account using using this OTP.`
        };
        await transporter.sendMail(mailOption);
        return res.json({
            sucess:true,
            message:"Verification OTP Sent on Email."
        });
    }catch(error){
        return res.json({
            sucess:false,
            message:error.message,
        });
    }
}
export const verifyEmail=async (req,res)=>{
    const {userId,otp}=req.body;
    if(!userId||!otp){
        return res.json({
            sucess:false,
            message:"Missing Details"
        });
    }
    try{
        const user=await userModel.findById(userId);
        if(!user){
             return res.json({
                sucess:false,
                message:'User not found'
            });
        }
        if(user.verifyOtp===''||user.verifyOtp!==otp){
            return res.json({
                sucess:false,
                message:'Invalid OTP'
            });
        }
        if(user.verifyOtpExpireAt<Date.now()){
            return res.json({
                sucess:false,
                message:'OTP Expired'
            });
        }
        user.isAccountVerified=true;
        user.verifyOtp='';
        user.verifyOtpExpireAt=0;
        await user.save();
        return res.json({
            sucess:true,
            message:'Email verified sucessfully'
        });
    }catch(error){
       return res.json({
            sucess:false,
            message:error.message,
        }); 
    }
}
//check if user is authenticated
export const isAuthenticated=async(req,res)=>{
    try{  
        return res.json({sucess:true});
    }catch(error){
        return res.json({
            sucess:false,
            message:error.message
        });
    }
}

//send password reset otp
export const sendResetOtp=async (req,res)=>{
    const {email}=req.body;
    if(!email){
        return res.json({
            sucess:false,
            message:"Email required"
        });
    }
    try{
        const user=await userModel.findOne({email});
        if(!user){
            return res.json({
                sucess:false,
                message:"User not Found"
            });
        }
        const otp=String(Math.floor(100000+Math.random()*900000));
        user.resetOtp=otp;
        user.resetOtpExpireAt=Date.now()+15*60*1000;
        await user.save();
        const mailOption={
            from:process.env.SENDER_EMAIL,
            to:user.email,
            subject:"Password reset OTP",
            text:`Your OTP for resetting your password is ${otp}. Use this OTP to proceed with resetting your password.`
        };
        await transporter.sendMail(mailOption);
        return res.json({
            sucess:true,
            message:"OTP Sent to your Email."
        });
    }catch(error){
        return res.json({
            sucess:false,
            message:error.message
        });
    }
}
//reset your password
export const resetPassword=async(req,res)=>{
    const {email,otp,newPassword}=req.body;
    if(!email||!otp||!newPassword){
        return res.json({
            sucess:false,
            message:"email,OTP, and new password are required"
        });
    }
    try{
        const user=await userModel.findOne({email});
        if(!user){
            return res.json({
                sucess:false,
                message:"User not found"
            });
        }
        if(user.resetOtp===""||user.resetOtp!==otp){
            return res.json({
                sucess:false,
                message:"Invalid OTP"
            });
        }
        if(user.resetOtpExpireAt<Date.now()){
            return res.json({
                sucess:false,
                message:"OTP Expired"
            });
        }
        const hashedPassword=await bcrypt.hash(newPassword,10);
        user.password=hashedPassword;
        user.resetOtpExpireAt=0;
        user.resetOtp='';
        await user.save();
        return res.json({
            sucess:true,
            message:"Password has been reset sucessfully"
        });
    }catch{
        return res.json({
            sucess:false,
            message:error.message
        });
    }
}