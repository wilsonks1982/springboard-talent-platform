import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  step: "WELCOME",

  registrationInitialized: false,

  ndaAccepted: false,
  ndaScrolledToEnd: false,

  privacyAccepted: false,
  privacyScrolledToEnd: false,

  account: {
    fullName: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    confirmPassword: "",
  },

  employmentSituation: "",

  employmentDetails: {
    nonEmploymentReason: "",
    lastWorkingDate: "",
    readyFromDate: "",
    plannedSabbaticalStartDate: "",
  },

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

    setNdaScrolledToEnd(state, action) {
      state.ndaScrolledToEnd = action.payload;
    },

    acceptNda(state) {
      state.ndaAccepted = true;
    },

    setPrivacyScrolledToEnd(state, action) {
      state.privacyScrolledToEnd = action.payload;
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

    updateEmploymentDetails(state, action) {
      state.employmentDetails = {
        ...state.employmentDetails,
        ...action.payload,
      };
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
  setNdaScrolledToEnd,
  acceptNda,
  setPrivacyScrolledToEnd,
  acceptPrivacy,
  updateAccount,
  setSituation,
  updateEmploymentDetails,
  setUserId,
  setError,
  setNdaAccepted,
  setPrivacyAccepted,
  reset,
} = slice.actions;

export default slice.reducer;
