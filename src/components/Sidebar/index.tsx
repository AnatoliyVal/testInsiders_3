import { Box, IconButton, Tooltip } from '@mui/material';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
import type { ViewMode } from '../../interfaces/view';
import type { SidebarProps } from '../../interfaces/sidebar';

const NAV = [
  { mode: 'calendar' as ViewMode, icon: <CalendarMonthRoundedIcon />, label: 'Календар' },
  { mode: 'list' as ViewMode, icon: <ViewListRoundedIcon />, label: 'Список' },
];

export default function Sidebar({ viewMode, onViewModeChange }: SidebarProps) {
  return (
    <Box
      sx={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: 64,
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid #E5E7EB',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        py: 2,
        gap: 0.5,
        zIndex: (theme) => theme.zIndex.drawer,
      }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          backgroundColor: '#2563EB',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 3,
          flexShrink: 0,
        }}
      >
        <CalendarMonthRoundedIcon sx={{ color: '#FFFFFF', fontSize: 20 }} />
      </Box>

      {NAV.map(({ mode, icon, label }) => {
        const active = viewMode === mode;
        return (
          <Tooltip key={mode} title={label} placement="right" arrow>
            <IconButton
              onClick={() => onViewModeChange(mode)}
              sx={{
                width: 44,
                height: 44,
                borderRadius: '12px',
                color: active ? '#2563EB' : '#9CA3AF',
                backgroundColor: active ? 'rgba(37,99,235,0.08)' : 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(37,99,235,0.06)',
                  color: '#2563EB',
                },
                transition: 'all 0.15s',
              }}
            >
              {icon}
            </IconButton>
          </Tooltip>
        );
      })}
    </Box>
  );
}
