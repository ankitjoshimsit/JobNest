import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  isLoggedIn: boolean;
  user: string | null;
}

const initialState: AuthState = {
  isLoggedIn: false,
  user: null,
};

const authRecruiter = createSlice({
  name: "authRecruiter",
  initialState,

  reducers: {
    login: (state, action: PayloadAction<string>) => {
      state.isLoggedIn = true;
      state.user = action.payload;
    },

    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
    },
  },
});

export const { login, logout } = authRecruiter.actions;

export default authRecruiter.reducer;