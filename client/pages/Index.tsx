import React from 'react';
import { HVACProvider } from '../context/HVACContext';
import { HVACDesignTool } from '../components/hvac/HVACDesignTool';

export default function Index() {
  return (
    <HVACProvider>
      <HVACDesignTool />
    </HVACProvider>
  );
}
