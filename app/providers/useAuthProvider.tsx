"use client";
import React from "react";
import { IUser, IAuthUserResponse } from "../types/userTypes";
import { baseFetchOption, BASE_LOCAL_URL_PATH } from "../types/globalTypes";
import { usePathname } from "next/navigation";
import { IAuthResponse } from "../types/authTypes";

const navigation = performance.getEntriesByType(
  "navigation",
)[0] as PerformanceNavigationTiming;
const isReload = navigation?.type === "reload";

type IUserState = {
  user: IUser | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
};

type IAuthState = {
  state: IUserState;
  dispatch: React.ActionDispatch<[action: IAction]>;
};

type IAction =
  | { type: "updateUser"; payload: IUser }
  | { type: "logout" }
  | { type: "updateAuth"; payload: boolean }
  | { type: "finishLoading" };

const getUser = async (signal?: AbortSignal): Promise<IAuthUserResponse> => {
  const res = await fetch(`${BASE_LOCAL_URL_PATH}/api/me`, {
    method: "GET",
    ...baseFetchOption,
    credentials: "include",
    cache: "no-store",
    signal,
  });

  return await res.json();
};

const getAuth = async (): Promise<IAuthResponse> => {
  const res = await fetch(`${BASE_LOCAL_URL_PATH}/api/auth`, {
    method: "GET",
    ...baseFetchOption,
  });

  const data: IAuthResponse = await res.json();

  return data;
};

const initialUserState: IUserState = {
  user: undefined,
  isAuthenticated: isReload
    ? ((await getAuth()).data?.isAuthenticated ?? false)
    : false,
  isLoading: true,
};

const reducer = (current: IUserState, action: IAction): IUserState => {
  switch (action.type) {
    case "updateUser":
      const res = { ...current, user: action.payload, isAuthenticated: true };
      return res;

    case "logout":
      return {
        ...current,

        //Will update sesion cookie to delete later
        user: undefined,
        isAuthenticated: false,
      };

    case "updateAuth": {
      return {
        ...current,
        isAuthenticated: action.payload,
        user: action.payload ? current.user : undefined,
      };
    }

    case "finishLoading":
      return {
        ...current,
        isLoading: false,
      };

    default:
      return current;
  }
};

const initialAuthState: IAuthState = {
  state: initialUserState,
  dispatch: () => undefined,
};

const AuthContext = React.createContext<IAuthState>(initialAuthState);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = React.useReducer(reducer, initialUserState);
  const pathname = usePathname();
  const isLoggedinAndReg = pathname !== "/login" && pathname !== "/register";

  React.useEffect(() => {
    const controller = new AbortController();

    const handleAuth = async () => {
      try {
        const res = await getUser(controller.signal);
        if (res.data?.user) {
          dispatch({
            type: "updateUser",
            payload: res.data.user,
          });
        } else {
          dispatch({ type: "logout" });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Authentication check failed:", error);
          dispatch({ type: "logout" });
        }
      } finally {
        if (!controller.signal.aborted) {
          dispatch({ type: "finishLoading" });
        }
      }
    };

    handleAuth();
    //return () => controller.abort();
  }, [isLoggedinAndReg]);

  return (
    <AuthContext.Provider value={{ state, dispatch }}>
      {children}
    </AuthContext.Provider>
  );
};

export default function useAuth() {
  return React.useContext(AuthContext);
}
