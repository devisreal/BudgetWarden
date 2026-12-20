// Checks if the visitor is logged in when the app first loads, and shares the
// answer with the public pages (e.g. to show "Get Started" or "Go to Dashboard").
import { type ReactNode, createContext, useEffect, useState } from "react";

import { validateAuth } from "../../../utils/api";

// Until the check is finished we don't know the answer, so isLoading is true
const AuthContext = createContext({ isLoggedIn: false, isLoading: true });

type AuthProviderProps = {
  children: ReactNode; // ReactNode = anything React can show on the page
};

function AuthProvider({ children }: AuthProviderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  async function checkAuth() {
    const token = localStorage.getItem("authToken");

    // No token means they never logged in, so there is nothing to check
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const data = await validateAuth();
      setIsLoggedIn(data.isValid);
    } catch (error) {
      console.log(error);
      // 401 = the token is wrong or has expired, so throw it away.
      // The "?." stops a crash if the server never replied (no response).
      if (error.response?.status === 401) {
        localStorage.removeItem("authToken");
      }
    }
    setIsLoading(false);
  }

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProvider };
