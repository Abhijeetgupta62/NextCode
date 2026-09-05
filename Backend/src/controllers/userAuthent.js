const redisClient = require("../config/redis");
const User =  require("../models/user")
const validate = require('../utils/validator');
const bcrypt = require("bcrypt");
const jwt = require('jsonwebtoken');
const Submission = require("../models/submission")
// const resend = require("../config/mail");
const brevo = require("../config/mail");
const crypto = require("crypto");


// to register new user
const register = async (req, res)=>{
    try {
        // Validate data
        validate(req.body);
        const { firstName, emailId, password } = req.body;

        // Check if email already exists
        const existingUser = await User.findOne({ emailId });

        if(existingUser){
            if(existingUser.isVerified) throw new Error("Email already registered");
             
            //If previous account is unverified remove it so user can register again
            await User.findByIdAndDelete(existingUser._id);
        }

        // Generate 6 Digits OTP
        const otp = crypto.randomInt(100000, 1000000).toString(); // crypto se kr rhe hain
        const hashedOtp = await bcrypt.hash(otp, 10); // hashcode me convert

        // OTP valid for 3 minutes
        const otpExpiry = new Date(
            Date.now() + 3 * 60 * 1000
        );

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);
       
        // Create User
        const user = await User.create({
            firstName,
            emailId,
            password: hashedPassword,
            role: "user",
            isVerified: false,
            otp: hashedOtp,
            otpExpiry
        });

        // Send OTP Email
        await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: process.env.BREVO_SENDER_NAME,
                email: process.env.BREVO_SENDER_EMAIL
            },

            to: [
                {
                    email: emailId
                }
            ],

            subject: "NextCode Email Verification",

            htmlContent: `
                <div style="font-family: Arial, sans-serif;">

                    <h2>Welcome to NextCode!</h2>

                    <p>Thank you for creating an account.</p>

                    <p>Your email verification OTP is:</p>

                    <h1 style="letter-spacing: 8px;">
                        ${otp}
                    </h1>

                    <p>
                        This OTP will expire in
                        <strong>3 minutes</strong>.
                    </p>

                    <p>
                        If you did not create this account,
                        you can ignore this email.
                    </p>

                </div>
            `
        });

        // Response
        res.status(201).json({
            message: "OTP sent to your email",
            emailId: user.emailId
        });
    }
    catch(err){
        console.log("REGISTER ERROR:", err);
        res.status(400).json({
            message: err.message
        });
    }
};

// to verify the otp
const verifyOTP = async (req, res)=>{
    try{
        const { emailId, otp } = req.body;

        if(!emailId || !otp) throw new Error("Email and OTP are required");

        // Find user
        const user = await User.findOne({ emailId });
        if(!user) throw new Error("User not found");

        // Already verified
        if(user.isVerified) throw new Error("Email is already verified");

        // Check OTP expiry
        if(!user.otpExpiry || user.otpExpiry<new Date()) throw new Error("OTP has expired");

        // Check OTP
        const isOtpValid = await bcrypt.compare(otp, user.otp); // jo otp send kia gya aur jo otp user enter kr rha usko compare kia ja rha
        if(!isOtpValid) throw new Error("Invalid OTP");

        // Verify User
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpiry = undefined;
        await user.save();

        // Create JWT
        const token = jwt.sign(
            {
                _id: user._id,
                emailId: user.emailId,
                role: user.role
            },
            process.env.JWT_KEY,
            {
                expiresIn: 60 * 60
            }
        );

        // Cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite:
                process.env.NODE_ENV === 'production'
                    ? 'none'
                    : 'lax',
            maxAge: 60 * 60 * 1000
        });

        // Response
        res.status(200).json({
            user: {
                firstName: user.firstName,
                emailId: user.emailId,
                _id: user._id,
                role: user.role,
                profilePhoto: user.profilePhoto
            },
            message: "Email verified successfully"
        });
    }
    catch(err){
        console.log("VERIFY OTP ERROR:", err);
        res.status(400).json({
            message: err.message
        });
    }
};

// to resend the otp
const resendOTP = async (req, res)=>{
    try{
        const { emailId } = req.body;
        if(!emailId) throw new Error("Email is required");

        const user = await User.findOne({ emailId });

        if(!user) throw new Error("User not found");
        if(user.isVerified) throw new Error("Email is already verified");

        // Generate new 6 digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();
        const hashedOtp = await bcrypt.hash(otp, 10);

        // New OTP valid for 3 minutes
        const otpExpiry = new Date(
            Date.now() + 3 * 60 * 1000
        );

        // Update user in db
        user.otp = hashedOtp;
        user.otpExpiry = otpExpiry;
        await user.save();

        // Send new OTP
        await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: process.env.BREVO_SENDER_NAME,
                email: process.env.BREVO_SENDER_EMAIL
            },

            to: [
                {
                    email: emailId
                }
            ],

            subject: "NextCode - New OTP",

            htmlContent: `
                <div style="font-family: Arial, sans-serif;">

                    <h2>NextCode Email Verification</h2>

                    <p>Your new verification OTP is:</p>

                    <h1 style="letter-spacing: 8px;">
                        ${otp}
                    </h1>

                    <p>
                        This OTP will expire in
                        <strong>3 minutes</strong>.
                    </p>

                    <p>
                        If you did not request this OTP,
                        please ignore this email.
                    </p>

                </div>
            `
        });

        res.status(200).json({
            message: "New OTP sent to your email"
        });

    } 
    catch(err){
        console.log("RESEND OTP ERROR:", err);
        res.status(400).json({
            message: err.message
        });
    }
};

// to login existing user
const login = async (req,res)=>{
    try{
        const {emailId, password} = req.body;
        if(!emailId) throw new Error("Invalid Credentials");
        if(!password) throw new Error("Invalid Credentials");

        const user = await User.findOne({ emailId });
        if(!user) throw new Error("Invalid Credentials");
        
        if(!user.isVerified) throw new Error("Please verify your email first");
        
        const match = await bcrypt.compare(password, user.password);

        if(!match) throw new Error("Invalid Credentials");

        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role:user.role,
            profilePhoto: user.profilePhoto,
        }

        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 60 * 60 * 1000
        });

        res.status(201).json({
            user:reply,
            message:"Login Successfully"
        })
    }
    catch(err){
        console.log("LOGIN ERROR:", err);
        res.status(401).json({
            message: err.message
        });
    }
}

// to logOut logged user 
const logout = async(req,res)=>{
    try{
        const {token} = req.cookies;
        const payload = jwt.decode(token);
        // Token add kar dung Redis ke blockList
        await redisClient.set(`token:${token}`,'Blocked');

        // Cookies ko clear kar dena.....
        await redisClient.expireAt(`token:${token}`,payload.exp);
        
        res.cookie("token", null, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            expires: new Date(0)
        });
        res.send("Logged Out Succesfully");
    }
    catch(err){
       res.status(503).send("Error: "+err);
    }
}

// to forgot the password
const forgotPassword = async (req, res)=>{
    try{
        const { emailId } = req.body;
        if(!emailId) throw new Error("Email is required");
        const user = await User.findOne({ emailId });

        // Security ke liye exact existence reveal nahi karenge
        if(!user){
            return res.status(200).json({
                message: "If this email is registered, a reset OTP has been sent"
            });
        }

        if(!user.isVerified) throw new Error("Please verify your email first");

        // Generate 6 digit reset OTP
        const resetOtp = crypto.randomInt(100000, 1000000).toString();
        const hashedResetOtp = await bcrypt.hash(resetOtp,10);

        // OTP valid for 3 minutes
        const resetOtpExpiry = new Date(
            Date.now() + 3 * 60 * 1000
        );

        // Save reset OTP
        user.resetOtp = hashedResetOtp;
        user.resetOtpExpiry = resetOtpExpiry;
        await user.save();

        // Send email
        await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: process.env.BREVO_SENDER_NAME,
                email: process.env.BREVO_SENDER_EMAIL
            },

            to: [
                {
                    email: emailId
                }
            ],

            subject: "NextCode - Password Reset OTP",

            htmlContent: `
                <div style="font-family: Arial, sans-serif;">

                    <h2>NextCode Password Reset</h2>

                    <p>
                        We received a request to reset your password.
                    </p>

                    <p>Your password reset OTP is:</p>

                    <h1 style="letter-spacing: 8px;">
                        ${resetOtp}
                    </h1>

                    <p>
                        This OTP will expire in
                        <strong>3 minutes</strong>.
                    </p>

                    <p>
                        If you did not request a password reset,
                        please ignore this email.
                    </p>

                </div>
            `
        });

        res.status(200).json({
            message: "If this email is registered, a reset OTP has been sent"
        });

    } 
    catch(err){
        console.log("FORGOT PASSWORD ERROR:", err);
        res.status(400).json({
            message: err.message
        });
    }
};

// to reset the password
const resetPassword = async (req, res)=>{
    try {
        const{
            emailId,
            resetOtp,
            newPassword
        } = req.body;

        // Check input
        if(!emailId || !resetOtp || !newPassword) {
            throw new Error(
                "Email, OTP and new password are required"
            );
        }

        // Password length
        if(newPassword.length < 8) {
            throw new Error(
                "Password must be at least 8 characters"
            );
        }

        // Find user
        const user = await User.findOne({ emailId });
        if(!user) throw new Error("Invalid OTP");

        // Check OTP expiry
        if(!user.resetOtpExpiry || user.resetOtpExpiry<new Date()){
            throw new Error("OTP has expired");
        }

        // Check OTP
        const isResetOtpValid = await bcrypt.compare(resetOtp, user.resetOtp);
        if(!isResetOtpValid) throw new Error("Invalid OTP");

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword,10);

        // Update password
        user.password = hashedPassword;

        // Clear reset OTP
        user.resetOtp = undefined;
        user.resetOtpExpiry = undefined;
        await user.save();

        res.status(200).json({
            message: "Password reset successfully"
        });
    } 
    catch(err){
        console.log("RESET PASSWORD ERROR:", err);
        res.status(400).json({
            message: err.message
        });
    }
};

// to register admin
const adminRegister = async(req,res)=>{
    try{
        // validate the data;
        //   if(req.result.role!='admin')
        //     throw new Error("Invalid Credentials");  
        validate(req.body); 
        const {firstName, emailId, password}  = req.body;

        req.body.password = await bcrypt.hash(password, 10);
        
        const user =  await User.create(req.body);
        const token =  jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 60*60});
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 60 * 60 * 1000
        });
        res.status(201).send("User Registered Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    } 
} 

// to delete user profile
const deleteProfile = async(req,res)=>{
    try{
       const userId = req.result._id;
        // userSchema delete
        await User.findByIdAndDelete(userId);
        // Submission se bhi delete karo...
        // await Submission.deleteMany({userId});
        res.status(200).send("Deleted Successfully");
    }
    catch(err){
        res.status(500).send("Internal Server Error");
    }
}

// to update photo of profile
const updateProfilePhoto = async (req, res)=>{
    try{
        const { profilePhoto } = req.body;
        if(!profilePhoto){
            return res.status(400).json({
                message: "Profile photo URL is required"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.result._id,
            {
                profilePhoto: profilePhoto
            },
            { new: true }
        ).select("-password");

        if(!user){
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "Profile photo updated successfully",
            user: user
        });

    } 
    catch(error){
        console.error("Profile photo update error:", error);
        res.status(500).json({
            message: "Failed to update profile photo"
        });
    }
};





module.exports = {register, login,logout,adminRegister,deleteProfile, 
    updateProfilePhoto, verifyOTP, resendOTP, forgotPassword, resetPassword};