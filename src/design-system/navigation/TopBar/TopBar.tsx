import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import Image from 'next/image';
import styles from './topBar.module.css';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';

interface TopBarProps {
  children?: React.ReactNode;
}

export default function TopBar({ children }: TopBarProps) {
  return (
    <AppBar position="static">
      <Toolbar>
        <Image
          className={styles.logo}
          src="/logo.svg"
          alt="Super Bank logo"
          width={277}
          height={56}
          loading="eager"
        />
        {/* <Box sx={{ flexGrow: 1 }}>{children}</Box>
        <Button color="inherit">Login</Button> */}
      </Toolbar>
    </AppBar>
  );
}
