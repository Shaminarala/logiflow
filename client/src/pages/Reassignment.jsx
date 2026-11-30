import { useEffect, useState } from 'react';
import { Repeat2 } from 'lucide-react';
import { api } from '../services/api.js';

export default function Reassignment() {
  const [boys, setBoys] = useState([]);
  const [selected, setSelected] = useState('');
  const [recommendation, setRecommendation] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/delivery-boys?limit=50').then((data) => {
      setBoys(data.items || []);
      const absent = (data.items || []).find((boy) => boy.attendanceStatus === 'Absent');
      if (absent) setSelected(absent._id);
    });
  }, []);

  async function loadRecommendation() {
    setError('');
    try {
      const data = await api('/reassignments/recommend', {
        method: 'POST',
        body: JSON.stringify({ absentEmployeeId: selected })
      });
      setRecommendation(data);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Reassignment</h1>
          <p>Recommend available delivery boys when someone is absent</p>
        </div>
      </div>

      <div className="workflow-grid">
        <article className="panel">
          <h2>Absent Delivery Boy</h2>
          <select value={selected} onChange={(event) => setSelected(event.target.value)}>
            <option value="">Select delivery boy</option>
            {boys.map((boy) => <option key={boy._id} value={boy._id}>{boy.name} - {boy.attendanceStatus}</option>)}
          </select>
          <button className="primary full" onClick={loadRecommendation} disabled={!selected}><Repeat2 size={16} /> Recommend Candidates</button>
          {error && <p className="form-error">{error}</p>}
        </article>

        <article className="panel wide">
          <h2>Recommendation Result</h2>
          {!recommendation && <div className="empty-state">Choose an absent delivery boy to calculate workload, area proximity, and spare capacity.</div>}
          {recommendation && (
            <>
              <div className="summary-strip">
                <span>Absent: <strong>{recommendation.absentEmployee.name}</strong></span>
                <span>Pending parcels: <strong>{recommendation.parcelCount}</strong></span>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Current Load</th><th>Capacity</th><th>Distance</th><th>Recommended</th><th>Score</th></tr></thead>
                  <tbody>
                    {recommendation.recommendations.map((item) => (
                      <tr key={item.employee._id}>
                        <td>{item.employee.name}</td>
                        <td>{item.currentLoad}</td>
                        <td>{item.capacity}</td>
                        <td>{item.distanceKm} km</td>
                        <td>{item.recommendedParcels}</td>
                        <td>{item.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </article>
      </div>
    </section>
  );
}

