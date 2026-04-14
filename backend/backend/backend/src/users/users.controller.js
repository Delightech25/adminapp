const pool = require("../config/db"); 
const { get } = require("./users.routes");

const getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT emp_id, username, email, role, is_active, created_at FROM users"
    );
    res.json({
      success: true,
      data: result.rows,
    });   
  } catch (error) {
  console.error("FULL ERROR:", error);
  res.status(500).json({
    success: false,
    message: error.message,
  });
}
};

const getUserProfile = async (req, res) => {
  try {
    const id = req.params.id;

    const result = await pool.query(
      `SELECT 
        emp_id,
        username,
        role,
        email
       FROM users 
       WHERE emp_id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
    console.error("Error fetching profile:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


const getUsername  = async (req, res) => {
  try {
    const username = req.params.username;

    const result = await pool.query(
      "SELECT username, name, role, colo FROM users WHERE name = $1",
      [username]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });

    

  } catch (error) {
    console.error("Error fetching profile:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check user exists
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    // 2. Compare password
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 3. Generate token
    const token = jwt.sign(
      {
        id: user.emp_id,
        role: user.role,
      },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "1d" }
    );

    // 4. Send response
    res.json({
      success: true,
      token,
      user: {
        emp_id: user.emp_id,
        username: user.username,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const getSupervisorProfile = async (req, res) => {
  try {
    const supervisorId = req.user.id; // from JWT

    const result = await pool.query(
      `SELECT emp_id, username, role, colo 
       FROM users 
       WHERE emp_id = $1`,
      [supervisorId]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });

  } catch (error) {
    console.error("Supervisor profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const getSupervisorHelpers = async (req, res) => {
  try {
    const supervisorId = req.user.id;

    console.log("Supervisor ID:", supervisorId);

    const result = await pool.query(
      `SELECT 
        emp_id as id,
        username as name,
        email as phone,
        colo,
        CASE 
          WHEN is_active = true THEN 'Active'
          ELSE 'Inactive'
        END as status,
        created_at as lastAttendance
       FROM users
       WHERE role = 'worker' AND supervisor_id = $1`,
      [supervisorId]
    );

    console.log("Helpers:", result.rows);

    res.json({
      success: true,
      data: result.rows,
    });

  } catch (error) {
    console.error("Helpers fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

module.exports = {
  getUsers,
  getUserProfile,
  getUsername,
  getSupervisorProfile,
  getSupervisorHelpers,
  loginUser,
};
