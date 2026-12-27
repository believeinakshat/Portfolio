import { useState } from 'react';
import { scoreWeights } from '../../data';

export default function ScoreDemo() {
  const [values, setValues] = useState(() => scoreWeights.map((metric) => metric.start));
  const points = values.map((value, i) => value * scoreWeights[i].weight);
  const total = points.reduce((sum, value) => sum + value, 0);

  return (
    <div className="demo">
      <p className="score"><output htmlFor={scoreWeights.map((m) => `score-${m.id}`).join(' ')}>{total}</output> points for the day</p>
      <div className="sliders">
        {scoreWeights.map((metric, i) => (
          <div key={metric.id}>
            <label htmlFor={`score-${metric.id}`}>{metric.name}</label>
            <input
              id={`score-${metric.id}`}
              type="range"
              style={{ '--fill': `${(values[i] / metric.max) * 100}%` } as React.CSSProperties}
              min={0}
              max={metric.max}
              value={values[i]}
              onChange={(event) => setValues(values.map((value, j) => (j === i ? Number(event.target.value) : value)))}
            />
            <span>{values[i]} × {metric.weight} = {points[i]}</span>
          </div>
        ))}
      </div>
      <p className="note">Uses Nebula's own scoring weights. The activity figures are examples.</p>
    </div>
  );
}
