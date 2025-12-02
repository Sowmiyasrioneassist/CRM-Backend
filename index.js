require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const axios = require("axios");

const app = express();
app.use(express.json());
app.use(cors());

// Middleware to log all requests and check Bearer tokens
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.path}`);
  console.log('🔑 Auth Header:', req.headers.authorization);
  
  // Extract and log token if present
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    const token = req.headers.authorization.substring(7);
    console.log('✅ Token received:', token.substring(0, 20) + '...');
  } else {
    console.log('❌ No Bearer token found');
  }
  
  next();
});

// Token verification middleware function
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('❌ No valid Bearer token provided');
    return res.status(401).json({ 
      error: 'Access denied. No valid Bearer token provided.',
      message: 'Please include Authorization: Bearer <token> in your request headers'
    });
  }
  
  const token = authHeader.substring(7); // Remove 'Bearer ' prefix
  console.log('🎫 Token validation - Length:', token.length, 'characters');
  
  // Add your token validation logic here if needed
  // For now, we just check if token exists and has reasonable length
  if (token.length < 10) {
    console.log('❌ Invalid token format');
    return res.status(401).json({ error: 'Invalid token format' });
  }
  
  console.log('✅ Token verified successfully');
  req.token = token; // Store token in request for use in route handlers
  next();
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// test connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error acquiring client', err.stack);
  } else {
    console.log('Database connected');
    release();
  }
});

app.get('/', (req, res) => {
  res.send('API is running');
});

app.get('/test', (req, res) => {
  res.send('PVR Test API is running');
});
// sample route to fetch users
app.get('/users', verifyToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM employeedetails');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// login endpoint
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
//  var pw = bcrypt.hashSync(password, 10);
  // create password hash
  var pwhash="";
 // const bcrypt = require ('bcrypt');
const workFactor = 8;


// Seperate function to generate salt and hash
bcrypt.genSalt(workFactor, function(err, salt) {  
  bcrypt.hash(password, salt, function(err, hash) {
      console.log(`Hash: ${hash}`);
      pwhash=hash;
  });
});
  console.log(username);
  console.log(password);
  console.log(pwhash);
  //var tem = "cjwN60MkKdVOG7dzIVyLxA=="
  try {
    const { rows } = await pool.query(
      'SELECT * FROM employeedetails WHERE emailid=$1 and isactive=$2',
      [username, 'true']
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username' });
    }
    const user = rows[0];
 //   console.log(user.password);
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid password' });
    } else {
      if (user.password) delete user.password; // remove sensitive info if exists
      var token = require('node:crypto').randomBytes(64).toString('hex');
      res.json({ message: 'Login successful', user, token });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// create employee
app.post('/employees', verifyToken, async (req, res) => {
  const {
    name,
    qualification,
    dateofbirth,
    joindate,
    presentaddress,
    permanentaddress,
    emailid,
    designation,
    mobilenumber,
    contactperson,
    contactnumber,
    logintime,
    isactive,
    isadminrights,
    isleadrights,
    iscontactrights,
    iscibilrights,
    isicicirights,
    organizationid,
    dept,
    issplrights,
    isreassignrights,
    image_data,
  } = req.body;

  console.log(dateofbirth);
  console.log(joindate);
  if (!emailid || !name) {
    return res.status(400).json({ error: 'emailid and name required' });
  }

  try {
    const workFactor = 8;
    const password = "oneassist@123";
    let hashedPassword = "";
    // Seperate function to generate salt and hash
    bcrypt.genSalt(workFactor, function(err, salt) {  
      bcrypt.hash(password, salt, function(err, hash) {
          console.log(`Hash: ${hash}`);
      //    hashedPassword=hash;
      });
    });
    hashedPassword = '$2a$08$ONRqbLt2mhzK70YbnA.SIOyUMeDZ1iIgm/CYebM08n3YRE7pnRgGy';
console.log('hashedPassword',hashedPassword);
    const { rows } = await pool.query(
      `INSERT INTO employeedetails (
        name, qualification, dateofbirth, joindate, presentaddress, permanentaddress, emailid, designation, mobilenumber, contactperson, contactnumber, logintime, isactive, isadminrights, isleadrights, iscontactrights, iscibilrights, isicicirights, organizationid, dept, issplrights, isreassignrights, password, image_data
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24
      ) RETURNING *`,
      [
        name,
        qualification,
        dateofbirth,
        joindate,
        presentaddress,
        permanentaddress,
        emailid,
        designation,
        mobilenumber,
        contactperson,
        contactnumber,
        logintime,
        isactive,
        isadminrights,
        isleadrights,
        iscontactrights,
        iscibilrights,
        isicicirights,
        organizationid,
        dept,
        issplrights,
        isreassignrights,
        hashedPassword,
        image_data
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// update employee
app.put('/employees/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const {
    name,
    qualification,
    dateofbirth,
    joindate,
    presentaddress,
    permanentaddress,
    emailid,
    designation,
    mobilenumber,
    contactperson,
    contactnumber,
    logintime,
    isactive,
    isadminrights,
    isleadrights,
    iscontactrights,
    iscibilrights,
    isicicirights,
    organizationid,
    dept,
    issplrights,
    isreassignrights,
    image_data,
  } = req.body;

  if (
    !name &&
    !qualification &&
    !dateofbirth &&
    !joindate &&
    !presentaddress &&
    !permanentaddress &&
    !emailid &&
    !designation &&
    !mobilenumber &&
    !contactperson &&
    !contactnumber &&
    !logintime &&
    typeof isactive === 'undefined' &&
    typeof isadminrights === 'undefined' &&
    typeof isleadrights === 'undefined' &&
    typeof iscontactrights === 'undefined' &&
    typeof iscibilrights === 'undefined' &&
    typeof isicicirights === 'undefined' &&
    !organizationid &&
    !dept &&
    typeof issplrights === 'undefined' &&
    typeof isreassignrights === 'undefined' &&
    !image_data
  ) {
    return res.status(400).json({ error: 'Nothing to update' });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE employeedetails SET
        name = COALESCE($1, name),
        qualification = COALESCE($2, qualification),
        dateofbirth = COALESCE($3, dateofbirth),
        joindate = COALESCE($4, joindate),
        presentaddress = COALESCE($5, presentaddress),
        permanentaddress = COALESCE($6, permanentaddress),
        emailid = COALESCE($7, emailid),
        designation = COALESCE($8, designation),
        mobilenumber = COALESCE($9, mobilenumber),
        contactperson = COALESCE($10, contactperson),
        contactnumber = COALESCE($11, contactnumber),
        logintime = COALESCE($12, logintime),
        isactive = COALESCE($13, isactive),
        isadminrights = COALESCE($14, isadminrights),
        isleadrights = COALESCE($15, isleadrights),
        iscontactrights = COALESCE($16, iscontactrights),
        iscibilrights = COALESCE($17, iscibilrights),
        isicicirights = COALESCE($18, isicicirights),
        organizationid = COALESCE($19, organizationid),
        dept = COALESCE($20, dept),
        issplrights = COALESCE($21, issplrights),
        isreassignrights = COALESCE($22, isreassignrights),
        image_data = COALESCE($23, image_data)
      WHERE id=$24 RETURNING *`,
      [
        name,
        qualification,
        dateofbirth,
        joindate,
        presentaddress,
        permanentaddress,
        emailid,
        designation,
        mobilenumber,
        contactperson,
        contactnumber,
        logintime,
        isactive,
        isadminrights,
        isleadrights,
        iscontactrights,
        iscibilrights,
        isicicirights,
        organizationid,
        dept,
        issplrights,
        isreassignrights,
        image_data,
        id,
      ]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Employee not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all employee details
app.get('/employees', verifyToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM employeedetails ORDER BY id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all employee details
app.get('/employeesassignee', verifyToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id,name,isactive FROM employeedetails ORDER BY id');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get employee details by ID
app.get('/employees/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query('SELECT * FROM employeedetails WHERE id = $1', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    console.log(rows[0]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Lead Personal Details API

// Insert a new lead personal details record
app.post('/leadpersonal', verifyToken, async (req, res) => {
  const data = req.body;
  console.log("📥 Incoming CRM contact data:", data);

  const safeVal = (val, type = 'text') => {
    if (val === undefined || val === null || val === '') return null;
    if (type === 'int') {
      const num = Number(val);
      return isNaN(num) ? null : num;
    }
    return val;
  };

  try {
    // 🔹 Generate password: first 4 letters of firstname + @ + last 4 digits of mobile
    const firstnamePart = (data.firstname || "").substring(0, 4);
    const mobilePart = (data.mobilenumber || "").slice(-4);
    const generatedPassword = `${firstnamePart}@${mobilePart}`;

    const values = [
  safeVal(data.firstname),
  safeVal(data.lastname),
  safeVal(data.mobilenumber),
  safeVal(data.locationid, 'int'),          // integer
  safeVal(data.email),
  safeVal(data.dateofbirth),                // timestamp
  safeVal(data.pannumber),
  safeVal(data.aadharnumber),
  safeVal(data.presentaddress),
  safeVal(data.pincode),
  safeVal(data.permanentaddress),
  safeVal(data.gender),
  safeVal(data.materialstatus),
  safeVal(data.noofdependent, 'int'),       // integer
  safeVal(data.educationalqualification),
  safeVal(data.type),                       // text ("Customer")
  safeVal(data.status, 'int'),              // integer (1 or 0)
  safeVal(data.referencename),
  safeVal(data.organizationid, 'int'),      // integer
  safeVal(data.createdon),                  // timestamp with time zone
  safeVal(data.connectorid, 'int'),         // integer or null
  safeVal(data.createdby),                  // "Website"
  safeVal(data.productname),
  safeVal(data.remarks),
  safeVal(data.connectorcontactid, 'int'),  // integer
  safeVal(data.extcustomerid, 'int'),       // integer
  safeVal(data.contacttype),                // text ("Customer")
];


    const { rows } = await pool.query(
      `INSERT INTO leadpersonaldetails (
        firstname, lastname, mobilenumber, locationid, email, dateofbirth,
        pannumber, aadharnumber, presentaddress, pincode, permanentaddress,
        gender, materialstatus, noofdependent, educationalqualification, type,
        status, referencename, organizationid, createdon, connectorid,
        createdby, productname, remarks, connectorcontactid, extcustomerid,
        contacttype
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,
        $21,$22,$23,$24,$25,$26,$27
      ) RETURNING *`,
      values
    );

    res.status(201).json({
      message: "CRM contact created successfully",
      contact: rows[0],
      generatedPassword // return for email or frontend use
    });

  } catch (err) {
    console.error("❌ CRM leadpersonal error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});



// List all lead personal details with filtering and pagination
app.get('/leadpersonal', verifyToken, async (req, res) => {
  try {
    let { firstname, mobilenumber, page = 1, limit = 10 } = req.query;
    page = parseInt(page, 10) || 1;
    limit = parseInt(limit, 10) || 10;
    if (limit > 100) limit = 100; // sensible max

    const conditions = [];
    const values = [];
    let idx = 1;

    if (firstname) {
      conditions.push(`LOWER(firstname) LIKE LOWER($${idx})`);
      values.push(`%${firstname}%`);
      idx += 1;
    }

    if (mobilenumber) {
      conditions.push(`mobilenumber LIKE $${idx}`);
      values.push(`%${mobilenumber}%`);
      idx += 1;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    // Add pagination parameters
    const offset = (page - 1) * limit;
    values.push(limit);
    values.push(offset);

    const dataQuery = `SELECT * FROM leadpersonaldetails ${whereClause} ORDER BY id DESC LIMIT $${idx} OFFSET $${idx + 1}`;
    const countQuery = `SELECT COUNT(*) FROM leadpersonaldetails ${whereClause}`;

    const [{ rows: dataRows }, { rows: countRows }] = await Promise.all([
      pool.query(dataQuery, values),
      pool.query(countQuery, values.slice(0, idx - 1)), // count only needs filter values
    ]);

 +   res.json({
      total: parseInt(countRows[0].count, 10),
      page,
      limit,
      data: dataRows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a lead personal details record by id
app.get('/leadpersonal/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query('SELECT * FROM leadpersonaldetails WHERE id=$1', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a lead personal details record
app.put('/leadpersonal/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const {
    firstname,
    lastname,
    mobilenumber,
    locationid,
    email,
    dateofbirth,
    pannumber,
    aadharnumber,
    presentaddress,
    pincode,
    permanentaddress,
    gender,
    materialstatus,
    noofdependent,
    educationalqualification,
    type,
    status,
    referencename,
    organizationid,
    createdon,
    connectorid,
    createdby,
    productname,
    remarks,
    connectorcontactid,
    extcustomerid,
    contacttype,
  } = req.body;

  try {
    const { rows } = await pool.query(
      `UPDATE leadpersonaldetails SET
        firstname = COALESCE($1, firstname),
        lastname = COALESCE($2, lastname),
        mobilenumber = COALESCE($3, mobilenumber),
        locationid = COALESCE($4, locationid),
        email = COALESCE($5, email),
        dateofbirth = COALESCE($6, dateofbirth),
        pannumber = COALESCE($7, pannumber),
        aadharnumber = COALESCE($8, aadharnumber),
        presentaddress = COALESCE($9, presentaddress),
        pincode = COALESCE($10, pincode),
        permanentaddress = COALESCE($11, permanentaddress),
        gender = COALESCE($12, gender),
        materialstatus = COALESCE($13, materialstatus),
        noofdependent = COALESCE($14, noofdependent),
        educationalqualification = COALESCE($15, educationalqualification),
        type = COALESCE($16, type),
        status = COALESCE($17, status),
        referencename = COALESCE($18, referencename),
        organizationid = COALESCE($19, organizationid),
        createdon = COALESCE($20, createdon),
        connectorid = COALESCE($21, connectorid),
        createdby = COALESCE($22, createdby),
        productname = COALESCE($23, productname),
        remarks = COALESCE($24, remarks),
        connectorcontactid = COALESCE($25, connectorcontactid),
        extcustomerid = COALESCE($26, extcustomerid),
        contacttype = COALESCE($27, contacttype)
      WHERE id=$28 RETURNING *`,
      [
        firstname,
        lastname,
        mobilenumber,
        locationid,
        email,
        dateofbirth,
        pannumber,
        aadharnumber,
        presentaddress,
        pincode,
        permanentaddress,
        gender,
        materialstatus,
        noofdependent,
        educationalqualification,
        type,
        status,
        referencename,
        organizationid,
        createdon,
        connectorid,
        createdby,
        productname,
        remarks,
        connectorcontactid,
        extcustomerid,
        contacttype,
          id,
      ]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Lead Occupation Details API

// Insert a new lead occupation details record
app.post('/leadoccupationdetails', verifyToken, async (req, res) => {
  const {
    leadpersonal,
    occupation,
    incometype,
    companyname,
    companyaddress,
    designation,
    joiningdate,
    officetelephonenumber,
    companygstinnumber,
    incomeamount
  } = req.body;

  // Validate required fields
  if (!leadpersonal) {
    return res.status(400).json({ error: 'leadpersonal is required' });
  }

  try {
    // Handle empty joiningdate by converting to null
    const processedJoiningDate = joiningdate && joiningdate.trim() !== '' ? joiningdate : null;
    
    const { rows } = await pool.query(
      `INSERT INTO leadoccupationdetails (
        leadpersonal, occupation, incometype, companyname, companyaddress, designation, joiningdate, officetelephonenumber, companygstinnumber, incomeamount
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10
      ) RETURNING *`,
      [
        leadpersonal,
        occupation,
        incometype,
        companyname,
        companyaddress,
        designation,
        processedJoiningDate,
        officetelephonenumber,
        companygstinnumber,
        incomeamount
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Lead occupation details saved successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error saving lead occupation details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to save lead occupation details'
    });
  }
});

// Update lead occupation details by ID
app.put('/leadoccupationdetails/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const {
    leadpersonal,
    occupation,
    incometype,
    companyname,
    companyaddress,
    designation,
    joiningdate,
    officetelephonenumber,
    companygstinnumber,
    incomeamount
  } = req.body;

  // Validate ID parameter
  if (!id) {
    return res.status(400).json({ error: 'ID parameter is required' });
  }

  // Validate ID is a number
  const idInt = parseInt(id, 10);
  if (isNaN(idInt)) {
    return res.status(400).json({ error: 'ID must be a valid integer' });
  }

  // Check if at least one field is provided for update
  if (!leadpersonal && !occupation && !incometype && !companyname && !companyaddress && 
      !designation && !joiningdate && !officetelephonenumber && !companygstinnumber && 
      typeof incomeamount === 'undefined') {
    return res.status(400).json({ error: 'At least one field is required for update' });
  }

  try {
    // Handle empty joiningdate by converting to null
    const processedJoiningDate = joiningdate && joiningdate.trim() !== '' ? joiningdate : null;
    
    const { rows } = await pool.query(
      `UPDATE leadoccupationdetails SET
        leadpersonal = COALESCE($1, leadpersonal),
        occupation = COALESCE($2, occupation),
        incometype = COALESCE($3, incometype),
        companyname = COALESCE($4, companyname),
        companyaddress = COALESCE($5, companyaddress),
        designation = COALESCE($6, designation),
        joiningdate = COALESCE($7, joiningdate),
        officetelephonenumber = COALESCE($8, officetelephonenumber),
        companygstinnumber = COALESCE($9, companygstinnumber),
        incomeamount = COALESCE($10, incomeamount)
      WHERE id = $11 RETURNING *`,
      [
        leadpersonal,
        occupation,
        incometype,
        companyname,
        companyaddress,
        designation,
        processedJoiningDate,
        officetelephonenumber,
        companygstinnumber,
        incomeamount,
        id
      ]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lead occupation details record not found' });
    }
    
    res.json({
      success: true,
      message: 'Lead occupation details updated successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error updating lead occupation details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update lead occupation details'
    });
  }
});

// Get lead occupation details by leadpersonal ID
app.get('/leadoccupationdetails/:leadpersonal', verifyToken, async (req, res) => {
  const { leadpersonal } = req.params;
  
  // Validate leadpersonal parameter
  if (!leadpersonal) {
    return res.status(400).json({ error: 'leadpersonal parameter is required' });
  }
  
  // Validate leadpersonal is a number
  const leadpersonalInt = parseInt(leadpersonal, 10);
  if (isNaN(leadpersonalInt)) {
    return res.status(400).json({ error: 'leadpersonal must be a valid integer' });
  }
  
  try {
    const { rows } = await pool.query(
      'SELECT * FROM leadoccupationdetails WHERE leadpersonal = $1',
      [leadpersonal]
    );
    
    res.json({
      success: true,
      data: rows,
      leadpersonal: leadpersonal,
      count: rows.length
    });
  } catch (err) {
    console.error('Error retrieving lead occupation details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve lead occupation details'
    });
  }
});

// Lead Bank Details API

// Insert a new lead bank details record
app.post('/leadbankdetails', verifyToken, async (req, res) => {
  const {
    leadpersonal,
    bankname,
    branch,
    ifsccode,
    accountnumber
  } = req.body;

  // Validate required fields
  if (!leadpersonal) {
    return res.status(400).json({ error: 'leadpersonal is required' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO leadbankdetails (
        leadpersonal, bankname, branch, ifsccode, accountnumber
      ) VALUES (
        $1, $2, $3, $4, $5
      ) RETURNING *`,
      [
        leadpersonal,
        bankname,
        branch,
        ifsccode,
        accountnumber
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Lead bank details saved successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error saving lead bank details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to save lead bank details'
    });
  }
});

// Update lead bank details by ID
app.put('/leadbankdetails/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const {
    leadpersonal,
    bankname,
    branch,
    ifsccode,
    accountnumber
  } = req.body;

  // Validate ID parameter
  if (!id) {
    return res.status(400).json({ error: 'ID parameter is required' });
  }

  // Validate ID is a number
  const idInt = parseInt(id, 10);
  if (isNaN(idInt)) {
    return res.status(400).json({ error: 'ID must be a valid integer' });
  }

  // Check if at least one field is provided for update
  if (!leadpersonal && !bankname && !branch && !ifsccode && !accountnumber) {
    return res.status(400).json({ error: 'At least one field is required for update' });
  }

  try {
    const { rows } = await pool.query(
      `UPDATE leadbankdetails SET
        leadpersonal = COALESCE($1, leadpersonal),
        bankname = COALESCE($2, bankname),
        branch = COALESCE($3, branch),
        ifsccode = COALESCE($4, ifsccode),
        accountnumber = COALESCE($5, accountnumber)
      WHERE id = $6 RETURNING *`,
      [
        leadpersonal,
        bankname,
        branch,
        ifsccode,
        accountnumber,
        id
      ]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lead bank details record not found' });
    }
    
    res.json({
      success: true,
      message: 'Lead bank details updated successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error updating lead bank details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update lead bank details'
    });
  }
});

// Get lead bank details by leadpersonal ID
app.get('/leadbankdetails/:leadpersonal', verifyToken, async (req, res) => {
  const { leadpersonal } = req.params;
  
  // Validate leadpersonal parameter
  if (!leadpersonal) {
    return res.status(400).json({ error: 'leadpersonal parameter is required' });
  }
  
  // Validate leadpersonal is a number
  const leadpersonalInt = parseInt(leadpersonal, 10);
  if (isNaN(leadpersonalInt)) {
    return res.status(400).json({ error: 'leadpersonal must be a valid integer' });
  }
  
  try {
    const { rows } = await pool.query(
      'SELECT * FROM leadbankdetails WHERE leadpersonal = $1',
      [leadpersonal]
    );
    
    res.json({
      success: true,
      data: rows,
      leadpersonal: leadpersonal,
      count: rows.length
    });
  } catch (err) {
    console.error('Error retrieving lead bank details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve lead bank details'
    });
  }
});

// Lead Loan History Details API

// Insert a new lead loan history details record
app.post('/leadloanhistorydetails', verifyToken, async (req, res) => {
  const {
    leadpersonal,
    loantype,
    roi,
    loanamount,
    bankname,
    branchname,
    disbursementdate,
    tenure
  } = req.body;

  // Validate required fields
  if (!leadpersonal) {
    return res.status(400).json({ error: 'leadpersonal is required' });
  }

  try {
    // Handle empty disbursementdate by converting to null
    const processedDisbursementDate = disbursementdate && disbursementdate.trim() !== '' ? disbursementdate : null;
    
    const { rows } = await pool.query(
      `INSERT INTO leadloanhistorydetails (
        leadpersonal, loantype, roi, loanamount, bankname, branchname, disbursementdate, tenure
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8
      ) RETURNING *`,
      [
        leadpersonal,
        loantype,
        roi,
        loanamount,
        bankname,
        branchname,
        processedDisbursementDate,
        tenure
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Lead loan history details saved successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error saving lead loan history details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to save lead loan history details'
    });
  }
});

// Update lead loan history details by ID
app.put('/leadloanhistorydetails/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const {
    leadpersonal,
    loantype,
    roi,
    loanamount,
    bankname,
    branchname,
    disbursementdate,
    tenure
  } = req.body;

  // Validate ID parameter
  if (!id) {
    return res.status(400).json({ error: 'ID parameter is required' });
  }

  // Validate ID is a number
  const idInt = parseInt(id, 10);
  if (isNaN(idInt)) {
    return res.status(400).json({ error: 'ID must be a valid integer' });
  }

  // Check if at least one field is provided for update
  if (!leadpersonal && !loantype && typeof roi === 'undefined' && typeof loanamount === 'undefined' && 
      !bankname && !branchname && !disbursementdate && typeof tenure === 'undefined') {
    return res.status(400).json({ error: 'At least one field is required for update' });
  }

  try {
    // Handle empty disbursementdate by converting to null
    const processedDisbursementDate = disbursementdate && disbursementdate.trim() !== '' ? disbursementdate : null;
    
    const { rows } = await pool.query(
      `UPDATE leadloanhistorydetails SET
        leadpersonal = COALESCE($1, leadpersonal),
        loantype = COALESCE($2, loantype),
        roi = COALESCE($3, roi),
        loanamount = COALESCE($4, loanamount),
        bankname = COALESCE($5, bankname),
        branchname = COALESCE($6, branchname),
        disbursementdate = COALESCE($7, disbursementdate),
        tenure = COALESCE($8, tenure)
      WHERE id = $9 RETURNING *`,
      [
        leadpersonal,
        loantype,
        roi,
        loanamount,
        bankname,
        branchname,
        processedDisbursementDate,
        tenure,
        id
      ]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lead loan history details record not found' });
    }
    
    res.json({
      success: true,
      message: 'Lead loan history details updated successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error updating lead loan history details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update lead loan history details'
    });
  }
});

// Get lead loan history details by leadpersonal ID
app.get('/leadloanhistorydetails/:leadpersonal', verifyToken, async (req, res) => {
  const { leadpersonal } = req.params;
  
  // Validate leadpersonal parameter
  if (!leadpersonal) {
    return res.status(400).json({ error: 'leadpersonal parameter is required' });
  }
  
  // Validate leadpersonal is a number
  const leadpersonalInt = parseInt(leadpersonal, 10);
  if (isNaN(leadpersonalInt)) {
    return res.status(400).json({ error: 'leadpersonal must be a valid integer' });
  }
  
  try {
    const { rows } = await pool.query(
      'SELECT * FROM leadloanhistorydetails WHERE leadpersonal = $1',
      [leadpersonal]
    );
    
    res.json({
      success: true,
      data: rows,
      leadpersonal: leadpersonal,
      count: rows.length
    });
  } catch (err) {
    console.error('Error retrieving lead loan history details:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve lead loan history details'
    });
  }
});

// Branch Master Endpoints

// Create a new branch
app.post('/branchmaster', verifyToken, async (req, res) => {
  const { location, name, isactive } = req.body;
  if (!location || !name || typeof isactive === 'undefined') {
    return res.status(400).json({ error: 'location, name and isactive required' });
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO branchmaster (location, name, isactive) VALUES ($1, $2, $3) RETURNING *',
      [location, name, isactive]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update an existing branch
app.put('/branchmaster/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { location, name, isactive } = req.body;
  if (typeof location === 'undefined' && typeof name === 'undefined' && typeof isactive === 'undefined') {
    return res.status(400).json({ error: 'Nothing to update' });
  }
  try {
    const { rows } = await pool.query(
      'UPDATE branchmaster SET location = COALESCE($1, location), name = COALESCE($2, name), isactive = COALESCE($3, isactive) WHERE id=$4 RETURNING *',
      [location || null, name || null, typeof isactive !== 'undefined' ? isactive : null, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Branch not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Query branches with optional filters
app.get('/branchmaster', verifyToken, async (req, res) => {
  try {
    let { location, name, isactive } = req.query;
    const conditions = [];
    const values = [];

    if (location) {
      values.push(`%${location}%`);
      conditions.push(`location ILIKE $${values.length}`);
    }
    if (typeof isactive !== 'undefined') {
      values.push(isactive === 'true');
      conditions.push(`isactive = $${values.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `SELECT * FROM branchmaster ${whereClause} ORDER BY id DESC`;
    const { rows } = await pool.query(query, values);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create a new  location
app.post('/locationmaster', verifyToken, async (req, res) => {
  const { location, state } = req.body;
  if (!location ||  !state) {
    return res.status(400).json({ error: 'location and state required' });
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO  locationmaster (location, state) VALUES ($1, $2) RETURNING *',
      [location, state]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update an existing  location
app.put('/locationmaster/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { location,  state } = req.body;
  if (typeof location === 'undefined'  && typeof state === 'undefined') {
    return res.status(400).json({ error: 'Nothing to update' });
  }
  try {
    const { rows } = await pool.query(
      'UPDATE  locationmaster SET location = COALESCE($1, location),  state = COALESCE($2, state) WHERE id=$3 RETURNING *',
      [location || null,  typeof state !== 'undefined' ? state : null, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: ' location not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Query  locations with optional filters
app.get('/locationmaster', verifyToken, async (req, res) => {
  try {
    let { location,  state } = req.query;
    const conditions = [];
    const values = [];

    if (location) {
      values.push(`%${location}%`);
      conditions.push(`location ILIKE $${values.length}`);
    }
      if (state) {
      values.push(`%${state}%`);
      conditions.push(`state ILIKE $${values.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `SELECT * FROM  locationmaster ${whereClause} ORDER BY id DESC`;
    const { rows } = await pool.query(query, values);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Unassigned Contacts List by Organization Id
app.get('/unassignedcontacts/:orgid', verifyToken, async (req, res) => {
  const { orgid } = req.params;
  console.log(orgid,'organisationid')
  if (!orgid) {
    return res.status(400).json({ error: 'OrgId is required' });
  }
  try {
    // Call the PostgreSQL function and return its results
    const { rows } = await pool.query('SELECT * FROM GetUnassignedContactList($1)', [orgid]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Assigned Contacts List by User Id and Organization Id
app.get('/assignedcontacts/:userid/:orgid', verifyToken, async (req, res) => {
  const { userid, orgid } = req.params;
  if (!userid || !orgid) {
    return res.status(400).json({ error: 'userid and orgid are required' });
  }
  try {
    const { rows } = await pool.query('SELECT * FROM GetAssignedContactList($1, $2)', [userid, orgid]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Track Contacts List by User Id and Organization Id
app.get('/trackcontacts/:userid/:orgid', verifyToken, async (req, res) => {
  const { userid, orgid } = req.params;
  if (!userid || !orgid) {
    return res.status(400).json({ error: 'userid and orgid are required' });
  }
  try {
    const { rows } = await pool.query('SELECT * FROM GetTrackContactList($1, $2)', [userid, orgid]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Track Contacts List by User Id and Organization Id
app.get('/trackleads/:userid/:orgid', verifyToken, async (req, res) => {
  const { userid, orgid } = req.params;
  if (!userid || !orgid) {
    return res.status(400).json({ error: 'userid and orgid are required' });
  }
  try {
    const { rows } = await pool.query('SELECT * FROM GetTrackLeadList($1, $2)', [userid, orgid]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Unassigned Contacts List by Organization Id
app.get('/unassignedleads/:orgid', verifyToken, async (req, res) => {
  const { orgid } = req.params;
  if (!orgid) {
    return res.status(400).json({ error: 'OrgId is required' });
  }
  try {
    // Call the PostgreSQL function and return its results
    const { rows } = await pool.query('SELECT * FROM getunassignedleadlist($1)', [orgid]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get Assigned Contacts List by User Id and Organization Id
app.get('/assignedleads/:userid/:orgid', verifyToken, async (req, res) => {
  const { userid, orgid } = req.params;
  if (!userid || !orgid) {
    return res.status(400).json({ error: 'userid and orgid are required' });
  }
  try {
    const { rows } = await pool.query('SELECT * FROM getassignedleadlist($1, $2)', [userid, orgid]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save Lead Track History Details
app.post('/saveleadtrackhistorydetails', verifyToken, async (req, res) => {
  const historyFields = [
    'tracknumber',
    'leadid',
    'appoinmentdate',
    'status',
    'notes',
    'isdirectmeet',
    'createon',
    'contactfollowedby',
    'leadfollowedby'
  ];

  // Basic validation
  if (!req.body.tracknumber || !req.body.leadid) {
    return res.status(400).json({ error: 'tracknumber and leadid are required' });
  }
  const placeholders = historyFields.map((_, idx) => `$${idx + 1}`).join(', ');
  const values = historyFields.map((col) => (col in req.body ? req.body[col] : null));
  const query = `INSERT INTO leadtrackhistorydetails (${historyFields.join(', ')}) VALUES (${placeholders}) RETURNING *`;
  try {
    const { rows } = await pool.query(query, values);
    const newRecord = rows[0];
    console.log('pvr1' );  
    // Sync status with leadpersonaldetails table
    try {
      console.log('pvr2' );  
      await pool.query('UPDATE leadpersonaldetails SET status=$1 WHERE id=$2', [newRecord.status, newRecord.leadid]);
      console.log(`Updated leadpersonaldetails status for leadid ${newRecord.leadid} to ${newRecord.status}`);
    } catch (updErr) {
      console.log('pvr3' );  
      console.error('Unable to update leadpersonaldetails status', updErr);
    }
    console.log('pvr4' );  
    res.status(201).json(newRecord);
  } catch (err) {
    console.log('pvr5' );  
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save Lead Track Details
app.post('/saveleadtrackdetails', verifyToken, async (req, res) => {
  // Define the column names in the same order as in the database
  console.log('pvr6' );  
  const fields = [
    'leadid',
    'appoinmentdate',
    'status',
    'notes',
    'isdirectmeet',
    'occupationtype',
    'loantype',
    'desireloanamount',
    'tenure',
    'preferedbank',
    'cibilscore',
    'incometype',
    'incomeamount',
    'isidproof',
    'isageproof',
    'isaddessproof',
    'iscreditcardstatement',
    'isexistingloantrack',
    'iscurrentaccountstatement',
    'isstabilityproof',
    'isbankstatement',
    'ispayslip',
    'isform16',
    'isbusinessproof',
    'isitr',
    'isgststatement',
    'isencumbrancecertificate',
    'istitledeed',
    'isparentdeed',
    'islayoutplan',
    'isregulationorder',
    'isbuildingpermit',
    'ispropertytax',
    'ispatta',
    'isconstructionagreement',
    'issaleagreement',
    'isapf',
    'isudsregistration',
    'isrcbook',
    'bankname',
    'applicationnumber',
    'logindate',
    'loginvalue',
    'sanctionroi',
    'sanctiontenure',
    'sanctionletter',
    'sanctionvalue',
    'sanctiondate',
    'psdcondition',
    'islegal',
    'istechnical',
    'legalreport',
    'technicalreport',
    'ispsdconditionverified',
    'modifyon',
    'contactfollowedby',
    'leadfollowedby',
    'isnoresponse',
    'organizationid',
    'payoutpercent',
    'ispaid',
    'connectorcontactid',
    'disbursementamount',
    'customername',
    'datastrength',
    'compname',
    'compcat',
    'custsegment'
  ];

  // At minimum, validate that leadid exists
  if (!req.body.leadid) {
    return res.status(400).json({ error: 'leadid is required' });
  }

  // Build the parameter placeholders like $1,$2,...
  const placeholders = fields.map((_, idx) => `$${idx + 1}`).join(', ');
  const values = fields.map((col) => (col in req.body ? req.body[col] : null));

  const query = `INSERT INTO leadtrackdetails (${fields.join(', ')}) VALUES (${placeholders}) RETURNING *`;

  try {
    const { rows } = await pool.query(query, values);
    const newRecord = rows[0];
    // Insert history row
    try {
      await pool.query(
        `INSERT INTO leadtrackhistorydetails (tracknumber, leadid, appoinmentdate, status, notes, isdirectmeet, createon, contactfollowedby, leadfollowedby)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          newRecord.tracknumber,
          newRecord.leadid,
          newRecord.appoinmentdate,
          newRecord.status,
          newRecord.notes,
          newRecord.isdirectmeet,
          new Date(),
          newRecord.contactfollowedby,
          newRecord.leadfollowedby,
        ]
      );
    } catch (histErr) {
      console.error('History insert error', histErr);
    }
    //res.status(201).json(newRecord);
    try {
      console.log('pvr2' );  
      await pool.query('UPDATE leadpersonaldetails SET status=$1 WHERE id=$2', [newRecord.status, newRecord.leadid]);
      console.log(`Updated leadpersonaldetails status for leadid ${newRecord.leadid} to ${newRecord.status}`);
    } catch (updErr) {
      console.log('pvr3' );  
      console.error('Unable to update leadpersonaldetails status', updErr);
    }
    console.log('pvr4' );  
    res.status(201).json(newRecord);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update Lead Track Details
app.post('/saveleadtrackdetails/:tracknumber', async (req, res) => {
  const { tracknumber } = req.params;
  if (!tracknumber) {
    return res.status(400).json({ error: 'tracknumber is required' });
  }

  const fields = [
    'leadid','appoinmentdate','status','notes','isdirectmeet','occupationtype','loantype','desireloanamount','tenure','preferedbank','cibilscore','incometype','incomeamount','isidproof','isageproof','isaddessproof','iscreditcardstatement','isexistingloantrack','iscurrentaccountstatement','isstabilityproof','isbankstatement','ispayslip','isform16','isbusinessproof','isitr','isgststatement','isencumbrancecertificate','istitledeed','isparentdeed','islayoutplan','isregulationorder','isbuildingpermit','ispropertytax','ispatta','isconstructionagreement','issaleagreement','isapf','isudsregistration','isrcbook','bankname','applicationnumber','logindate','loginvalue','sanctionroi','sanctiontenure','sanctionletter','sanctionvalue','sanctiondate','psdcondition','islegal','istechnical','legalreport','technicalreport','ispsdconditionverified','modifyon','contactfollowedby','leadfollowedby','isnoresponse','organizationid','payoutpercent','ispaid','connectorcontactid','disbursementamount','customername','datastrength','compname','compcat','custsegment'
  ];

  const setClauses = [];
  const values = [];

  fields.forEach((col) => {
    if (col in req.body) {
      values.push(req.body[col]);
      setClauses.push(`${col} = $${values.length}`);
    }
  });

  if (setClauses.length === 0) {
    return res.status(400).json({ error: 'No fields provided to update' });
  }

  values.push(tracknumber); // for WHERE clause
  const query = `UPDATE leadtrackdetails SET ${setClauses.join(', ')} WHERE tracknumber = $${values.length} RETURNING *`;

  try {
    const { rows } = await pool.query(query, values);
    if (rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    const updatedRecord = rows[0];
    try {
      await pool.query(
        `INSERT INTO leadtrackhistorydetails (tracknumber, leadid, appoinmentdate, status, notes, isdirectmeet, createon, contactfollowedby, leadfollowedby)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          updatedRecord.tracknumber,
          updatedRecord.leadid,
          updatedRecord.appoinmentdate,
          updatedRecord.status,
          updatedRecord.notes,
          updatedRecord.isdirectmeet,
          new Date(),
          updatedRecord.contactfollowedby,
          updatedRecord.leadfollowedby,
        ]
      );
    } catch (histErr) {
      console.error('History insert error', histErr);
    }
    
    // Update status in leadpersonaldetails
    try {
      await pool.query('UPDATE leadpersonaldetails SET status=$1 WHERE id=$2', [updatedRecord.status, updatedRecord.leadid]);
      console.log(`Updated leadpersonaldetails status for leadid ${updatedRecord.leadid} to ${updatedRecord.status}`);
    } catch (updErr) {
      console.error('Unable to update leadpersonaldetails status', updErr);
    }
    
    res.json(updatedRecord);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get call history track list by track number
app.get('/callhistorytracklist/:tracknumber', async (req, res) => {
  const { tracknumber } = req.params;
  if (!tracknumber) {
    return res.status(400).json({ error: 'tracknumber is required' });
  }
  try {
    const { rows } = await pool.query(
      `SELECT lp.leadid, lp.createon, lp.notes, lp.appoinmentdate, s.status, lp.contactfollowedby, lp.tracknumber
       FROM leadtrackhistorydetails lp
       JOIN statuscode s ON lp.status = s.id
       WHERE lp.tracknumber = $1
       ORDER BY lp.createon DESC`,
      [tracknumber]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get lead track details by track number
app.get('/getleadtrackdetails/:tracknumber', async (req, res) => {
  const { tracknumber } = req.params;
  if (!tracknumber) {
    return res.status(400).json({ error: 'tracknumber is required' });
  }
  try {
    const { rows } = await pool.query(
      'SELECT * FROM leadtrackdetails WHERE tracknumber = $1',
      [tracknumber]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'No lead track details found for the given tracknumber' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get overall status by organization ID
app.get('/getoverallstatus/:orgid', async (req, res) => {
  const { orgid } = req.params;
  
  // Validate orgid parameter
  if (!orgid) {
    return res.status(400).json({ error: 'orgid parameter is required' });
  }
  
  // Validate orgid is a number
  const orgIdInt = parseInt(orgid, 10);
  if (isNaN(orgIdInt)) {
    return res.status(400).json({ error: 'orgid must be a valid integer' });
  }
  
  try {
    // Call the PostgreSQL function OverallStatus
    const { rows } = await pool.query(
      'SELECT * FROM OverallStatus($1)',
      [orgIdInt]
    );
    
    res.json({
      success: true,
      data: rows,
      orgid: orgIdInt
    });
  } catch (err) {
    console.error('Error calling OverallStatus function:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to execute OverallStatus function'
    });
  }
});

// Get lead follow all status report summary list
app.get('/LeadFollowallStatusRportSummaryList', async (req, res) => {
  const { orgid, statuscode } = req.query;
  
  // Validate required parameters
  if (!orgid || !statuscode) {
    return res.status(400).json({ 
      error: 'Missing required parameters. Please provide orgid and statuscode' 
    });
  }
  
  // Validate orgid is a number
  const orgIdInt = parseInt(orgid, 10);
  if (isNaN(orgIdInt)) {
    return res.status(400).json({ error: 'orgid must be a valid integer' });
  }
  
  // Validate statuscode is a number
  const statusCodeInt = parseInt(statuscode, 10);
  if (isNaN(statusCodeInt)) {
    return res.status(400).json({ error: 'statuscode must be a valid integer' });
  }
  
  try {
    // Call the PostgreSQL function LeadFollowedByAll
    const { rows } = await pool.query(
      'SELECT * FROM LeadFollowedByAll($1, $2)',
      [orgIdInt, statusCodeInt]
    );
    
    res.json({
      success: true,
      data: rows,
      parameters: {
        orgid: orgIdInt,
        statuscode: statusCodeInt
      }
    });
  } catch (err) {
    console.error('Error calling LeadFollowedByAll function:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to execute LeadFollowedByAll function'
    });
  }
});

// Get contact follow all status report summary list
app.get('/ContactFollowallStatusRportSummaryList', async (req, res) => {
  const { orgid, statuscode } = req.query;
  
  // Validate required parameters
  if (!orgid || !statuscode) {
    return res.status(400).json({ 
      error: 'Missing required parameters. Please provide orgid and statuscode' 
    });
  }
  
  // Validate orgid is a number
  const orgIdInt = parseInt(orgid, 10);
  if (isNaN(orgIdInt)) {
    return res.status(400).json({ error: 'orgid must be a valid integer' });
  }
  
  // Validate statuscode is a number
  const statusCodeInt = parseInt(statuscode, 10);
  if (isNaN(statusCodeInt)) {
    return res.status(400).json({ error: 'statuscode must be a valid integer' });
  }
  
  try {
    // Call the PostgreSQL function ContactFollowedByAll
    const { rows } = await pool.query(
      'SELECT * FROM ContactFollowedByAll($1, $2)',
      [orgIdInt, statusCodeInt]
    );
    
    res.json({
      success: true,
      data: rows,
      parameters: {
        orgid: orgIdInt,
        statuscode: statusCodeInt
      }
    });
  } catch (err) {
    console.error('Error calling ContactFollowedByAll function:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to execute ContactFollowedByAll function'
    });
  }
});

// Get LC follow employee status report summary list (conditional)
app.get('/LCFollowEmpStatusRportSummaryList', async (req, res) => {
  const { orgid, statuscode, empid } = req.query;
  
  // Validate required parameters
  if (!orgid || !statuscode || !empid) {
    return res.status(400).json({ 
      error: 'Missing required parameters. Please provide orgid, statuscode, and empid' 
    });
  }
  
  // Validate orgid is a number
  const orgIdInt = parseInt(orgid, 10);
  if (isNaN(orgIdInt)) {
    return res.status(400).json({ error: 'orgid must be a valid integer' });
  }
  
  // Validate statuscode is a number
  const statusCodeInt = parseInt(statuscode, 10);
  if (isNaN(statusCodeInt)) {
    return res.status(400).json({ error: 'statuscode must be a valid integer' });
  }
  
  // Validate empid is a number
  const empIdInt = parseInt(empid, 10);
  if (isNaN(empIdInt)) {
    return res.status(400).json({ error: 'empid must be a valid integer' });
  }
  
  try {
    let query;
    let functionName;
    
    // Conditional logic based on statuscode
    if (statusCodeInt < 11) {
      // Execute ContactFollowedByEmp function
      query = 'SELECT * FROM ContactFollowedByEmp($1, $2, $3)';
      functionName = 'ContactFollowedByEmp';
    } else {
      // Execute LeadFollowedByEmp function
      query = 'SELECT * FROM LeadFollowedByEmp($1, $2, $3)';
      functionName = 'LeadFollowedByEmp';
    }
    
    // Call the appropriate PostgreSQL function
    const { rows } = await pool.query(
      query,
      [orgIdInt, statusCodeInt, empIdInt]
    );
    
    res.json({
      success: true,
      data: rows,
      functionUsed: functionName,
      parameters: {
        orgid: orgIdInt,
        statuscode: statusCodeInt,
        empid: empIdInt
      }
    });
  } catch (err) {
    console.error('Error calling function:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to execute the database function'
    });
  }
});





// ---------------- BankMaster APIs -----------------
// Insert a new bankmaster record
app.post('/bankmaster', async (req, res) => {
  const { bankname } = req.body;
  if (!bankname) {
    return res.status(400).json({ error: 'bankname is required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO bankmaster (bankname) VALUES ($1) RETURNING *`,
      [bankname]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a bankmaster record by id
app.put('/bankmaster/:id', async (req, res) => {
  const { id } = req.params;
  const { bankname } = req.body;
  if (!id) return res.status(400).json({ error: 'id is required' });
  if (!bankname) return res.status(400).json({ error: 'bankname is required' });
  try {
    const { rows } = await pool.query(
      `UPDATE bankmaster SET bankname = $1 WHERE id = $2 RETURNING *`,
      [bankname, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get list of bankmaster records (with optional pagination)
app.get('/bankmaster', async (req, res) => {
  try {
    // let { page = 1, limit = 100 } = req.query;
    // page = parseInt(page, 10) || 1;
    // limit = parseInt(limit, 10) || 100;
    // if (limit > 500) limit = 500;
    // const offset = (page - 1) * limit;

    // const { rows: countRows } = await pool.query('SELECT COUNT(*) FROM bankmaster');
    // const { rows: dataRows } = await pool.query(
    //   `SELECT * FROM bankmaster ORDER BY id LIMIT $1 OFFSET $2`,
    //   [limit, offset]
    // );
    const query = `SELECT * FROM bankmaster ORDER BY bankname ASC`;
    const { rows } = await pool.query(query);
    res.json(rows);
    // res.json({ total: parseInt(countRows[0].count, 10), page, limit, data: dataRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a bankmaster record by id
app.get('/bankmaster/:id', async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: 'id is required' });
  try {
    const { rows } = await pool.query('SELECT * FROM bankmaster WHERE id = $1', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user report by calling PostgreSQL function
app.get('/getuserreport', async (req, res) => {
  const {assignee, startdate, enddate } = req.query;
  
  // Validate required parameters and check for empty strings
  if (!assignee || !startdate || !enddate || 
      assignee.trim() === '' || startdate.trim() === '' || enddate.trim() === '') {
    return res.status(400).json({ 
      error: 'Missing required parameters. Please provide assignee, startdate, and enddate' 
    });
  }
  
  // Validate assignee is a number
  const assigneeInt = parseInt(assignee, 10);
  if (isNaN(assigneeInt)) {
    return res.status(400).json({ error: 'assignee must be a valid integer' });
  }
  
  // Validate date formats and ensure they are not empty strings
  const startDate = new Date(startdate);
  const endDate = new Date(enddate);
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD format' });
  }
  
  // Additional validation to ensure dates are reasonable
  if (startDate > endDate) {
    return res.status(400).json({ error: 'Start date cannot be later than end date' });
  }
  
  try {
    // Call the PostgreSQL function getUserReport
    const { rows } = await pool.query(
      'SELECT * FROM getUserReport($1, $2, $3)',
      [assignee, startdate, enddate]
    );
    
    res.json({
      success: true,
      data: rows,
      parameters: {
        assignee: assignee,
        startdate: startdate,
        enddate: enddate
      }
    });
  } catch (err) {
    console.error('Error calling getUserReport function:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to execute getUserReport function'
    });
  }
});

// Save sales visit customer and track
app.post('/savesalesvisit', async (req, res) => {
  const {
    name,
    mobileno,
    profession,
    designation,
    location,
    distance,
    notes,
    createdby,
    contactflag,
    dateofvisit,
    nextvisit,
    remarks
  } = req.body;

  // Validate required fields
  if (!name || !mobileno || !createdby) {
    return res.status(400).json({ error: 'name, mobileno, and createdby are required' });
  }

  try {
    // Insert into salesvisitcustomers table
    const { rows: customerRows } = await pool.query(
      `INSERT INTO salesvisitcustomers (
        name, mobileno, profession, designation, location, distance, notes, createdby, modifiedby, contactflag
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9
      ) RETURNING id`,
      [name, mobileno, profession, designation, location, distance, notes, createdby, contactflag]
    );

    const custid = customerRows[0].id;

    // Call the savesalesvisittrack endpoint internally
    try {
      const trackData = {
        custid,
        dateofvisit,
        nextvisit,
        remarks
      };

      const { rows: trackRows } = await pool.query(
        `INSERT INTO salesvisittrack (
          custid, dateofvisit, nextvisit, remarks, modifiedby
        ) VALUES (
          $1, $2, $3, $4, NOW()
        ) RETURNING *`,
        [custid, dateofvisit, nextvisit, remarks]
      );

      res.status(201).json({
        message: 'Sales visit saved successfully',
        customer: customerRows[0],
        track: trackRows[0]
      });
    } catch (trackErr) {
      console.error('Error saving sales visit track:', trackErr);
      // If track insert fails, we might want to rollback the customer insert
      // For now, we'll return an error but keep the customer record
      res.status(500).json({ 
        error: 'Customer saved but failed to save visit track',
        customer: customerRows[0]
      });
    }
  } catch (err) {
    console.error('Error saving sales visit customer:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save sales visit track (can be called independently)
app.post('/savesalesvisittrack', async (req, res) => {
  const {
    custid,
    dateofvisit,
    nextvisit,
    remarks
  } = req.body;

  // Validate required fields
  if (!custid) {
    return res.status(400).json({ error: 'custid is required' });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO salesvisittrack (
        custid, dateofvisit, nextvisit, remarks, modifiedby
      ) VALUES (
        $1, $2, $3, $4, NOW()
      ) RETURNING *`,
      [custid, dateofvisit, nextvisit, remarks]
    );

    res.status(201).json({
      message: 'Sales visit track saved successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error saving sales visit track:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get sales visit customer list by employee ID
app.get('/svcustomerlist/:empid', async (req, res) => {
  const { empid } = req.params;
  
  // Validate empid parameter
  if (!empid) {
    return res.status(400).json({ error: 'empid parameter is required' });
  }
  
  // Validate empid is a number
  const empidInt = parseInt(empid, 10);
  if (isNaN(empidInt)) {
    return res.status(400).json({ error: 'empid must be a valid integer' });
  }
  
  try {
    // Query salesvisitcustomers table with contactflag = false condition
    const { rows } = await pool.query(
      'SELECT * FROM salesvisitcustomers WHERE createdby = $1 AND contactflag = false',
      [empid]
    );
    
    res.json({
      success: true,
      data: rows,
      empid: empid
    });
  } catch (err) {
    console.error('Error calling SalesVisitCustomerList function:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to execute SalesVisitCustomerList function'
    });
  }
});



// Get sales visit track records by customer ID
app.get('/getsvcustlist/:custid', async (req, res) => {
  const { custid } = req.params;
  
  // Validate custid parameter
  if (!custid) {
    return res.status(400).json({ error: 'custid parameter is required' });
  }
  
  // Validate custid is a number
  const custidInt = parseInt(custid, 10);
  if (isNaN(custidInt)) {
    return res.status(400).json({ error: 'custid must be a valid integer' });
  }
  
  try {
    // Query salesvisittrack table for the specific customer
    const { rows } = await pool.query(
      'SELECT id, dateofvisit, nextvisit, remarks FROM salesvisittrack WHERE custid = $1',
      [custid]
    );
    
    res.json({
      success: true,
      data: rows,
      custid: custid,
      count: rows.length
    });
  } catch (err) {
    console.error('Error retrieving sales visit track records:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve sales visit track records'
    });
  }
});

// Update sales visit customer contactflag
app.put('/updatesvcustomer/:id', async (req, res) => {
  const { id } = req.params;
  
  // Validate id parameter
  if (!id) {
    return res.status(400).json({ error: 'Customer ID parameter is required' });
  }
  
  // Validate id is a number
  const customerIdInt = parseInt(id, 10);
  if (isNaN(customerIdInt)) {
    return res.status(400).json({ error: 'Customer ID must be a valid integer' });
  }
  
  try {
    // Update contactflag to true for the specific customer
    const { rows } = await pool.query(
      'UPDATE salesvisitcustomers SET contactflag = true, modifiedby = NOW() WHERE id = $1 RETURNING *',
      [customerIdInt]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Sales visit customer not found' });
    }
    
    res.json({
      success: true,
      message: 'Customer contact flag updated successfully',
      data: rows[0]
    });
  } catch (err) {
    console.error('Error updating sales visit customer:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to update sales visit customer'
    });
  }
});

// Get all sales visit customers count
app.get('/svallcustomers', async (req, res) => {
  try {
    // Call the PostgreSQL function SalesVisitCustomerCount
    const { rows } = await pool.query(
      'SELECT * FROM SalesVisitCustomerCount()'
    );
    
    res.json({
      success: true,
      data: rows
    });
  } catch (err) {
    console.error('Error calling SalesVisitCustomerCount function:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to execute SalesVisitCustomerCount function'
    });
  }
});

// Get sales visit customers created by specific employee
app.get('/svcustomersbyemp/:empid', async (req, res) => {
  const { empid } = req.params;
  
  // Validate empid parameter
  if (!empid) {
    return res.status(400).json({ error: 'empid parameter is required' });
  }
  
  // Validate empid is a number
  const empidInt = parseInt(empid, 10);
  if (isNaN(empidInt)) {
    return res.status(400).json({ error: 'empid must be a valid integer' });
  }
  
  try {
    // Query salesvisitcustomers table for customers created by the specific employee
    const { rows } = await pool.query(
      'SELECT id, name, mobileno, location FROM salesvisitcustomers WHERE createdby = $1',
      [empid]
    );
    
    res.json({
      success: true,
      data: rows,
      empid: empid,
      count: rows.length
    });
  } catch (err) {
    console.error('Error retrieving customers by employee:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to retrieve customers by employee'
    });
  }
});

// Change password endpoint
app.post('/changepassword', async (req, res) => {
  const { username, currentpassword, newpassword } = req.body;
  
  // Validate required fields
  if (!username || !currentpassword || !newpassword) {
    return res.status(400).json({ error: 'username, currentpassword, and newpassword are required' });
  }
  
  try {
    // First, verify the user exists and current password is correct (similar to login)
    const { rows } = await pool.query(
      'SELECT * FROM employeedetails WHERE id=$1 and isactive=$2',
      [username, 'true']
    );
    
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid username' });
    }
    
    const user = rows[0];
    
    // Verify current password
    const isMatch = await bcrypt.compare(currentpassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    
    // Generate new hashed password
    const workFactor = 8;
    
    // Use Promise-based approach for proper async handling
    const hashedPassword = await new Promise((resolve, reject) => {
      bcrypt.genSalt(workFactor, function(err, salt) {
        if (err) {
          reject(err);
          return;
        }
        bcrypt.hash(newpassword, salt, function(err, hash) {
          if (err) {
            reject(err);
            return;
          }
          console.log(`Hash: ${hash}`);
          resolve(hash);
        });
      });
    });
    
    // Update password in database
    const { rows: updateRows } = await pool.query(
      'UPDATE employeedetails SET password = $1 WHERE id = $2 RETURNING id, name, emailid',
      [hashedPassword, username]
    );
    
    if (updateRows.length === 0) {
      return res.status(500).json({ error: 'Failed to update password' });
    }
    
    res.json({
      message: 'Password changed successfully',
      user: {
        id: updateRows[0].id,
        name: updateRows[0].name,
        emailid: updateRows[0].emailid
      }
    });
    
  } catch (err) {
    console.error('Error changing password:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save QR Code Customers endpoint
app.post('/saveqrcodecustomers', async (req, res) => {
  const {
    name,
    contactperson,
    presentaddress,
    city,
    pincode,
    emailid,
    mobilenumber,
    referer,
    modifiedby,
    qrtoken
  } = req.body;
  
  // Validate required fields
  if (!name || !qrtoken) {
    return res.status(400).json({ error: 'name and qrtoken are required' });
  }
  
  try {
    // Insert into qrcodecustomers table
    const { rows: customerRows } = await pool.query(
      `INSERT INTO qrcodecustomers (
        name, contactperson, presentaddress, city, pincode, emailid, mobilenumber, createtime, referer, modifiedby
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, NOW(), $8, $9
      ) RETURNING id`,
      [
        name,
        contactperson,
        presentaddress,
        city,
        pincode,
        emailid,
        mobilenumber,
        referer,
        modifiedby
      ]
    );
    
    if (customerRows.length === 0) {
      return res.status(500).json({ error: 'Failed to insert customer record' });
    }
    
    const customerId = customerRows[0].id;
    
    // Insert into qrcodetoken table
    const { rows: tokenRows } = await pool.query(
      `INSERT INTO qrcodetoken (
        customerid, qrtoken, createtime, modifiedby,validfrom,validto
      ) VALUES (
        $1, $2, NOW(), $3, NOW(), NOW()
      ) RETURNING *`,
      [
        customerId,
        qrtoken,
        modifiedby
      ]
    );
    
    if (tokenRows.length === 0) {
      return res.status(500).json({ error: 'Failed to insert QR token record' });
    }
    
    res.status(201).json({
      success: true,
      message: 'QR Code customer and token saved successfully',
      data: {
        customer: {
          id: customerId,
          name: name,
          contactperson: contactperson,
          emailid: emailid,
          mobilenumber: mobilenumber
        },
        token: tokenRows[0]
      }
    });
    
  } catch (err) {
    console.error('Error saving QR code customer:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to save QR code customer and token'
    });
  }
});

// Save QR Response endpoint
app.post('/saveqrresponse', async (req, res) => {
  const {
    firstname,
    location,
    mobile,
    productname,
    qrtoken
  } = req.body;
  
  // Validate required fields
  if (!firstname || !location || !mobile || !productname || !qrtoken) {
    return res.status(400).json({ 
      error: 'firstname, location, mobile, productname, and qrtoken are required' 
    });
  }
  
  try {
    // Insert into qrresponse table
    const { rows } = await pool.query(
      `INSERT INTO qrresponse (
        firstname, location, mobile, productname, qrtoken, createdon
      ) VALUES (
        $1, $2, $3, $4, $5, NOW()
      ) RETURNING *`,
      [firstname, location, mobile, productname, qrtoken]
    );
    
    // After successful insertion, insert into leadpersonaldetails table
    const { rows: leadRows } = await pool.query(
      `INSERT INTO leadpersonaldetails (
        firstname, mobilenumber, locationid, presentaddress, productname, 
        organizationid, createdon, contacttype, status,lastname
      ) VALUES (
        $1, $2, $3, $4, $5, $6, NOW(), $7, $8,$9
      ) RETURNING *`,
      [firstname, mobile, 5001, location, productname, 1001, 'QR Code Contact', 1,' ']
    );
    
    res.json({
      success: true,
      message: 'QR response and lead personal details saved successfully',
      qrresponse: rows[0],
      leadpersonaldetails: leadRows[0]
    });
    
  } catch (err) {
    console.error('Error saving QR response:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to save QR response'
    });
  }
});

// Get dashboard user data
app.get('/getdashboarduser/:empid', async (req, res) => {
  const { empid } = req.params;
  
  // Validate empid parameter
  if (!empid || isNaN(parseInt(empid))) {
    return res.status(400).json({ error: 'Valid employee ID is required' });
  }
  
  try {
    const { rows } = await pool.query(
      'SELECT * FROM GetDashboarduser($1)',
      [parseInt(empid)]
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
    
  } catch (err) {
    console.error('Error fetching dashboard user data:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch dashboard user data'
    });
  }
});

// Get dashboard admin data
app.get('/getdashboardadmin', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM GetDashboardadmin()'
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
    
  } catch (err) {
    console.error('Error fetching dashboard admin data:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch dashboard admin data'
    });
  }
});

// Insert a new customer record
app.post('/customers', async (req, res) => {
  const {
   // name,
    loandate,
    location,
    //mobilenumber,
    product,
    //email,
    status,
    bank,
    disbursedvalue,
    profile,
    remarks,
    notes,
    newstatus,
    leadid,
    leadfollowedby
  } = req.body;
  console.log(req.body);

  // Validate required fields
  if (!loandate || !product || !bank || !disbursedvalue || !leadid) {
    return res.status(400).json({ 
      error: 'Required fields missing',
      required: ['loandate', 'product', 'bank', 'disbursedvalue', 'leadid']
    });
  }

  try {
    // First, get lead personal details
    const { rows: leadRows } = await pool.query(
      'SELECT firstname, mobilenumber, email FROM leadpersonaldetails WHERE id = $1',
      [leadid]
    );

    if (leadRows.length === 0) {
      return res.status(404).json({ 
        error: 'Lead not found',
        message: 'No lead found with the provided leadid'
      });
    }

    // Extract lead data
    const { firstname, mobilenumber, email } = leadRows[0];
    const name = firstname; // Set name = firstname
    const { rows } = await pool.query(
      `INSERT INTO customers (
        name, loandate, location, mobilenumber, product, email, status, bank, 
        disbursedvalue, profile, remarks, notes, newstatus, leadid, leadfollowedby, createdon
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW()
      ) RETURNING *`,
      [
        name,
        loandate,
        location,
        mobilenumber,
        product,
        email,
        status,
        bank,
        disbursedvalue,
        profile,
        remarks,
        notes,
        newstatus,
        leadid,
        leadfollowedby,
      ]
    );

    // After successful customer insertion, update leadtrackdetails
    await pool.query(
      'UPDATE leadtrackdetails SET customer = true WHERE leadid = $1',
      [leadid]
    );

    res.status(201).json({
      success: true,
      message: 'Customer record created successfully and lead track updated',
      data: rows[0]
    });

  } catch (err) {
    console.error('Error creating customer record:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to create customer record'
    });
  }
});

// Get today's appointments for employee
app.get('/gettodayappoinment/:empid', async (req, res) => {
  const { empid } = req.params;
  
  // Validate empid parameter
  if (!empid || isNaN(parseInt(empid))) {
    return res.status(400).json({ error: 'Valid employee ID is required' });
  }
  
  try {
    const { rows } = await pool.query(
      'SELECT * FROM GetTodayAppoinment($1)',
      [parseInt(empid)]
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
    
  } catch (err) {
    console.error('Error fetching today\'s appointments:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch today\'s appointments'
    });
  }
});

// Get customer list
app.get('/getcustomerlist', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM GetCustomerList()'
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
    
  } catch (err) {
    console.error('Error fetching customer list:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch customer list'
    });
  }
});

// Get loan list
app.get('/getloanlist', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM GetLoanList()'
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
    
  } catch (err) {
    console.error('Error fetching loan list:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch loan list'
    });
  }
});



// Get qrresponse list
app.get('/getqrresponselist', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'select * from getqresponse()'
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
    
  } catch (err) {
    console.error('Error fetching qrresponse list:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch qrresponse list'
    });
  }
});

// Insert a new connector record
app.post('/connector', async (req, res) => {
  const {
    name,
    mobilenumber,
    emailid,
    isactive,
    location,
    createdby,
  } = req.body;

  if (!name || !mobilenumber || !emailid || typeof isactive === 'undefined') {
    return res.status(400).json({
      error: 'name, mobilenumber, emailid, and isactive are required',
    });
  }

  const active = (isactive === true || isactive === 'true');
  const password = name.substring(0, 4) + mobilenumber.slice(-4);

  try {
    const { rows } = await pool.query(
      `INSERT INTO connector (
        name, mobilenumber, emailid, password, isactive, location, createdby, "createdDate", "updatedDate"
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, NOW(), NOW()
      ) RETURNING id`,
      [name, mobilenumber, emailid, password, active, location, createdby]
    );

    res.status(201).json({
      message: 'Connector created successfully',
      id: rows[0].id,
    });
  } catch (error) {
    console.error('❌ Error inserting connector:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Update connector record by ID
app.put('/connector/:id', async (req, res) => {
  const { id } = req.params;
  const {
    name,
    mobilenumber,
    emailid,
    isactive,
    location,
    createdby
  } = req.body;

  // Validate required fields
  if (!id) {
    return res.status(400).json({ error: 'Connector ID is required' });
  }

  if (!name || !mobilenumber || typeof isactive === 'undefined') {
    return res.status(400).json({ error: 'name, mobilenumber, and isactive are required' });
  }

  // Generate password: first 4 characters of name + last 4 characters of mobile
  const password = name.substring(0, 4) + mobilenumber.slice(-4);

  try {
     // ✅ Update connector in DB
      const existing = await pool.query(`SELECT * FROM connector WHERE id = $1`, [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Connector not found' });
    }
    const old = existing.rows[0];
 // Use old values if new ones not provided
   const updated = {
       name: name ?? old.name,
       mobilenumber: mobilenumber ?? old.mobilenumber,
       emailid: emailid ?? old.emailid,
       isactive: typeof isactive !== 'undefined' ? isactive : old.isactive,
       location: location ?? old.location,
       createdby: createdby ?? old.createdby
};

// Update safely
const { rows } = await pool.query(
  `UPDATE connector SET
    name = $1,
    mobilenumber = $2,
    emailid = $3,
    isactive = $4,
    location = $5,
        createdby = $6
      WHERE id = $7
      RETURNING *`,
  [updated.name, updated.mobilenumber, updated.emailid, updated.isactive,updated.location, updated.createdby, id]
);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Connector not found' });
    }

    const connector = rows[0];

    console.log(connector)

    // Send immediate response to admin
    res.json({
      message: 'Connector updated successfully',
      connector,
    });

 // ✅ If connector is activated, trigger webhook to ApplyFunds
    if (isactive === true || isactive === 'true') {
      console.log(`🔔 Connector ${connector.emailid} activated — sending webhook...`);

      try {
        await axios.post(
          "http://localhost:5000/api/partners/webhook/connector-activated", // your ApplyFunds server URL
          {
            connectorId: connector.id,
            emailid: connector.emailid,
            name: connector.name,
            password:connector.password,
          }
        );
        console.log("✅ Webhook sent to ApplyFunds successfully");
      } catch (webhookErr) {
        console.error("❌ Failed to send webhook:", webhookErr.message);
      }
    }

  } catch (error) {
    console.error('Error updating connector:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update connector'
    });
  }
});

// Get connector by ID
app.get('/connector/:id', async (req, res) => {
  const { id } = req.params;
  
  // Validate ID parameter
  if (!id) {
    return res.status(400).json({ error: 'Connector ID is required' });
  }
  
  try {
    const { rows } = await pool.query(
      'SELECT * FROM connector WHERE id = $1',
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Connector not found' });
    }
    
    res.json({
      success: true,
      data: rows[0]
    });
    
  } catch (error) {
    console.error('Error fetching connector:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch connector'
    });
  }
});





// Get connector list
app.get('/getconnectorlist', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'select * from getconnectorlist()'
    );
    
    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
    
  } catch (err) {
    console.error('Error fetching connector list:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to fetch connector list'
    });
  }
});

// Connector login endpoint
app.post('/connectorlogin', async (req, res) => {
  const { mobilenumber, password } = req.body;
  
  // Validate required fields
  if (!mobilenumber || !password) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'Mobile number and password are required'
    });
  }
  
  try {
    const { rows } = await pool.query(
      'SELECT * FROM connector WHERE mobilenumber = $1 AND isactive = true',
      [mobilenumber]
    );
    
    if (rows.length === 0) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid mobile number or password'
      });
    }
    
    const connector = rows[0];
    
    // Check if the provided password matches the stored password
    if (password !== connector.password) {
      return res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid mobile number or password'
      });
    }
    
    // Login successful
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: connector.id,
        name: connector.name,
        mobilenumber: connector.mobilenumber,
        emailid: connector.emailid,
        location: connector.location,
        isactive: connector.isactive
      }
    });
    
  } catch (error) {
    console.error('Error during connector login:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to process login request'
    });
  }
});

// Insert a new connector contact record
app.post('/connectorcontact', async (req, res) => {
  const {
    firstname,
    mobilenumber,
    emailid,
    loantype,
    connectorid,
    organisationid,
    locationid,
    loanmount,
    istrack
  } = req.body;
  
  // Validate required fields
  if (!firstname || !mobilenumber || !connectorid) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'firstname, mobilenumber, and connectorid are required fields'
    });
  }
  
  try {
    const { rows } = await pool.query(
      `INSERT INTO connectorcontact (
        firstname, mobilenumber, emailid, loantype, createddate, connectorid, organisationid, locationid, loanmount, istrack
      ) VALUES (
        $1, $2, $3, $4, NOW(), $5, $6, $7, $8, $9
      ) RETURNING *`,
      [
        firstname,
        mobilenumber,
        emailid,
        loantype,
        connectorid,
        organisationid,
        locationid,
        loanmount,
        istrack || false
      ]
    );
    
    if (rows.length === 0) {
      return res.status(500).json({ error: 'Failed to insert connector contact record' });
    }
    
    res.status(201).json({
      success: true,
      message: 'Connector contact created successfully',
      data: rows[0]
    });
    
  } catch (error) {
    console.error('Error inserting connector contact:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Failed to create connector contact'
    });
  }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
