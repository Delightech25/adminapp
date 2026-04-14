const pool = require("../config/db");

const getInventory = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        inventory_id,
        item_name,
        current_stock,
        min_stock_level,
        location_id
      FROM inventory
      ORDER BY inventory_id
    `);

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching inventory:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
    });
  }
};

const addInventory = async (req, res) => {
  try {
    const { item_name, current_stock, min_stock_level, location_id } = req.body;

    const result = await pool.query(
      `
      INSERT INTO inventory (item_name, current_stock, min_stock_level, location_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [item_name, current_stock, min_stock_level, location_id]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Add inventory error:", error.message);
    res.status(500).json({ success: false, message: "Failed to add inventory" });
  }
};

const updateInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { item_name, current_stock, min_stock_level } = req.body;

    const result = await pool.query(
      `
      UPDATE inventory
      SET item_name=$1, current_stock=$2, min_stock_level=$3
      WHERE inventory_id=$4
      RETURNING *
      `,
      [item_name, current_stock, min_stock_level, id]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Update inventory error:", error.message);
    res.status(500).json({ success: false, message: "Failed to update inventory" });
  }
};

const issueInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { issueQty } = req.body;

    const result = await pool.query(
      `
      UPDATE inventory
      SET current_stock = GREATEST(current_stock - $1, 0)
      WHERE inventory_id = $2
      RETURNING *
      `,
      [issueQty, id]
    );

    res.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Issue inventory error:", error.message);
    res.status(500).json({ success: false, message: "Failed to issue inventory" });
  }
};



module.exports = {
  getInventory,
  addInventory,
  updateInventory, 
  issueInventory, 
};
    