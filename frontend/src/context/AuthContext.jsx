import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');
    const name  = localStorage.getItem('name');
    const id    = localStorage.getItem('userId');

    if (token && role && name) {
      setUser({ token, role, name, id: id ? Number(id) : undefined });
    }
    setLoading(false);
  }, []);
 
  const login = (userData) => {
    localStorage.setItem('token',  userData.token);
    localStorage.setItem('role',   userData.role);
    localStorage.setItem('name',   userData.name);
    if (userData.id) localStorage.setItem('userId', userData.id);
    setUser(userData);
  };

  const logout = () => {
    ['token','role','name','userId'].forEach(k => localStorage.removeItem(k));
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
