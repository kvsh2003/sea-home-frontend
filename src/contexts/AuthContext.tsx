import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import axios from "axios";
import {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getRefreshToken,
  setRefreshToken,
  removeRefreshToken,
  getUserData,
  setUserData,
  removeUserData,
} from "../config/environment";
import { API_BASE_URL } from "../config/api";
import {
  clearAllAuthData,
  checkBackendAvailability,
  validateTokenWithBackend,
  isJwtExpired,
} from "../utils/authUtils";
import { getUserId as getUserIDUtil, User } from "../utils/userUtils";
import { authService } from "../services/authService";
import frontendMailService from "../services/frontendMailService";

// Deduplicated refresh-token singleton (safe for backend refresh-token rotation)
let activeRefreshPromise: Promise<string | null> | null = null;

const getJwtExpiryMs = (token: string): number | null => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    return typeof payload?.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

export const refreshSessionAccessToken = async (): Promise<string | null> => {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    const currentRefreshToken = getRefreshToken();
    if (!currentRefreshToken) {
      return null;
    }
    try {
      const data = await authService.refresh(currentRefreshToken);
      const newAccessToken = data?.token || data?.accessToken;
      if (!newAccessToken) {
        return null;
      }
      setAuthToken(newAccessToken);
      if (data?.refreshToken) {
        setRefreshToken(data.refreshToken);
      }
      return newAccessToken;
    } catch {
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
};

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<{
    success: boolean;
    message?: string;
    user?: User;
    code?: string;
    email?: string;
    otp?: string;
    emailSent?: boolean;
  }>;
  googleLogin: (
    accessToken: string,
    role?: "user" | "company",
  ) => Promise<{ success: boolean; message?: string; user?: User }>;
  logout: () => Promise<void>;
  signup: (
    userData: User & { password: string },
  ) => Promise<{ success: boolean; message?: string; data?: any }>;
  updateUser: (userData: Partial<User>) => void;
  loading: boolean;
  clearAuthData: () => void;
  getUserId: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true); // Start with loading true

  // Opt-in debug logging (keeps console clean by default)
  const DEBUG_AUTH =
    process.env.NODE_ENV === "development" &&
    typeof window !== "undefined" &&
    window.localStorage?.getItem("seahome_debug_auth") === "true";

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.ok && data?.success) {
        // Store token first
        setAuthToken(data.token);
        if (data.refreshToken) setRefreshToken(data.refreshToken);

        // Fetch full user profile to get all fields including seahomeEmail
        try {
          const profileResponse = await fetch(`${API_BASE_URL}/users/profile`, {
            headers: {
              Authorization: `Bearer ${data.token}`,
              "Content-Type": "application/json",
            },
          });

          // Handle 404 or other non-ok responses
          if (profileResponse.status === 404) {
            // Profile endpoint not found, use login response data
            console.log(
              "⚠️ Profile endpoint not found (404), using login response data",
            );
          } else if (profileResponse.ok) {
            const profileData = await profileResponse.json();
            if (profileData.success && profileData.data) {
              // Use profile data which includes seahomeEmail
              const fullUserData = profileData.data;

              // Check for preserved avatar
              const preservedAvatar = localStorage.getItem(
                "seahome_preserved_avatar",
              );

              // Ensure user object has consistent ID structure
              const userWithId = {
                ...fullUserData,
                _id: fullUserData._id || fullUserData.id,
                id: fullUserData._id || fullUserData.id, // Keep both for compatibility
                avatar: fullUserData.avatar || preservedAvatar || undefined,
              };

              // If we restored a preserved avatar, clean it up
              if (preservedAvatar && !fullUserData.avatar) {
                localStorage.removeItem("seahome_preserved_avatar");
                console.log(
                  "🔄 Restored preserved avatar and cleaned up storage",
                );
              }

              console.log(
                "✅ User profile loaded with seahomeEmail:",
                userWithId.seahomeEmail,
              );
              setUserData(userWithId);
              setUser(userWithId);
              setIsAuthenticated(true);
              return { success: true, user: userWithId };
            }
          }
        } catch (profileError) {
          console.warn(
            "⚠️ Failed to fetch user profile, using login response data:",
            profileError,
          );
        }

        // Fallback to login response data if profile fetch fails
        // Check for preserved avatar
        const preservedAvatar = localStorage.getItem(
          "seahome_preserved_avatar",
        );

        // Ensure user object has consistent ID structure
        const userWithId = {
          ...data.user,
          _id: data.user._id || data.user.id,
          id: data.user._id || data.user.id, // Keep both for compatibility
          avatar: data.user.avatar || preservedAvatar || undefined,
        };

        // If we restored a preserved avatar, clean it up
        if (preservedAvatar && !data.user.avatar) {
          localStorage.removeItem("seahome_preserved_avatar");
          console.log("🔄 Restored preserved avatar and cleaned up storage");
        }

        setUserData(userWithId);
        setUser(userWithId);
        setIsAuthenticated(true);
        return { success: true, user: userWithId };
      } else {
        let emailSent = data?.emailSent;
        if (
          data?.emailPayload?.type === "verify_otp" &&
          data?.emailPayload?.otp
        ) {
          const mailResult = await frontendMailService.sendOtpEmail({
            to: data.emailPayload.to || data.email,
            userName: data.emailPayload.userName,
            otp: data.emailPayload.otp,
          });
          emailSent = mailResult.success;
        }
        return {
          success: false,
          message: data?.message || `Login failed (${response.status})`,
          code: data?.code,
          email: data?.email,
          otp: data?.otp,
          emailSent,
        };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, message: "Login failed" };
    }
  };

  const googleLogin = async (accessToken: string, role?: "user" | "company") => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accessToken, ...(role ? { role } : {}) }),
      });

      const data = await response.json();

      if (data.success && data.token) {
        // Store token first
        setAuthToken(data.token);
        if (data.refreshToken) setRefreshToken(data.refreshToken);

        // Fetch full user profile to get all fields including seahomeEmail and avatar
        try {
          const profileResponse = await fetch(`${API_BASE_URL}/users/profile`, {
            headers: {
              Authorization: `Bearer ${data.token}`,
              "Content-Type": "application/json",
            },
          });

          // Handle 404 or other non-ok responses
          if (profileResponse.status === 404) {
            // Profile endpoint not found, use login response data
            console.log(
              "⚠️ Profile endpoint not found (404), using login response data",
            );
          } else if (profileResponse.ok) {
            const profileData = await profileResponse.json();
            if (profileData.success && profileData.data) {
              // Use profile data which includes seahomeEmail and avatar
              const fullUserData = profileData.data;

              // Ensure user object has consistent ID structure
              const userWithId = {
                ...fullUserData,
                _id: fullUserData._id || fullUserData.id,
                id: fullUserData._id || fullUserData.id, // Keep both for compatibility
              };

              console.log("✅ Google login - User profile loaded:", userWithId);
              setUserData(userWithId);
              setUser(userWithId);
              setIsAuthenticated(true);
              return { success: true, user: userWithId };
            }
          }
        } catch (profileError) {
          console.warn(
            "⚠️ Failed to fetch user profile after Google login, using response data:",
            profileError,
          );
        }

        // Fallback to response data if profile fetch fails
        // Ensure user object has consistent ID structure
        const userWithId = {
          ...data.user,
          _id: data.user._id || data.user.id,
          id: data.user._id || data.user.id, // Keep both for compatibility
        };

        setUserData(userWithId);
        setUser(userWithId);
        setIsAuthenticated(true);
        return { success: true, user: userWithId };
      } else {
        return {
          success: false,
          message: data.message || "Google authentication failed",
        };
      }
    } catch (error) {
      console.error("Google login error:", error);
      return { success: false, message: "Google authentication failed" };
    }
  };

  const logout = async () => {
    // Preserve avatar before clearing user data
    const currentUser = user;
    const avatarToPreserve = currentUser?.avatar;

    const accessToken = getAuthToken();
    if (accessToken) {
      try {
        await authService.logout(accessToken);
      } catch (error) {
        console.warn("Backend logout failed; clearing local session.", error);
      }
    }

    removeAuthToken();
    removeRefreshToken();
    removeUserData();
    setUser(null);
    setIsAuthenticated(false);

    // If user had an avatar, save it for future use
    if (avatarToPreserve) {
      localStorage.setItem("seahome_preserved_avatar", avatarToPreserve);
      console.log("💾 Avatar preserved for future login");
    }

    // Always redirect to homepage after logout
    if (typeof window !== "undefined") {
      window.location.replace("/");
    }
  };

  const clearAuthData = () => {
    console.log("🧹 AuthContext - Clearing all authentication data");
    clearAllAuthData();
    setUser(null);
    setIsAuthenticated(false);
    setLoading(false);
  };

  useEffect(() => {
    const validateAuth = async () => {
      const token = getAuthToken();
      const userData = getUserData();
      if (DEBUG_AUTH) {
        // eslint-disable-next-line no-console
        console.log("🔍 AuthContext - Checking authentication state:", {
          hasToken: !!token,
          hasUserData: !!userData,
        });
      }

      if (token && userData) {
        if (DEBUG_AUTH) {
          // eslint-disable-next-line no-console
          console.log(
            "✅ AuthContext - Found authentication data, setting authenticated state",
          );
        }

        // If access token is expired, attempt silent refresh using refresh token before logging out
        let activeToken = token;
        if (isJwtExpired(activeToken)) {
          const refreshedToken = await refreshSessionAccessToken();
          if (refreshedToken) {
            activeToken = refreshedToken;
          } else {
            if (DEBUG_AUTH) {
              // eslint-disable-next-line no-console
              console.warn(
                "🔒 Stored token & refresh token expired - clearing local auth",
              );
            }
            clearAllAuthData();
            setUser(null);
            setIsAuthenticated(false);
            setLoading(false);
            return;
          }
        }

        // Fetch fresh user profile to ensure we have latest data including seahomeEmail
        try {
          let profileResponse = await fetch(`${API_BASE_URL}/users/profile`, {
            headers: {
              Authorization: `Bearer ${activeToken}`,
              "Content-Type": "application/json",
            },
          }).catch((fetchError: any) => {
            // Silently handle connection errors (backend may not be running)
            if (
              fetchError?.message?.includes("Failed to fetch") ||
              fetchError?.message?.includes("ERR_CONNECTION_REFUSED") ||
              fetchError?.message?.includes("NetworkError")
            ) {
              return null; // Return null to indicate connection failure
            }
            throw fetchError;
          });

          // If profile returned 401, attempt one silent refresh and retry
          if (profileResponse && profileResponse.status === 401) {
            const refreshedToken = await refreshSessionAccessToken();
            if (refreshedToken) {
              activeToken = refreshedToken;
              profileResponse = await fetch(`${API_BASE_URL}/users/profile`, {
                headers: {
                  Authorization: `Bearer ${activeToken}`,
                  "Content-Type": "application/json",
                },
              }).catch(() => null);
            }
          }

          // Handle 404 or other non-ok responses silently
          if (!profileResponse) {
            // Connection error, use stored user data
            if (DEBUG_AUTH) {
              // eslint-disable-next-line no-console
              console.log(
                "⚠️ Profile fetch failed (connection error), using stored user data)",
              );
            }
          } else if (profileResponse.status === 503) {
            // Backend is up but DB is down / maintenance mode
            // Keep cached auth so UI can still render (but API calls may show limited data)
            if (DEBUG_AUTH) {
              // eslint-disable-next-line no-console
              console.warn(
                "⚠️ Profile fetch returned 503 (service unavailable). Using cached user data.",
              );
            }
          } else if (
            profileResponse.status === 401 ||
            profileResponse.status === 403
          ) {
            // Token is invalid/expired or user no longer authorized -> clear local auth to recover UI
            if (DEBUG_AUTH) {
              // eslint-disable-next-line no-console
              console.warn(
                "🔒 Profile request unauthorized - clearing local auth and requiring login",
              );
            }
            clearAllAuthData();
            setUser(null);
            setIsAuthenticated(false);
            setLoading(false);
            return;
          } else if (profileResponse.status === 404) {
            // Profile endpoint not found, use stored user data
            if (DEBUG_AUTH) {
              // eslint-disable-next-line no-console
              console.log(
                "⚠️ Profile endpoint not found (404), using stored user data",
              );
            }
          } else if (profileResponse.ok) {
            const profileData = await profileResponse.json();
            if (profileData.success && profileData.data) {
              // Use fresh profile data which includes seahomeEmail
              const fullUserData = profileData.data;

              // Check for preserved avatar on page refresh
              const preservedAvatar = localStorage.getItem(
                "seahome_preserved_avatar",
              );

              // Ensure user object has consistent ID structure
              const userWithId = {
                ...fullUserData,
                _id: fullUserData._id || fullUserData.id,
                id: fullUserData._id || fullUserData.id, // Keep both for compatibility
                avatar: fullUserData.avatar || preservedAvatar || undefined,
              };

              // If we restored a preserved avatar, clean it up
              if (preservedAvatar && !fullUserData.avatar) {
                localStorage.removeItem("seahome_preserved_avatar");
                console.log(
                  "🔄 Restored preserved avatar on page refresh and cleaned up storage",
                );
              }

              if (DEBUG_AUTH) {
                // eslint-disable-next-line no-console
                console.log("✅ User profile refreshed");
              }
              setUserData(userWithId);
              setUser(userWithId);
              setIsAuthenticated(true);
              setLoading(false);
              return;
            }
          }
        } catch (profileError: any) {
          // Only log if it's not a connection error (backend may not be running)
          if (
            profileError?.message &&
            !profileError.message.includes("Failed to fetch") &&
            !profileError.message.includes("ERR_CONNECTION_REFUSED") &&
            !profileError.message.includes("NetworkError")
          ) {
            if (DEBUG_AUTH) {
              // eslint-disable-next-line no-console
              console.warn(
                "⚠️ Failed to fetch user profile on page load, using cached data:",
                profileError,
              );
            }
          }
        }

        // Fallback to cached user data if profile fetch fails
        // Check for preserved avatar on page refresh
        const preservedAvatar = localStorage.getItem(
          "seahome_preserved_avatar",
        );

        // Ensure user object has consistent ID structure
        const userWithId = {
          ...userData,
          _id: userData._id || userData.id,
          id: userData._id || userData.id, // Keep both for compatibility
          avatar: userData.avatar || preservedAvatar || undefined,
        };

        // If we restored a preserved avatar, clean it up
        if (preservedAvatar && !userData.avatar) {
          localStorage.removeItem("seahome_preserved_avatar");
          console.log(
            "🔄 Restored preserved avatar on page refresh and cleaned up storage",
          );
        }

        setUser(userWithId);
        setIsAuthenticated(true);
      } else {
        if (DEBUG_AUTH) {
          // eslint-disable-next-line no-console
          console.log("❌ AuthContext - No valid authentication data found");
        }
        setUser(null);
        setIsAuthenticated(false);
      }

      // Always set loading to false after checking authentication
      setLoading(false);
    };

    validateAuth();
  }, []);

  const signup = async (
    userData: User & { password: string },
  ): Promise<{ success: boolean; message?: string; data?: any }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
          name: userData.name,
          phone: userData.phone,
          role: userData.role || "user",
        }),
      });

      // Be resilient to non-JSON error responses (e.g. 503 HTML from Azure/App Gateway)
      const contentType = response.headers.get("content-type") || "";
      let data: any = null;
      if (contentType.includes("application/json")) {
        try {
          data = await response.json();
        } catch {
          data = null;
        }
      } else {
        // Try to parse anyway, but don't fail signup on parse errors
        try {
          data = await response.json();
        } catch {
          data = null;
        }
      }

      if (response.ok && data?.success) {
        // Dispatch OTP email from the frontend upon receiving backend registration response
        if (data?.data?.emailPayload?.otp) {
          const mailResult = await frontendMailService.sendOtpEmail({
            to: data.data.emailPayload.to || userData.email,
            userName: data.data.emailPayload.userName || userData.name,
            otp: data.data.emailPayload.otp,
          });
          data.data.emailSent = mailResult.success;
        }
        // Do not auto-login — require email verification (OTP)
        return { success: true, data: data?.data };
      }

      // Derive a helpful message when backend doesn't return structured JSON
      const backendMessage =
        data?.message ||
        data?.error ||
        (Array.isArray(data?.errors) && data.errors[0]?.msg) ||
        (Array.isArray(data?.errors) && data.errors[0]?.message) ||
        "";

      if (response.status === 409) {
        return {
          success: false,
          message:
            backendMessage ||
            "An account with this email already exists. Please log in.",
        };
      }

      if (response.status === 503) {
        return {
          success: false,
          message:
            "Service is temporarily unavailable. Please try again in a few minutes.",
        };
      }

      if (response.status === 400) {
        return {
          success: false,
          message:
            backendMessage ||
            "Invalid sign up details. Please double-check and try again.",
        };
      }

      return {
        success: false,
        message:
          backendMessage ||
          `Registration failed (${response.status} ${response.statusText})`,
      };
    } catch (error) {
      console.error("Signup error:", error);
      return {
        success: false,
        message: "Network error. Please check your connection and try again.",
      };
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      console.log("🔄 AuthContext - Updating user:", updatedUser);
      setUser(updatedUser);
      setUserData(updatedUser); // Update centralized storage
      console.log("💾 AuthContext - User data saved to localStorage");
    }
  };

  const getUserId = () => {
    return getUserIDUtil(user);
  };

  // Global Axios 401 auto-refresh & retry interceptor
  useEffect(() => {
    const interceptorId = axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error?.config;
        const status = error?.response?.status;
        const url = String(originalRequest?.url || "");

        if (
          status === 401 &&
          originalRequest &&
          !originalRequest._retry &&
          !url.includes("/auth/login") &&
          !url.includes("/auth/register") &&
          !url.includes("/auth/refresh")
        ) {
          originalRequest._retry = true;
          const newToken = await refreshSessionAccessToken();
          if (newToken) {
            originalRequest.headers = {
              ...(originalRequest.headers || {}),
              Authorization: `Bearer ${newToken}`,
            };
            return axios(originalRequest);
          }
        }
        return Promise.reject(error);
      },
    );

    return () => {
      axios.interceptors.response.eject(interceptorId);
    };
  }, []);

  // Proactive background silent refresh before access token expires (2 min buffer)
  useEffect(() => {
    if (!isAuthenticated) return;

    let timerId: number | undefined;

    const scheduleProactiveRefresh = () => {
      const currentToken = getAuthToken();
      if (!currentToken) return;
      const expMs = getJwtExpiryMs(currentToken);
      if (!expMs) return;

      const refreshInMs = Math.max(15_000, expMs - Date.now() - 120_000);
      timerId = window.setTimeout(async () => {
        const refreshed = await refreshSessionAccessToken();
        if (refreshed) {
          scheduleProactiveRefresh();
        }
      }, refreshInMs);
    };

    const handleVisibilityOrFocus = async () => {
      if (document.visibilityState === "hidden") return;
      const currentToken = getAuthToken();
      if (!currentToken) return;
      const expMs = getJwtExpiryMs(currentToken);
      if (expMs && expMs - Date.now() <= 120_000) {
        const refreshed = await refreshSessionAccessToken();
        if (refreshed) {
          if (timerId) window.clearTimeout(timerId);
          scheduleProactiveRefresh();
        }
      }
    };

    scheduleProactiveRefresh();
    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      if (timerId) window.clearTimeout(timerId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [isAuthenticated]);

  const value = {
    user,
    isAuthenticated,
    login,
    googleLogin,
    logout,
    signup,
    updateUser,
    loading,
    clearAuthData,
    getUserId,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
