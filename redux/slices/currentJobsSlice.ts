import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CurrentJobsState {
  lastBellPressedAt: string | null;
  jobsCountAtBellPressed: number;
  userEmail: string | null;
count: number;
lastReloadAt: number | null;

  lastAutoRefreshAt: string | null;
  jobsCountAtAutoRefresh: number;
  diff:number;
}

const initialState: CurrentJobsState = {
  userEmail: null,
count: 0,
lastReloadAt: null,
  lastBellPressedAt: null,
  jobsCountAtBellPressed: 0,

  lastAutoRefreshAt: null,
  jobsCountAtAutoRefresh: 0,
  diff:0
};

const currentJobsSlice = createSlice({
  name: "currentJobs",
  initialState,

  reducers: {
    setBellPressedSnapshot: (
      state,
      action: PayloadAction<{
        timestamp: string;
        count: number;
        diff:number
      }>
    ) => {
      state.lastBellPressedAt = action.payload.timestamp;
      state.jobsCountAtBellPressed = Math.max(
        0,
        action.payload.count
      );
      state.diff=0
    },

    setAutoRefreshSnapshot: (
      state,
      action: PayloadAction<{
        timestamp: string;
        count: number;
        diff:number
      }>
    ) => {
      state.lastAutoRefreshAt = action.payload.timestamp;
      state.jobsCountAtAutoRefresh = Math.max(
        0,
        action.payload.count
      );
      state.diff=action.payload.diff
    },
  },
});

export const {
  setBellPressedSnapshot,
  setAutoRefreshSnapshot,
} = currentJobsSlice.actions;

export default currentJobsSlice.reducer;