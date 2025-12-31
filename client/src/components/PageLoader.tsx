import { createContext, useContext, useState, useEffect } from "react";
import loaderImage from "@assets/Page_loading_1767213917062.png";

interface PageLoaderContextType {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  showLoader: () => void;
  hideLoader: () => void;
}

const PageLoaderContext = createContext<PageLoaderContextType | null>(null);

export function usePageLoader() {
  const context = useContext(PageLoaderContext);
  if (!context) {
    throw new Error("usePageLoader must be used within PageLoaderProvider");
  }
  return context;
}

export function PageLoaderProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 1500);

    const loadTimer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => {
      clearTimeout(timer);
      clearTimeout(loadTimer);
    };
  }, []);

  const showLoader = () => setIsLoading(true);
  const hideLoader = () => {
    if (minTimeElapsed) {
      setIsLoading(false);
    }
  };
  const setLoading = (loading: boolean) => setIsLoading(loading);

  return (
    <PageLoaderContext.Provider value={{ isLoading, setLoading, showLoader, hideLoader }}>
      {children}
      {isLoading && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center transition-opacity duration-300"
          style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
          data-testid="page-loader-overlay"
        >
          <div className="flex flex-col items-center justify-center animate-pulse">
            <img 
              src={loaderImage} 
              alt="Loading..." 
              className="max-w-xs md:max-w-sm"
              data-testid="page-loader-image"
            />
          </div>
        </div>
      )}
    </PageLoaderContext.Provider>
  );
}

export function PageLoader() {
  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
      data-testid="page-loader-overlay"
    >
      <div className="flex flex-col items-center justify-center animate-pulse">
        <img 
          src={loaderImage} 
          alt="Loading..." 
          className="max-w-xs md:max-w-sm"
          data-testid="page-loader-image"
        />
      </div>
    </div>
  );
}
