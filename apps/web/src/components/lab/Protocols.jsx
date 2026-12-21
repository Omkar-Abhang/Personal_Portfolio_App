import { useState } from 'react';
import { protocols } from '../../content/lab.js';
import StepPlayer from './StepPlayer.jsx';

const IDS = Object.keys(protocols);

export default function Protocols({ reduce }) {
  const [id, setId] = useState(IDS[0]);
  const p = protocols[id];

  return (
    <div className="proto">
      <div className="plist" role="group" aria-label="Protocol">
        {IDS.map((pid) => (
          <button key={pid} type="button" aria-pressed={pid === id} onClick={() => setId(pid)}>
            {protocols[pid].name}
            <span>{protocols[pid].sub}</span>
          </button>
        ))}
      </div>
      <div>
        <StepPlayer
          tab="proto"
          data={p}
          reduce={reduce}
          label="Animated message exchange for the selected protocol; the caption below describes each step."
        />
        <dl className="facts">
          {p.facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
