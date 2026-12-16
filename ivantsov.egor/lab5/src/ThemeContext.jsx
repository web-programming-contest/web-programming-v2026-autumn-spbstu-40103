import React from 'react';

const ThemeContext = React.createContext(null);

export function ThemeProvider({children}) {
  const [theme, setTheme] = React.useState('light');

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'));
  }

  return (
    <ThemeContext.Provider value={{theme, toggleTheme}}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return React.useContext(ThemeContext);
}
