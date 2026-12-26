import { createContext, useContext, useSyncExternalStore } from 'react';

export const AppContext = createContext(null);
export const useApp = () => {
  const app = useContext(AppContext);
  const state = useSyncExternalStore(app.store.subscribe, app.store.getState);
  return { ...app, ...state };
};
