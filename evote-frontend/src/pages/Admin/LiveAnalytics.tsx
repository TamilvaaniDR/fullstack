import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Paper,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  HowToVote as VoteIcon,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { adminAPI } from '../../services/api';
import { LiveAnalytics } from '../../types';
import { format, formatDistanceToNow } from 'date-fns';

const COLORS = ['#1e88e5', '#8e24aa', '#2e7d32', '#ed6c02', '#d32f2f', '#0288d1', '#7b1fa2', '#388e3c'];

const LiveAnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<LiveAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedElection, setSelectedElection] = useState<string>('all');
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchAnalytics = useCallback(async () => {
    try {
      setError('');
      const electionId = selectedElection === 'all' ? undefined : selectedElection;
      const response = await adminAPI.getLiveAnalytics(electionId);
      setAnalytics(response.analytics || []);
      setLastRefresh(new Date());
    } catch (err: any) {
      console.error('Analytics fetch error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load analytics');
      setAnalytics([]);
    } finally {
      setLoading(false);
    }
  }, [selectedElection]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchAnalytics();
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(interval);
  }, [autoRefresh, fetchAnalytics]);

  const handleManualRefresh = () => {
    setLoading(true);
    fetchAnalytics();
  };

  if (loading && analytics.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Live Analytics
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Real-time election statistics and voting activity
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {analytics.length > 0 && (
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Filter Election</InputLabel>
              <Select
                value={selectedElection}
                label="Filter Election"
                onChange={(e) => setSelectedElection(e.target.value)}
              >
                <MenuItem value="all">All Running Elections</MenuItem>
                {analytics.map((a) => (
                  <MenuItem key={a.electionId} value={a.electionId}>
                    {a.electionTitle}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
          <Chip
            label={autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            color={autoRefresh ? 'success' : 'default'}
            onClick={() => setAutoRefresh(!autoRefresh)}
            sx={{ cursor: 'pointer' }}
          />
          <IconButton onClick={handleManualRefresh} color="primary">
            <RefreshIcon />
          </IconButton>
          <Typography variant="caption" color="text.secondary">
            Last updated: {formatDistanceToNow(lastRefresh, { addSuffix: true })}
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {analytics.length === 0 ? (
        <Alert severity="info">
          No running elections found. Start an election to see live analytics.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {analytics.map((election) => (
            <Grid item xs={12} key={election.electionId}>
              <Card>
                <CardContent>
                  <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="h5" component="h2" gutterBottom>
                        {election.electionTitle}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {election.electionDescription}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                        <Chip
                          label={election.status}
                          color={election.status === 'running' ? 'success' : 'default'}
                          size="small"
                        />
                        <Chip
                          label={`Start: ${format(new Date(election.startAt), 'MMM dd, yyyy HH:mm')}`}
                          size="small"
                          variant="outlined"
                        />
                        <Chip
                          label={`End: ${format(new Date(election.endAt), 'MMM dd, yyyy HH:mm')}`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  </Box>

                  {/* Key Metrics */}
                  <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <PeopleIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                        <Typography variant="h4" component="div">
                          {election.eligibleVoters}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Eligible Voters
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <VoteIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
                        <Typography variant="h4" component="div">
                          {election.totalVotes}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Total Votes Cast
                        </Typography>
                      </Paper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <TrendingUpIcon sx={{ fontSize: 40, color: 'warning.main', mb: 1 }} />
                        <Typography variant="h4" component="div">
                          {election.turnout.toFixed(1)}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Voter Turnout
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={election.turnout}
                          sx={{ mt: 1, height: 8, borderRadius: 4 }}
                        />
                      </Paper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="h4" component="div">
                          {election.eligibleVoters - election.totalVotes}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Remaining Votes
                        </Typography>
                      </Paper>
                    </Grid>
                  </Grid>

                  {/* Charts Row */}
                  <Grid container spacing={3} sx={{ mb: 3 }}>
                    {/* Candidate Results Bar Chart */}
                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                          Candidate Results
                        </Typography>
                        {election.candidateResults.length > 0 ? (
                          <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={election.candidateResults}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="candidateName" angle={-45} textAnchor="end" height={80} />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="votes" fill="#1e88e5" name="Votes" />
                            </BarChart>
                          </ResponsiveContainer>
                        ) : (
                          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                            No candidate data available
                          </Typography>
                        )}
                      </Paper>
                    </Grid>

                    {/* Pie Chart */}
                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                          Vote Distribution
                        </Typography>
                        {election.candidateResults.length > 0 ? (
                          <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                              <Pie
                                data={election.candidateResults}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={(props: any) => {
                                  const { candidateName = '', percentage = 0 } = props;
                                  return `${candidateName}: ${percentage.toFixed(1)}%`;
                                }}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="votes"
                              >
                                {election.candidateResults.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        ) : (
                          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                            No candidate data available
                          </Typography>
                        )}
                      </Paper>
                    </Grid>
                  </Grid>

                  {/* Time Series Chart */}
                  {election.timeSeries && election.timeSeries.length > 0 && (
                    <Grid container spacing={3} sx={{ mb: 3 }}>
                      <Grid item xs={12}>
                        <Paper sx={{ p: 2 }}>
                          <Typography variant="h6" gutterBottom>
                            Voting Activity (Last 24 Hours)
                          </Typography>
                          {election.timeSeries && election.timeSeries.length > 0 ? (
                            <ResponsiveContainer width="100%" height={250}>
                              <LineChart data={election.timeSeries}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="label" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="votes" stroke="#1e88e5" strokeWidth={2} name="Votes per Hour" />
                              </LineChart>
                            </ResponsiveContainer>
                          ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                              No voting activity data available
                            </Typography>
                          )}
                        </Paper>
                      </Grid>
                    </Grid>
                  )}

                  {/* Recent Activity Feed */}
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                          Recent Voting Activity
                        </Typography>
                        <List sx={{ maxHeight: 300, overflow: 'auto' }}>
                          {election.recentActivity.length === 0 ? (
                            <ListItem>
                              <ListItemText primary="No votes cast yet" />
                            </ListItem>
                          ) : (
                            election.recentActivity.map((activity, index) => (
                              <ListItem key={index} divider>
                                <ListItemText
                                  primary={`Vote cast for ${activity.candidateName}`}
                                  secondary={formatDistanceToNow(new Date(activity.castAt), { addSuffix: true })}
                                />
                              </ListItem>
                            ))
                          )}
                        </List>
                      </Paper>
                    </Grid>

                    {/* Candidate Breakdown */}
                    <Grid item xs={12} md={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom>
                          Candidate Breakdown
                        </Typography>
                        <List>
                          {election.candidateResults.map((candidate, index) => (
                            <ListItem key={candidate.candidateId} divider>
                              <Box sx={{ width: '100%' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                  <Typography variant="body1" fontWeight="medium">
                                    {candidate.candidateName}
                                  </Typography>
                                  <Typography variant="body1" fontWeight="bold">
                                    {candidate.votes} votes
                                  </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <LinearProgress
                                    variant="determinate"
                                    value={candidate.percentage}
                                    sx={{ flexGrow: 1, height: 8, borderRadius: 4 }}
                                    color={index === 0 ? 'success' : 'primary'}
                                  />
                                  <Typography variant="body2" color="text.secondary" sx={{ minWidth: 50 }}>
                                    {candidate.percentage.toFixed(1)}%
                                  </Typography>
                                </Box>
                              </Box>
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default LiveAnalyticsPage;

