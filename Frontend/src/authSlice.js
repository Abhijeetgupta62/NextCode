import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from './utils/axiosClient';


// REGISTER USER
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post(
        '/user/register',
        userData
      );
      return response.data;
    } 
    catch(error){
      return rejectWithValue(
        error.response?.data?.message ||
        "Registration failed"
      );
    }
  }
);

// FORGOT PASSWORD
export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async (emailId, { rejectWithValue }) => {
    try{
      const response = await axiosClient.post(
        '/user/forgot-password',
        {
          emailId
        }
      );
      return response.data;
    } 
    catch(error){
      return rejectWithValue(
        error.response?.data?.message ||
        "Failed to send reset OTP"
      );
    }
  }
);

// RESET PASSWORD
export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async ({ emailId, resetOtp, newPassword }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post(
        '/user/reset-password',
        {
          emailId,
          resetOtp,
          newPassword
        }
      );
      return response.data;
    } 
    catch(error){
      return rejectWithValue(
        error.response?.data?.message ||
        "Failed to reset password"
      );
    }
  }
);

// VERIFY OTP
export const verifyOTP = createAsyncThunk(
  'auth/verifyOTP',
  async ({ emailId, otp }, { rejectWithValue }) => {
    try{
      const response = await axiosClient.post(
        '/user/verify-otp',
        {
          emailId,
          otp
        }
      );
      return response.data;
    } 
    catch(error){
      return rejectWithValue(
        error.response?.data?.message ||
        "OTP verification failed"
      );
    }
  }
);

// RESEND OTP
export const resendOTP = createAsyncThunk(
  'auth/resendOTP',
  async (emailId, { rejectWithValue }) => {
    try{
      const response = await axiosClient.post(
        '/user/resend-otp',
        {
          emailId
        }
      );
      return response.data;
    } 
    catch(error){
      return rejectWithValue(
        error.response?.data?.message ||
        "Failed to resend OTP"
      );
    }
  }
);

// LOGIN
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try{
      const response = await axiosClient.post(
        '/user/login',
        credentials
      );
      return response.data.user;
    } 
    catch(error){
      return rejectWithValue(
        error.response?.data?.message || "Invalid Credentials"
      );
    }
  }
);

// LOGOUT
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try{
      await axiosClient.post('/user/logout');
      return null;
    } 
    catch(error){
      return rejectWithValue(error);
    }
  }
);

// CHECK AUTH
export const checkAuth = createAsyncThunk(
  'auth/check',
  async (_, { rejectWithValue }) => {
    try{
      const { data } = await axiosClient.get('/user/check');
      return data.user;
    } 
    catch(error){
      if (error.response?.status === 401) {
        return null;
      }
      return rejectWithValue(error);
    }
  }
);


// AUTH SLICE
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null
  },

  reducers: {
    updateUser: (state, action) => {
      state.user = action.payload;
    },
  },

  extraReducers: (builder)=>{
    builder

      // REGISTER
      .addCase(registerUser.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(registerUser.fulfilled, (state)=>{
        state.loading = false;
        // User is NOT authenticated yet.
        // Email verification is still pending.
        state.isAuthenticated = false;
        state.user = null;
      })

      .addCase(registerUser.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload || 'Something went wrong';
        state.isAuthenticated = false;
        state.user = null;
      })
     
      // FORGOT PASSWORD
      .addCase(forgotPassword.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(forgotPassword.fulfilled, (state)=>{
        state.loading = false;
        state.error = null;
      })

      .addCase(forgotPassword.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload || "Failed to send reset OTP";
      })
      
      // RESET PASSWORD
      .addCase(resetPassword.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(resetPassword.fulfilled, (state)=>{
        state.loading = false;
        state.error = null;
      })

      .addCase(resetPassword.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload || "Failed to reset password";
      })
      
      // VERIFY OTP
      .addCase(verifyOTP.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(verifyOTP.fulfilled, (state, action)=>{
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.error = null;
      })

      .addCase(verifyOTP.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload || "OTP verification failed";
      })
      
      // RESEND OTP
      .addCase(resendOTP.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(resendOTP.fulfilled, (state)=>{
        state.loading = false;
        state.error = null;
      })

      .addCase(resendOTP.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload || "Failed to resend OTP";
      })
      
      // LOGIN
      .addCase(loginUser.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(loginUser.fulfilled, (state, action)=>{
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.error = null;
      })

      .addCase(loginUser.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload || "Invalid Credentials";
        state.isAuthenticated = false;
        state.user = null;
      })

      
      // CHECK AUTH
      .addCase(checkAuth.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(checkAuth.fulfilled, (state, action)=>{
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })

      .addCase(checkAuth.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload?.message || 'Something went wrong';
        state.isAuthenticated = false;
        state.user = null;
      })

      // LOGOUT
      .addCase(logoutUser.pending, (state)=>{
        state.loading = true;
        state.error = null;
      })

      .addCase(logoutUser.fulfilled, (state)=>{
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })

      .addCase(logoutUser.rejected, (state, action)=>{
        state.loading = false;
        state.error = action.payload?.message || 'Something went wrong';
        state.isAuthenticated = false;
        state.user = null;
      });
  }
});


export const { updateUser } = authSlice.actions;



export default authSlice.reducer;