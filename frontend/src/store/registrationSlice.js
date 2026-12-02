import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  step: "WELCOME",

  registrationInitialized: false,

  ndaAccepted: false,
  privacyAccepted: false,

  account: {
    fullName: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    confirmPassword: "",
  },

  employmentSituation: "",

  userId: null,

  emailVerified: false,
  phoneVerified: false,

  error: null,
};

const slice = createSlice({
  name: "registration",

  initialState,

  reducers: {
    hydrateStatus(state, action) {
      const p = action.payload;

      state.registrationInitialized = true;

      state.userId = p.userId ?? state.userId;

      state.ndaAccepted = !!p.ndaAccepted;
      state.privacyAccepted = !!p.privacyAccepted;

      state.emailVerified = !!p.emailVerified;
      state.phoneVerified = !!p.phoneVerified;

      state.employmentSituation =
        p.employmentSituation ?? state.employmentSituation;

      state.step = p.currentStep ?? state.step;

      state.error = null;
    },

    setStep(state, action) {
      state.step = action.payload;
      state.error = null;
    },

    acceptNda(state) {
      state.ndaAccepted = true;
    },

    acceptPrivacy(state) {
      state.privacyAccepted = true;
    },

    setNdaAccepted(state, action) {
      state.ndaAccepted = !!action.payload;
    },

    setPrivacyAccepted(state, action) {
      state.privacyAccepted = !!action.payload;
    },

    updateAccount(state, action) {
      state.account = {
        ...state.account,
        ...action.payload,
      };
    },

    setSituation(state, action) {
      state.employmentSituation = action.payload;
    },

    setUserId(state, action) {
      state.userId = action.payload;
    },

    setError(state, action) {
      state.error = action.payload;
    },

    reset() {
      return initialState;
    },
  },
});

export const {
  hydrateStatus,
  setStep,
  acceptNda,
  acceptPrivacy,
  updateAccount,
  setSituation,
  setUserId,
  setError,
  setNdaAccepted,
  setPrivacyAccepted,
  reset,
} = slice.actions;

export default slice.reducer;
