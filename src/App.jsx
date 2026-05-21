import { onAuthStateChanged } from 'firebase/auth';
import React, { Component } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';

import Analytics from './components/Analytics/Analytics';
import Background from './components/Background/Background';
import Dashboard from './components/Dashboard/Dashboard';
import Header from './components/Header/Header';
import Login from './components/Login/Login';
import Notes from './components/Notes/Notes';
import Register from './components/Register/Register';
import Transactions from './components/Transactions/Transactions';
import { AppStateProvider } from './Context/AppStateContext';
import { auth } from './firebase';

class App extends Component {
  state = {
    user: null,
    loading: true
  };

  componentDidMount() {
    this.unsubscribe = onAuthStateChanged(auth, (user) => {
      this.setState({ user, loading: false });
    });
  }

  componentWillUnmount() {
    this.unsubscribe();
  }

  render() {
    const { user, loading } = this.state;

    if (loading) return null;

    return (
      <AppStateProvider user={user}>
        <Router>
          <Background />
          <Header />

          <Routes>
            {user ? (
              <>
                <Route path="/" element={<Dashboard />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/notes" element={<Notes />} />
                <Route path="*" element={<Navigate to="/" />} />
              </>
            ) : (
              <>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="*" element={<Navigate to="/login" />} />
              </>
            )}
          </Routes>
        </Router>
      </AppStateProvider>
    );
  }
}

export default App;