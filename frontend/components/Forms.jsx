import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
  Paper,
  InputAdornment,
  Container
} from '@mui/material';
import {
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  School as SchoolIcon,
  Cake as CakeIcon,
  Send as SendIcon
} from '@mui/icons-material';

const Form = () => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    qualification: '',
    age: '',
    gender: 'female'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form Submitted:', formData);
    // Add submission logic here
  };

  return (
    <Container maxWidth="sm" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', py: 4 }}>
      <Paper
        elevation={0}
        sx={{
          p: 4,
          width: '100%',
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', // Shadcn-like shadow
          backgroundColor: '#ffffff',
        }}
      >
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

          <Box sx={{ mb: 1, textAlign: 'center' }}>
            <Typography variant="h5" component="h1" fontWeight="bold" sx={{ color: '#0f172a' }}>
              Training Application
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Please fill in your details below
            </Typography>
          </Box>

          {/* Name Field */}
          <TextField
            fullWidth
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="John Doe"
            variant="outlined"
            size="medium"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />

          {/* Mobile Field */}
          <TextField
            fullWidth
            label="Mobile Number"
            name="mobile"
            type="tel"
            value={formData.mobile}
            onChange={handleChange}
            placeholder="+1 234 567 890"
            variant="outlined"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />

          {/* Email Field */}
          <TextField
            fullWidth
            label="Email Address"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="john@example.com"
            variant="outlined"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
            {/* Age Field */}
            <TextField
              fullWidth
              label="Age"
              name="age"
              type="number"
              value={formData.age}
              onChange={handleChange}
              placeholder="25"
              variant="outlined"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <CakeIcon color="action" fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            {/* Qualification Field */}
            <TextField
              select
              fullWidth
              label="Qualification"
              name="qualification"
              value={formData.qualification}
              onChange={handleChange}
              variant="outlined"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SchoolIcon color="action" fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            >
              <MenuItem value="10th">10th Standard</MenuItem>
              <MenuItem value="12th">12th Standard</MenuItem>
              <MenuItem value="undergraduate">Undergraduate</MenuItem>
              <MenuItem value="postgraduate">Postgraduate</MenuItem>
              <MenuItem value="phd">PhD</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </TextField>
          </Box>

          {/* Gender Field */}
          <FormControl>
            <FormLabel id="gender-group-label" sx={{ mb: 1, fontSize: '0.875rem', fontWeight: 500 }}>
              Gender
            </FormLabel>
            <RadioGroup
              row
              aria-labelledby="gender-group-label"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <FormControlLabel value="male" control={<Radio size="small" />} label="Male" />
              <FormControlLabel value="female" control={<Radio size="small" />} label="Female" />
              <FormControlLabel value="other" control={<Radio size="small" />} label="Other" />
            </RadioGroup>
          </FormControl>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="contained"
            size="large"
            disableElevation
            endIcon={<SendIcon />}
            sx={{
              mt: 2,
              textTransform: 'none',
              borderRadius: 2,
              fontWeight: 600,
              backgroundColor: '#0f172a', // Shadcn dark primary
              '&:hover': {
                backgroundColor: '#1e293b',
              },
              py: 1.5
            }}
          >
            Submit Application
          </Button>

        </Box>
      </Paper>
    </Container>
  );
};

export default Form;
