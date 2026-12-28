// The customer's login state in this browser, shared by the navbar and shop pages.

export const LOGIN_REQUESTED = "loginRequested";

export const isLoggedIn = () =>
  Boolean(localStorage.getItem("userToken") && localStorage.getItem("userId"));

// Opens the login window (see Navbar) with a message saying why it is needed.
export const requestLogin = (message) =>
  window.dispatchEvent(new CustomEvent(LOGIN_REQUESTED, { detail: message }));
