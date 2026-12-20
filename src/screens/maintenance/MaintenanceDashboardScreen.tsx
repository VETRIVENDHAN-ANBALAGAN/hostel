import React from 'react';
import { TicketListScreen } from '../tickets/TicketListScreen';

export function MaintenanceDashboardScreen() {
  return <TicketListScreen filterCategory="Maintenance" />;
}
