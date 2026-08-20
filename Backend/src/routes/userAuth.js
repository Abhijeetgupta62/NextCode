const express = require('express');
const authRouter =  express.Router();
const {register, login,logout, adminRegister,deleteProfile, 
    updateProfilePhoto, verifyOTP, resendOTP, forgotPassword, resetPassword} = require('../controllers/userAuthent')
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require('../middleware/adminMiddleware');



authRouter.post('/register', register);
authRouter.post('/verify-otp', verifyOTP);
authRouter.post('/resend-otp', resendOTP);
authRouter.post('/forgot-password', forgotPassword);
authRouter.post('/reset-password', resetPassword);

authRouter.post('/login', login);
authRouter.post('/logout', userMiddleware, logout);
authRouter.put('/profile-photo', userMiddleware, updateProfilePhoto);
authRouter.post('/admin/register', adminMiddleware ,adminRegister);
authRouter.delete('/deleteProfile',userMiddleware,deleteProfile);
authRouter.get('/check',userMiddleware,(req,res)=>{
    const reply = {
        firstName: req.result.firstName,
        emailId: req.result.emailId,
        _id:req.result._id,
        role:req.result.role, 
        profilePhoto: req.result.profilePhoto
    }

    res.status(200).json({
        user:reply,
        message:"Valid User"
    });
})
// authRouter.get('/getProfile',getProfile);




module.exports = authRouter;