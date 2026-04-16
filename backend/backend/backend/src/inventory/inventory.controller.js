const pool = require("../config/db");

const getInventory = async (req, res) => {
  try {
    const result = await pool.query(`
SELECT
  i.inventory_id,
  i.item_name,
  i.current_stock,
  i.min_stock_level,
  i.location_id,
  i.category,
  l.hall AS location_name,
  COALESCE(
    json_agg(
      json_build_object(
        'when', cl.issued_at,
        'qty', cl.qty,
        'issuedTo', cl.issued_to,
        'issuedBy', cl.issued_by
      )
    ),
    '[]'::json
  ) AS logs
FROM inventory i
LEFT JOIN locations l ON i.location_id = l.id
LEFT JOIN consumption_logs cl ON i.inventory_id = cl.inventory_id
GROUP BY 
  i.inventory_id,
  i.item_name,
  i.current_stock,
  i.min_stock_level,
  i.location_id,
  i.category,
  l.hall
ORDER BY i.inventory_id;
    `); // ✅ query ends here

    // ✅ response comes OUTSIDE query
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
    

    console.log("=== ISSUE API CALLED ===");
console.log("Params ID:", req.params.id);
console.log("Body:", req.body);

const { id } = req.params;
    const { issueQty, issuedTo } = req.body;

    const result = await pool.query(
      `UPDATE inventory
       SET current_stock = GREATEST(current_stock - $1, 0)
       WHERE inventory_id = $2
       RETURNING *`,
      [issueQty, id]
    );

    await pool.query(
      `INSERT INTO consumption_logs (inventory_id, qty, issued_to, issued_by)
       VALUES ($1, $2, $3, $4)`,
      [id, issueQty, issuedTo || "Unknown", "Supervisor"]
    );

    res.json({ success: true });
  } catch (error) {
    console.error("Issue inventory error:", error.message);
    res.status(500).json({ success: false });
  }
};

module.exports = {
  getInventory,
  addInventory,
  updateInventory, 
  issueInventory, 

};
    