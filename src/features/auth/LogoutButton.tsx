'use client';

import Button from '@/design-system/input/Button';
import { useAuthSession, useLogout } from '@/util/auth';
import LogoutIcon from '@mui/icons-material/Logout';

/**
 * Only rendered while a user is logged in
 */
export default function LogoutButton() {
  const { userId } = useAuthSession();
  const logout = useLogout();

  if (!userId) {
    return null;
  }

  return (
    <Button.Neutral
      color="inherit"
      startIcon={<LogoutIcon />}
      onClick={logout}
      sx={{ flexShrink: 0 }}
    >
      Log out
    </Button.Neutral>
  );
}
