import React, { useEffect, useState } from "react";

const Milestones = () => {
  const [milestones, setMilestones] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMilestones = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("http://localhost:8080/api/milestones", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (!response.ok) throw new Error("Failed to fetch milestones");

        const data = await response.json();
        setMilestones(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchMilestones();
  }, []);

  return (
    <div>
      <h2>Milestones</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <ul>
        {milestones.map((m, i) => (
          <li key={i}>
            {m.projectName} - {m.milestoneName} - {m.cost}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Milestones;
