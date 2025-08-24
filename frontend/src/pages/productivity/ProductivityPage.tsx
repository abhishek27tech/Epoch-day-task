import { useState } from 'react';
import { Box, Tab, Tabs } from '@mui/material';
import ProductivityTracker from '../../components/productivity/ProductivityTracker';
import ProductivityDashboard from '../../components/productivity/ProductivityDashboard';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`productivity-tabpanel-${index}`}
      aria-labelledby={`productivity-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `productivity-tab-${index}`,
    'aria-controls': `productivity-tabpanel-${index}`,
  };
}

const ProductivityPage = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  return (
    <Box className="p-4">
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange} 
          aria-label="productivity tabs"
        >
          <Tab label="Dashboard" {...a11yProps(0)} />
          <Tab label="Track Hours" {...a11yProps(1)} />
        </Tabs>
      </Box>
      
      <TabPanel value={activeTab} index={0}>
        <ProductivityDashboard />
      </TabPanel>
      
      <TabPanel value={activeTab} index={1}>
        <ProductivityTracker />
      </TabPanel>
    </Box>
  );
};

export default ProductivityPage;
