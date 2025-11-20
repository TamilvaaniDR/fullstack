import React from 'react';
import { Box, Button, Container, Typography, Grid, Card, CardContent, Chip, Stack, Fade, Grow } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PublicLayout from '../components/Layout/PublicLayout';
import { Security, VerifiedUser, Analytics } from '@mui/icons-material';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      <Box sx={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3), transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.1), transparent 50%)',
        color: '#ffffff',
        minHeight: '100vh',
        pt: { xs: 10, md: 14 },
        pb: 10,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
          pointerEvents: 'none',
        }
      }}>
      {/* Hero */}
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Fade in timeout={1000}>
          <Box textAlign="center" sx={{ mb: 8, position: 'relative' }}>
            <Typography 
              variant="h2" 
              component="h1" 
              gutterBottom 
              sx={{ 
                fontWeight: 800, 
                letterSpacing: '-0.5px',
                textShadow: '0 2px 20px rgba(0,0,0,0.2)',
                mb: 2
              }}
            >
              Vote with Confidence
            </Typography>
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'rgba(255, 255, 255, 0.9)', 
                maxWidth: 820, 
                mx: 'auto',
                mb: 4,
                fontSize: '1.2rem',
                lineHeight: 1.6
              }}
            >
              A secure, transparent and delightful online voting experience for institutions and organizations.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mt: 4 }}>
              <Button 
                variant="contained" 
                size="large" 
                sx={{ 
                  bgcolor: '#ffffff',
                  color: '#667eea',
                  fontWeight: 600,
                  px: 4,
                  py: 1.5,
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                  },
                  transition: 'all 0.3s ease',
                }}
                onClick={() => navigate('/login')}
              >
                Get Started
              </Button>
              <Button 
                variant="outlined" 
                size="large" 
                sx={{ 
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  color: '#ffffff',
                  fontWeight: 600,
                  px: 4,
                  py: 1.5,
                  '&:hover': {
                    borderColor: '#ffffff',
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s ease',
                }}
                onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
              >
                Learn More
              </Button>
            </Stack>
          </Box>
        </Fade>

        {/* Feature highlights */}
        <Grid container spacing={3} sx={{ mb: 10 }}>
          <Grid item xs={12} md={4}>
            <Grow in timeout={1200}>
              <Card sx={{ 
                height: '100%', 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                '&:hover': { 
                  transform: 'translateY(-8px)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                }
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Security sx={{ fontSize: 40, color: '#667eea', mr: 2 }} />
                    <Typography variant="h6" fontWeight={600}>End‑to‑End Integrity</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Enforced one‑vote policy with cryptographically secure tokens and audit logging.
                  </Typography>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
          <Grid item xs={12} md={4}>
            <Grow in timeout={1400}>
              <Card sx={{ 
                height: '100%', 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                '&:hover': { 
                  transform: 'translateY(-8px)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                }
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <VerifiedUser sx={{ fontSize: 40, color: '#667eea', mr: 2 }} />
                    <Typography variant="h6" fontWeight={600}>OTP Verification</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Voter identity verified using one‑time passwords to prevent impersonation.
                  </Typography>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
          <Grid item xs={12} md={4}>
            <Grow in timeout={1600}>
              <Card sx={{ 
                height: '100%', 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                '&:hover': { 
                  transform: 'translateY(-8px)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                }
              }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Analytics sx={{ fontSize: 40, color: '#667eea', mr: 2 }} />
                    <Typography variant="h6" fontWeight={600}>Live Analytics</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Real‑time turnout and results dashboards for administrators and observers.
                  </Typography>
                </CardContent>
              </Card>
            </Grow>
          </Grid>
        </Grid>

        {/* Tech stack */}
        <Fade in timeout={1800}>
          <Box textAlign="center" sx={{ mb: 2 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, color: 'rgba(255, 255, 255, 0.8)', fontWeight: 500 }}>Powered by</Typography>
            <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap" sx={{ gap: 1.5 }}>
              {['React 18', 'TypeScript', 'Material‑UI', 'Node.js', 'Express', 'MongoDB'].map((tech, idx) => (
                <Chip 
                  key={tech}
                  label={tech} 
                  variant="outlined" 
                  sx={{ 
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    color: '#ffffff',
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 0.2)',
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                    },
                    transition: 'all 0.3s ease',
                  }} 
                />
              ))}
            </Stack>
          </Box>
        </Fade>
      </Container>
    </Box>
    </PublicLayout>
  );
};

export default LandingPage;
