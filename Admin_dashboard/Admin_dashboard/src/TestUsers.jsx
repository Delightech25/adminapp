import { useEffect, useState } from "react";
import api from "./api/api";

function TestUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get("/api/users")
      .then((res) => {
        setUsers(res.data);
      })
      .catch((err) => {
        console.error("API error:", err);
      });
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Users</h2>
      <ul>
        {users.map((u) => (
          <li key={u.id}>{u.name}</li>
        ))}
      </ul>
    </div>
  );
}

export default TestUsers;
