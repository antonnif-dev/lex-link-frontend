import React, { useContext } from 'react';
import { AuthContext } from '../AuthContext';
import CompanyDiligences from './CompanyDiligences';
import PartnerDiligences from './PartnerDiligences';
import AdminHistoryScreen from './AdminHistoryScreen';

export default function DiligencesScreen() {
  const { user } = useContext(AuthContext);

  if (user?.role === 'ADMIN') {
    return <AdminHistoryScreen />;
  }

  if (user?.role === 'COMPANY') {
    return <CompanyDiligences />;
  }
  
  if (user?.role === 'PARTNER') {
    return <PartnerDiligences />;
  }
  
  return null;
}