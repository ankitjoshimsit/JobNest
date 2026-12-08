import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import authRecruiter from "./slices/authRecruiter";
import currentJobsReducer from "./slices/currentJobsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    authRecruiter: authRecruiter,
    currentJobs: currentJobsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;