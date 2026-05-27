const express = require('express');
const cors = require('cors');
const session = require('express-session');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
app.use(express.json());

// Session middleware
app.use(session({
    secret: 'hospital_management_system_secret_key_2025',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 3600000, // 1 hour
        httpOnly: true,
        secure: false
    }
}));

// ============ IN-MEMORY DATABASE (NO MySQL NEEDED) ============
// This works immediately without any database setup

// Users storage
const users = [
    {
        id: 1,
        username: 'admin',
        password: 'admin123',  // Plain text for simplicity
        fullname: 'System Administrator',
        email: 'admin@smartcare.com'
    }
];

// Patients storage
let patients = [];

// Doctors storage with sample data
let doctors = [
    { DoctorCode: 'DR001', DoctorName: 'Dr. Jean Claude', Specialization: 'General Medicine', Telephone: '0788123456', Email: 'jean@smartcare.com', HireDate: '2020-01-01' },
    { DoctorCode: 'DR002', DoctorName: 'Dr. Alice Uwase', Specialization: 'Pediatrics', Telephone: '0788234567', Email: 'alice@smartcare.com', HireDate: '2020-01-01' },
    { DoctorCode: 'DR003', DoctorName: 'Dr. Patrick Ndayisaba', Specialization: 'Surgery', Telephone: '0788345678', Email: 'patrick@smartcare.com', HireDate: '2020-01-01' }
];

// Appointments storage
let appointments = [];

// ============ AUTHENTICATION ROUTES ============

// Create account
app.post('/api/create-account', (req, res) => {
    const { username, password, confirmPassword, email, fullname } = req.body;
    
    console.log('📝 Creating account:', username);
    
    // Validation
    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password are required' });
    }
    
    if (password !== confirmPassword) {
        return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }
    
    if (password.length < 4) {
        return res.status(400).json({ success: false, message: 'Password must be at least 4 characters' });
    }
    
    // Check if user exists
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ success: false, message: 'Username already exists' });
    }
    
    // Create new user
    const newUser = {
        id: users.length + 1,
        username: username,
        password: password, // Plain text for simplicity
        fullname: fullname || username,
        email: email || ''
    };
    users.push(newUser);
    
    console.log('✅ Account created successfully:', username);
    res.json({ success: true, message: 'Account created successfully! Please login.' });
});

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    console.log('🔐 Login attempt:', username);
    
    const user = users.find(u => u.username === username);
    
    if (!user) {
        console.log('❌ User not found:', username);
        return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
    
    if (user.password !== password) {
        console.log('❌ Invalid password for:', username);
        return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
    
    // Store user in session
    req.session.user = {
        id: user.id,
        username: user.username,
        fullname: user.fullname,
        email: user.email
    };
    
    console.log('✅ Login successful:', username);
    res.json({ 
        success: true, 
        message: 'Login successful',
        user: { username: user.username, fullname: user.fullname }
    });
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Logout failed' });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Check authentication status
app.get('/api/check-auth', (req, res) => {
    if (req.session.user) {
        res.json({ authenticated: true, user: req.session.user });
    } else {
        res.json({ authenticated: false });
    }
});

// Authentication middleware
const requireAuth = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.status(401).json({ error: 'Please login first' });
    }
};

// ============ PATIENT ROUTES (INSERT only) ============

// Get all patients
app.get('/api/patients', requireAuth, (req, res) => {
    res.json(patients);
});

// Add new patient (INSERT only)
app.post('/api/patients', requireAuth, (req, res) => {
    const { FirstName, LastName, Gender, Telephone, Address } = req.body;
    const newPatient = {
        PatientID: patients.length + 1,
        FirstName,
        LastName,
        Gender,
        Telephone,
        Address,
        RegistrationDate: new Date().toISOString().split('T')[0]
    };
    patients.push(newPatient);
    console.log('✅ Patient added:', newPatient);
    res.json({ success: true, id: newPatient.PatientID, message: 'Patient added successfully' });
});

// ============ DOCTOR ROUTES (INSERT only) ============

// Get all doctors
app.get('/api/doctors', requireAuth, (req, res) => {
    res.json(doctors);
});

// Add new doctor (INSERT only)
app.post('/api/doctors', requireAuth, (req, res) => {
    const { DoctorCode, DoctorName, Specialization, Telephone, Email, HireDate } = req.body;
    const newDoctor = { DoctorCode, DoctorName, Specialization, Telephone, Email, HireDate };
    doctors.push(newDoctor);
    console.log('✅ Doctor added:', newDoctor);
    res.json({ success: true, message: 'Doctor added successfully' });
});

// Get doctors for dropdown
app.get('/api/doctors/list', requireAuth, (req, res) => {
    const doctorList = doctors.map(d => ({ DoctorCode: d.DoctorCode, DoctorName: d.DoctorName }));
    res.json(doctorList);
});

// ============ APPOINTMENT ROUTES (FULL CRUD) ============

// Get all appointments with joined data
app.get('/api/appointments', requireAuth, (req, res) => {
    const appointmentsWithDetails = appointments.map(a => {
        const patient = patients.find(p => p.PatientID === a.PatientID);
        const doctor = doctors.find(d => d.DoctorCode === a.DoctorCode);
        return {
            ...a,
            PatientName: patient ? `${patient.FirstName} ${patient.LastName}` : 'Unknown',
            DoctorName: doctor ? doctor.DoctorName : 'Unknown'
        };
    });
    res.json(appointmentsWithDetails);
});

// Add new appointment (INSERT)
app.post('/api/appointments', requireAuth, (req, res) => {
    const { PatientID, DoctorCode, AppointmentDate, Diagnosis, Treatment, Status } = req.body;
    const newAppointment = {
        AppointmentID: appointments.length + 1,
        PatientID: parseInt(PatientID),
        DoctorCode,
        AppointmentDate,
        Diagnosis: Diagnosis || '',
        Treatment: Treatment || '',
        Status: Status || 'Scheduled'
    };
    appointments.push(newAppointment);
    console.log('✅ Appointment added:', newAppointment);
    res.json({ success: true, id: newAppointment.AppointmentID, message: 'Appointment created successfully' });
});

// Update appointment (UPDATE allowed)
app.put('/api/appointments/:id', requireAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const index = appointments.findIndex(a => a.AppointmentID === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Appointment not found' });
    }
    
    appointments[index] = {
        ...appointments[index],
        PatientID: parseInt(req.body.PatientID),
        DoctorCode: req.body.DoctorCode,
        AppointmentDate: req.body.AppointmentDate,
        Diagnosis: req.body.Diagnosis,
        Treatment: req.body.Treatment,
        Status: req.body.Status
    };
    
    console.log('✅ Appointment updated:', appointments[index]);
    res.json({ success: true, message: 'Appointment updated successfully' });
});

// Delete appointment (DELETE allowed)
app.delete('/api/appointments/:id', requireAuth, (req, res) => {
    const id = parseInt(req.params.id);
    const index = appointments.findIndex(a => a.AppointmentID === id);
    
    if (index === -1) {
        return res.status(404).json({ error: 'Appointment not found' });
    }
    
    appointments.splice(index, 1);
    console.log('✅ Appointment deleted:', id);
    res.json({ success: true, message: 'Appointment deleted successfully' });
});

// ============ REPORT ROUTES ============

// Appointment report (for Reports page)
app.get('/api/reports/appointments', requireAuth, (req, res) => {
    const report = appointments.map(a => {
        const patient = patients.find(p => p.PatientID === a.PatientID);
        const doctor = doctors.find(d => d.DoctorCode === a.DoctorCode);
        return {
            PatientName: patient ? `${patient.FirstName} ${patient.LastName}` : 'Unknown',
            DoctorName: doctor ? doctor.DoctorName : 'Unknown',
            AppointmentDate: a.AppointmentDate,
            Diagnosis: a.Diagnosis,
            Treatment: a.Treatment,
            Status: a.Status
        };
    });
    res.json(report);
});

// Patients list report
app.get('/api/reports/patients', requireAuth, (req, res) => {
    res.json(patients);
});

// Doctors list report
app.get('/api/reports/doctors', requireAuth, (req, res) => {
    res.json(doctors);
});

// Treatment summary report
app.get('/api/reports/treatments', requireAuth, (req, res) => {
    const treatments = appointments
        .filter(a => a.Treatment && a.Treatment !== '')
        .map(a => {
            const patient = patients.find(p => p.PatientID === a.PatientID);
            const doctor = doctors.find(d => d.DoctorCode === a.DoctorCode);
            return {
                PatientName: patient ? `${patient.FirstName} ${patient.LastName}` : 'Unknown',
                Diagnosis: a.Diagnosis,
                Treatment: a.Treatment,
                AppointmentDate: a.AppointmentDate,
                DoctorName: doctor ? doctor.DoctorName : 'Unknown'
            };
        });
    res.json(treatments);
});

// ============ DASHBOARD STATS ============

app.get('/api/dashboard/stats', requireAuth, (req, res) => {
    const stats = {
        totalPatients: patients.length,
        totalDoctors: doctors.length,
        totalAppointments: appointments.length,
        scheduledAppointments: appointments.filter(a => a.Status === 'Scheduled').length,
        completedAppointments: appointments.filter(a => a.Status === 'Completed').length,
        cancelledAppointments: appointments.filter(a => a.Status === 'Cancelled').length
    };
    res.json(stats);
});

// ============ TEST ROUTE ============

app.get('/api/test', (req, res) => {
    res.json({ 
        message: 'HMS Backend is running!',
        status: 'online',
        timestamp: new Date().toISOString()
    });
});

// ============ START SERVER ============

app.listen(PORT, () => {
    console.log(`
    ═══════════════════════════════════════════════════════════
    🏥 HMS BACKEND SERVER - RUNNING SUCCESSFULLY
    ═══════════════════════════════════════════════════════════
    📡 Server URL: http://localhost:${PORT}
    ✅ Status: ONLINE
    👤 Test Login: username="admin", password="admin123"
    ═══════════════════════════════════════════════════════════
    `);
});