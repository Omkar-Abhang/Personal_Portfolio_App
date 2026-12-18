import { paymentDecisions, payments } from '../../content/lab.js';
import StepPlayer from './StepPlayer.jsx';

export default function PaymentsStudy({ reduce }) {
  return (
    <>
      <StepPlayer
        tab="pay"
        data={payments}
        reduce={reduce}
        label="Animated transfer flow; the caption below describes each step."
      />
      <ul className="decisions">
        {paymentDecisions.map(([t, d]) => (
          <li key={t}>
            <b>{t}</b>
            {d}
          </li>
        ))}
      </ul>
    </>
  );
}
