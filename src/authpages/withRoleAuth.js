import React from 'react';
import ProtectedRoute from './ProtectedRoute';

const withRoleAuth = (Component, allowedRoles) => {
  return (props) => (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <Component {...props} />
    </ProtectedRoute>
  );
};

export default withRoleAuth;