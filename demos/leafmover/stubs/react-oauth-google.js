// Stand-in for @react-oauth/google in the demo: no Google script, no popup, no client id needed.
// "Sign in with Google" / "Sign up with Google" succeed at once with a placeholder token, which the in-browser
// sample backend accepts (sign-in lands on the sample shop; sign-up continues to "Tell us about yourself").
export const GoogleOAuthProvider = ({ children }) => children;

export function useGoogleLogin({ onSuccess } = {}) {
  return () => { setTimeout(() => onSuccess?.({ access_token: "demo-google-token" }), 300); };
}

export const googleLogout = () => {};
export const GoogleLogin = () => null;
